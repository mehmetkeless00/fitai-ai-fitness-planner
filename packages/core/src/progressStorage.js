import { getAdapter } from './storage/adapter.js';
import { makeUuid } from './ids.js';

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


function writeStore(store) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {}
}

function readStore() {
  const storage = getStorage();
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(STORE_KEY);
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
    entry = existing;
  } else {
    entry = { id: makeUuid(), date, weight: weight ?? null, workoutsDone };
    store.entries.push(entry);
  }

  // Keep the most recent MAX_ENTRIES days
  store.entries = store.entries
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-MAX_ENTRIES);

  writeStore(store);
  notify('save', entry);
  return entry.id;
}

export function deleteCheckin(id) {
  const store = readStore();
  const removed = store.entries.find((e) => e.id === id);
  if (!removed) return;
  store.entries = store.entries.filter((e) => e.id !== id);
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

  store.entries = [
    ...incoming,
    ...store.entries.filter((e) => !incomingIds.has(e.id) && !incomingDates.has(e.date)),
  ]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-MAX_ENTRIES);

  writeStore(store);
}
