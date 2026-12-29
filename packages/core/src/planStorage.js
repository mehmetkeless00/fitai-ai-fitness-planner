import { getAdapter } from './storage/adapter.js';
import { accountKey, getActiveAccount } from './storage/account.js';
import { makeUuid } from './ids.js';
import { confirmSynced, hasUnsyncedChanges, nextStamp } from './revision.js';

const STORE_KEY = 'fitflow.plans.v2';
const LEGACY_KEY = 'userPlan';
export const MAX_PLANS = 10;
const MAX_DELETED = 200;

// Optional mutation listener used by the cloud sync layer. Local storage stays
// the source of truth; when a user is signed in, mutations are mirrored to the
// cloud through this hook. Errors in the handler never break local persistence.
let syncHandler = null;

export function setSyncHandler(fn) {
  syncHandler = fn;
}

function notify(type, payload) {
  if (!syncHandler) return;
  try {
    syncHandler(type, payload);
  } catch {
    // Cloud mirroring must never break local persistence.
  }
}

function getStorage() {
  return getAdapter();
}

function emptyStore() {
  return { v: 2, activeId: null, plans: [] };
}

function makeEntry(data, name = null) {
  return {
    id: makeUuid(),
    name,
    createdAt: data?.generatedAt || new Date().toISOString(),
    updatedAt: nextStamp(),
    data,
  };
}

function writeStore(store, userId = getActiveAccount()) {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(accountKey(STORE_KEY, userId), JSON.stringify(store));
    return true;
  } catch {
    // Quota exceeded or storage disabled — the app keeps working in-memory.
    return false;
  }
}

// An account's plan that is not in the cloud yet is never trimmed: this is its only copy.
function capPlans(plans, userId) {
  return plans.filter((p, i) => i < MAX_PLANS || (userId && hasUnsyncedChanges(p)));
}

// Migrates the pre-v2 single-plan key into the versioned store, exactly once.
function migrateLegacy(storage) {
  let raw;
  try {
    raw = storage.getItem(LEGACY_KEY);
  } catch {
    return emptyStore();
  }
  if (!raw) return emptyStore();

  const store = emptyStore();
  try {
    const data = JSON.parse(raw);
    const entry = makeEntry(data);
    store.plans = [entry];
    store.activeId = entry.id;
    // Keep the original when the copy could not be saved: it is the only one.
    if (!writeStore(store, null)) return store;
  } catch {
    // Corrupted legacy data: drop it rather than crash forever.
  }
  try {
    storage.removeItem(LEGACY_KEY);
  } catch {}
  return store;
}

function readStore(userId = getActiveAccount()) {
  const storage = getStorage();
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(accountKey(STORE_KEY, userId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === 2 && Array.isArray(parsed.plans)) {
        return parsed;
      }
      return emptyStore();
    }
    return userId ? emptyStore() : migrateLegacy(storage);
  } catch {
    return emptyStore();
  }
}

export function listPlans() {
  return readStore().plans;
}

export function getPlan(id) {
  return readStore().plans.find((p) => p.id === id) || null;
}

export function getActivePlan() {
  const store = readStore();
  return store.plans.find((p) => p.id === store.activeId) || store.plans[0] || null;
}

export function savePlan(data, name = null) {
  const store = readStore();
  const entry = makeEntry(data, name);
  store.plans = capPlans([entry, ...store.plans], getActiveAccount());
  store.activeId = entry.id;
  writeStore(store);
  notify('save', entry);
  return entry.id;
}

// Merges plan entries (typically fetched from the cloud) into the local store.
// Incoming entries win on id collision; result is newest-first, capped. Plans
// deleted on this device stay deleted.
export function importPlans(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return;
  const store = readStore();
  const incomingIds = new Set(entries.map((e) => e.id));
  const merged = capPlans(
    [...entries, ...store.plans.filter((p) => !incomingIds.has(p.id))]
      .filter((e) => e && e.id && e.data && !store.deleted?.[e.id])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    getActiveAccount()
  );
  store.plans = merged;
  if (!merged.some((p) => p.id === store.activeId)) {
    store.activeId = merged[0]?.id || null;
  }
  writeStore(store);
}

export function setActivePlan(id) {
  const store = readStore();
  if (store.plans.some((p) => p.id === id)) {
    store.activeId = id;
    writeStore(store);
  }
}

/** Returns false when the change could not be saved, for example because the disk is full. */
export function updatePlanData(id, data) {
  const store = readStore();
  const plan = store.plans.find((p) => p.id === id);
  if (!plan) return false;
  plan.data = data;
  plan.updatedAt = nextStamp(plan.updatedAt);
  const saved = writeStore(store);
  notify('save', plan);
  return saved;
}

export function renamePlan(id, name) {
  const store = readStore();
  const plan = store.plans.find((p) => p.id === id);
  if (plan) {
    plan.name = (name || '').trim() || null;
    plan.updatedAt = nextStamp(plan.updatedAt);
    writeStore(store);
    notify('save', plan);
  }
}

function dropPlan(store, id) {
  store.plans = store.plans.filter((p) => p.id !== id);
  if (store.activeId === id) {
    store.activeId = store.plans[0]?.id || null;
  }
}

export function deletePlan(id) {
  const store = readStore();
  const removed = store.plans.find((p) => p.id === id);
  dropPlan(store, id);
  // Remembered so a delete made offline still reaches the cloud, and so a late
  // download cannot bring the plan back. Without an account there is no cloud copy.
  if (removed && getActiveAccount()) {
    const deleted = { ...store.deleted, [id]: { at: nextStamp(removed.updatedAt), synced: false } };
    store.deleted = trimDeleted(deleted);
  }
  writeStore(store);
  notify('delete', { id });
}

// Only confirmed deletions may be forgotten; pending ones still have to be sent.
function trimDeleted(deleted) {
  const confirmed = Object.keys(deleted)
    .filter((id) => deleted[id].synced)
    .sort((a, b) => (deleted[a].at < deleted[b].at ? -1 : 1));
  const excess = new Set(confirmed.slice(0, Math.max(0, confirmed.length - MAX_DELETED)));
  return Object.fromEntries(Object.entries(deleted).filter(([id]) => !excess.has(id)));
}

/** Plans deleted on this device: { [id]: { at, synced } }. */
export function listDeletedPlans() {
  return readStore().deleted || {};
}

/** Records that the cloud stored the version stamped `version`, at server time `storedAt`. */
export function markPlanSynced(id, version, storedAt) {
  const store = readStore();
  const plan = store.plans.find((p) => p.id === id);
  if (!plan) return;
  confirmSynced(plan, version, storedAt);
  writeStore(store);
}

export function markPlanDeletionSynced(id) {
  const store = readStore();
  if (!store.deleted?.[id]) return;
  store.deleted[id].synced = true;
  store.deleted = trimDeleted(store.deleted);
  writeStore(store);
}

/** Removes plans another device deleted. They are already gone from the cloud, so nothing is sent. */
export function removeDeletedPlans(ids) {
  if (ids.length === 0) return;
  const store = readStore();
  for (const id of ids) {
    dropPlan(store, id);
    store.deleted = { ...store.deleted, [id]: { at: nextStamp(), synced: true } };
  }
  store.deleted = trimDeleted(store.deleted);
  writeStore(store);
}

/**
 * Moves plans made without an account into the account's own store. The originals
 * are removed only after the copy is saved, so a full disk cannot lose them.
 */
export function adoptAnonymousPlans(userId) {
  const source = readStore(null);
  if (source.plans.length === 0) return;
  const target = readStore(userId);
  const known = new Set([...target.plans.map((p) => p.id), ...Object.keys(target.deleted || {})]);
  const moved = source.plans
    .filter((p) => !known.has(p.id))
    // Plans saved by older versions carry no stamp; their creation date is the best evidence.
    .map(({ syncedAt, ...plan }) => ({ ...plan, updatedAt: plan.updatedAt || plan.createdAt }));

  target.plans = capPlans(
    [...moved, ...target.plans].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    userId
  );
  if (moved.some((p) => p.id === source.activeId)) target.activeId = source.activeId;
  if (writeStore(target, userId)) writeStore(emptyStore(), null);
}
