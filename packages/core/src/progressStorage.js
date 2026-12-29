import { getAdapter } from './storage/adapter.js';
import { accountKey, getActiveAccount } from './storage/account.js';
import { makeUuid } from './ids.js';
import { confirmSynced, hasUnsyncedChanges, nextStamp } from './revision.js';

const STORE_KEY = 'fitflow.progress.v1';
export const MAX_ENTRIES = 120;

let syncHandler = null;

export function setProgressSyncHandler(fn) {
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
  return { v: 1, entries: [] };
}

function writeStore(store, userId = getActiveAccount()) {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(accountKey(STORE_KEY, userId), JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

// Oldest first, keeping the most recent MAX_ENTRIES days. An account's day that is
// not in the cloud yet is never trimmed: this is its only copy.
function capEntries(entries, userId) {
  const sorted = [...entries].sort((a, b) => (a.date < b.date ? -1 : 1));
  const excess = sorted.length - MAX_ENTRIES;
  return sorted.filter((e, i) => i >= excess || (userId && hasUnsyncedChanges(e)));
}

function readStore(userId = getActiveAccount()) {
  const storage = getStorage();
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(accountKey(STORE_KEY, userId));
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    if (parsed && parsed.v === 1 && Array.isArray(parsed.entries)) {
      return parsed;
    }
    return emptyStore();
  } catch {
    return emptyStore();
  }
}

// Entries sorted oldest → newest (charting order).
export function listCheckins() {
  return [...readStore().entries].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function getCheckin(date) {
  return readStore().entries.find((e) => e.date === date) || null;
}

// Upserts by calendar date ('YYYY-MM-DD'): one check-in per day.
// Leaving `weight` out keeps the saved one; null removes it (a mistyped weight).
export function saveCheckin({ date, weight, workoutsDone = [] }) {
  if (!date) return null;
  const store = readStore();
  const existing = store.entries.find((e) => e.date === date);

  let entry;
  if (existing) {
    if (weight !== undefined) existing.weight = weight;
    existing.workoutsDone = workoutsDone;
    existing.updatedAt = nextStamp(existing.updatedAt);
    entry = existing;
  } else {
    // Logged again after a deletion: this replaces the cloud's row for the day, so it
    // counts as a change to a known day, not as one the cloud has never confirmed.
    const deletedAt = store.deleted?.[date]?.at;
    entry = { id: makeUuid(), date, weight: weight ?? null, workoutsDone, updatedAt: nextStamp(deletedAt) };
    if (deletedAt) entry.syncedAt = deletedAt;
    store.entries.push(entry);
  }

  store.entries = capEntries(store.entries, getActiveAccount());
  // Logging a day again takes back its deletion.
  if (store.deleted) delete store.deleted[date];

  writeStore(store);
  notify('save', entry);
  return entry.id;
}

export function deleteCheckin(id) {
  const store = readStore();
  const removed = store.entries.find((e) => e.id === id);
  if (!removed) return;
  store.entries = store.entries.filter((e) => e.id !== id);
  // Remembered until the cloud confirms, so a delete made offline is not undone by the next sync.
  if (getActiveAccount()) store.deleted = { ...store.deleted, [removed.date]: { at: nextStamp(removed.updatedAt) } };
  writeStore(store);
  // date lets the cloud delete by (user, day): another device may own the row's id.
  notify('delete', { id, date: removed.date });
}

// Merges entries fetched from the cloud. Incoming wins on id; if two entries
// share a date, the incoming (cloud) one wins — same one-per-day rule.
export function importCheckins(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return;
  const store = readStore();
  const incoming = entries.filter((e) => e && e.id && e.date);
  const incomingIds = new Set(incoming.map((e) => e.id));
  const incomingDates = new Set(incoming.map((e) => e.date));

  store.entries = capEntries(
    [...incoming, ...store.entries.filter((e) => !incomingIds.has(e.id) && !incomingDates.has(e.date))],
    getActiveAccount()
  );

  writeStore(store);
}

/** Days deleted on this device that the cloud has not confirmed yet: { [date]: { at } }. */
export function listDeletedCheckins() {
  return readStore().deleted || {};
}

/** Records what the cloud stored: a list of { date, version, storedAt }, as in markPlanSynced. */
export function markCheckinsSynced(items) {
  const store = readStore();
  const byDate = new Map(items.map((i) => [i.date, i]));
  for (const entry of store.entries) {
    const item = byDate.get(entry.date);
    if (item) confirmSynced(entry, item.version, item.storedAt);
  }
  writeStore(store);
}

export function markCheckinDeletionSynced(date) {
  const store = readStore();
  if (!store.deleted?.[date]) return;
  delete store.deleted[date];
  writeStore(store);
}

/**
 * Moves check-ins made without an account into the account's own store. When both
 * have the same day the later one is kept. The originals are removed only after
 * the copy is saved.
 */
export function adoptAnonymousCheckins(userId) {
  const source = readStore(null);
  if (source.entries.length === 0) return;
  const target = readStore(userId);
  const byDate = new Map(target.entries.map((e) => [e.date, e]));

  for (const { syncedAt, ...entry } of source.entries) {
    const own = byDate.get(entry.date);
    // Days saved by older versions carry no stamp; the day itself is the best evidence.
    if (!own) byDate.set(entry.date, { ...entry, updatedAt: entry.updatedAt || `${entry.date}T00:00:00.000Z` });
    else if ((entry.updatedAt || '') > (own.updatedAt || '')) {
      byDate.set(entry.date, { ...entry, id: own.id, syncedAt: own.syncedAt });
    }
    if (target.deleted) delete target.deleted[entry.date];
  }

  target.entries = capEntries([...byDate.values()], userId);
  if (writeStore(target, userId)) writeStore(emptyStore(), null);
}
