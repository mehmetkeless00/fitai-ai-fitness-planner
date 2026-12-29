// Mirrors the signed-in account's local data to Supabase. Local storage remains the
// source of truth; cloud writes are fire-and-forget so a flaky connection never
// blocks the UI. What could not be sent stays marked as unsynced and is retried by
// the next fullSync.

import {
  checkinSyncActions,
  getActiveAccount,
  getCheckin,
  hasUnsyncedChanges,
  importCheckins,
  importPlans,
  listCheckins,
  listDeletedCheckins,
  listDeletedPlans,
  listPlans,
  markCheckinDeletionSynced,
  markCheckinsSynced,
  markPlanDeletionSynced,
  markPlanSynced,
  planSyncActions,
  removeDeletedPlans,
  setProgressSyncHandler,
  setSyncHandler,
} from '@fitflow/core';
import { getSupabase } from '../lib/supabase';

const PLAN_COLUMNS = 'id, name, created_at, data';
const CHECKIN_COLUMNS = 'id, date, weight, workouts_done, created_at';
// Postgres and PostgREST codes for a column that does not exist.
const UNKNOWN_COLUMN = ['42703', 'PGRST204'];

// One cloud task at a time, also across tabs: a live edit must not race a full sync
// that is reading the same row.
let queue = Promise.resolve();
const exclusively = (task) =>
  globalThis.navigator?.locks ? navigator.locks.request('fitflow.sync', task) : task();

function enqueue(userId, client, task) {
  if (!client || !userId) return Promise.resolve();
  const run = async () => {
    try {
      // Without this user's session, row-level security answers "no rows" instead of
      // an error, which would look like an empty cloud.
      const { data } = await client.auth.getSession();
      if (data?.session?.user?.id === userId) await task();
    } catch (err) {
      console.error('Cloud sync failed:', err);
    }
  };
  // The browser can refuse the lock, for example while the page is closing. That must
  // not stop the uploads that come later.
  queue = queue.then(() => exclusively(run)).catch((err) => console.error('Cloud sync failed:', err));
  return queue;
}

// Supabase reports failures in the result instead of throwing.
async function rowsOf(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data || [];
}

// The account can change while a request is in flight; its answer must then not
// be written into someone else's data.
const isShowing = (userId) => getActiveAccount() === userId;

function toRow(entry, userId) {
  return {
    id: entry.id,
    user_id: userId,
    name: entry.name,
    created_at: entry.createdAt,
    data: entry.data,
  };
}

function toCheckinRow(entry, userId) {
  return {
    id: entry.id,
    user_id: userId,
    date: entry.date,
    weight: entry.weight,
    workouts_done: entry.workoutsDone || [],
  };
}

const iso = (value) => new Date(value).toISOString();

function stampsOf(row) {
  const updatedAt = row.updated_at ? iso(row.updated_at) : undefined;
  return { updatedAt, storedAt: updatedAt || iso(row.created_at || Date.now()) };
}

function toEntry(row) {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    data: row.data,
    deleted: Boolean(row.data?.deleted),
    ...stampsOf(row),
  };
}

function toCheckinEntry(row) {
  return {
    id: row.id,
    date: row.date,
    weight: row.weight,
    workoutsDone: row.workouts_done || [],
    ...stampsOf(row),
  };
}

// What came from the cloud is in sync by definition.
const asStored = ({ deleted, storedAt, ...entry }) => ({ ...entry, updatedAt: storedAt, syncedAt: storedAt });

// `updated_at` only exists once its migration has run (supabase/migrations).
const lacksTimestamps = new WeakSet();

async function withTimestamps(client, request) {
  if (!lacksTimestamps.has(client)) {
    try {
      return await request(true);
    } catch (error) {
      if (!UNKNOWN_COLUMN.includes(error?.code)) throw error;
      lacksTimestamps.add(client);
    }
  }
  return request(false);
}

const download = (client, table, columns, userId, orderBy) =>
  withTimestamps(client, (timed) =>
    rowsOf(
      client
        .from(table)
        .select(timed ? `${columns}, updated_at` : columns)
        .eq('user_id', userId)
        .order(orderBy, { ascending: false })
    )
  );

const storedAt = (row) => (row.updated_at ? iso(row.updated_at) : undefined);

// Updates or inserts, but never over a deletion marker: a device that has not heard
// of the deletion yet must not bring the plan back. `live` changes happen now, so the
// server sets the time; retried ones carry the time they were made.
async function uploadPlan(client, entry, userId, live) {
  const written = await withTimestamps(client, async (timed) => {
    const row = toRow(entry, userId);
    if (timed && !live) row.updated_at = entry.updatedAt;
    const returned = timed ? 'id, updated_at' : 'id';
    const updated = await rowsOf(
      client.from('plans').update(row).match({ id: entry.id, user_id: userId }).is('data->>deleted', null).select(returned)
    );
    if (updated.length > 0) return updated;
    return rowsOf(client.from('plans').upsert(row, { onConflict: 'id', ignoreDuplicates: true }).select(returned));
  });
  if (written.length > 0 && isShowing(userId)) markPlanSynced(entry.id, entry.updatedAt, storedAt(written[0]));
}

// Leaves an empty marker instead of removing the row, so the user's other devices
// can tell "deleted" from "not uploaded yet".
async function erasePlan(client, id, userId) {
  await rowsOf(
    client
      .from('plans')
      .update({ name: null, data: { deleted: true, deletedAt: new Date().toISOString() } })
      .match({ id, user_id: userId })
      .select('id')
  );
  if (isShowing(userId)) markPlanDeletionSynced(id);
}

async function uploadCheckins(client, entries, userId, live) {
  if (entries.length === 0) return;
  // One check-in per user per day. Another device may already hold this day under
  // a different id; resolve on the day, not the id.
  const written = await withTimestamps(client, (timed) =>
    rowsOf(
      client
        .from('checkins')
        .upsert(
          entries.map((e) => ({
            ...toCheckinRow(e, userId),
            ...(timed && !live ? { updated_at: e.updatedAt } : {}),
          })),
          { onConflict: 'user_id,date' }
        )
        .select(timed ? 'date, updated_at' : 'date')
    )
  );
  if (!isShowing(userId)) return;
  const versions = new Map(entries.map((e) => [e.date, e.updatedAt]));
  markCheckinsSynced(
    written.map((row) => ({ date: row.date, version: versions.get(row.date), storedAt: storedAt(row) }))
  );
}

async function eraseCheckin(client, date, userId) {
  await rowsOf(client.from('checkins').delete().match({ user_id: userId, date }).select('date'));
  if (isShowing(userId)) markCheckinDeletionSynced(date);
}

// One rejected row must not hold back the others.
async function eachSafely(items, task) {
  for (const item of items) {
    try {
      await task(item);
    } catch (err) {
      console.error('Cloud sync failed:', err);
    }
  }
}

async function syncPlans(client, userId) {
  const rows = await download(client, 'plans', PLAN_COLUMNS, userId, 'created_at');
  if (!isShowing(userId)) return;

  const deletedHere = listDeletedPlans();
  const { push, take, drop, erase } = planSyncActions(listPlans(), rows.map(toEntry), deletedHere);
  removeDeletedPlans(drop);
  importPlans(take.map(asStored));

  await eachSafely(erase, (id) => erasePlan(client, id, userId));
  await eachSafely(push, (entry) => uploadPlan(client, entry, userId, false));
}

async function syncCheckins(client, userId) {
  const rows = await download(client, 'checkins', CHECKIN_COLUMNS, userId, 'date');
  if (!isShowing(userId)) return;

  const deletedHere = listDeletedCheckins();
  const { push, take, erase } = checkinSyncActions(listCheckins(), rows.map(toCheckinEntry), deletedHere);
  importCheckins(take.map(asStored));
  // Everything not left to erase is settled: already gone from the cloud, or logged again since.
  Object.keys(deletedHere).filter((date) => !erase.includes(date)).forEach(markCheckinDeletionSynced);

  await eachSafely(erase, (date) => eraseCheckin(client, date, userId));
  try {
    await uploadCheckins(client, push, userId, false);
  } catch {
    await eachSafely(push, (entry) => uploadCheckins(client, [entry], userId, false));
  }
}

// Sends the newest local version, not the one from when the change was queued: an
// earlier task may already have sent it, or the account may have changed.
const unsynced = (entries, matches) => entries.find((e) => matches(e) && hasUnsyncedChanges(e));

// Handles a single local mutation. Exported for tests (client injectable).
export function mirrorMutation(type, payload, userId, client = getSupabase()) {
  return enqueue(userId, client, async () => {
    if (type === 'delete') return erasePlan(client, payload.id, userId);
    if (type !== 'save' || !isShowing(userId)) return;
    const entry = unsynced(listPlans(), (p) => p.id === payload.id);
    if (entry) await uploadPlan(client, entry, userId, true);
  });
}

// Handles a single check-in mutation. Exported for tests (client injectable).
export function mirrorCheckinMutation(type, payload, userId, client = getSupabase()) {
  return enqueue(userId, client, async () => {
    // Logged again since: the save that follows replaces the row.
    if (type === 'delete' && isShowing(userId) && getCheckin(payload.date)) return;
    if (type === 'delete') return eraseCheckin(client, payload.date, userId);
    if (type !== 'save' || !isShowing(userId)) return;
    const entry = unsynced(listCheckins(), (c) => c.date === payload.date);
    if (entry) await uploadCheckins(client, [entry], userId, true);
  });
}

// Two-way sync: download, decide per plan and per day, then upload what is newer here.
export function fullSync(userId, client = getSupabase()) {
  return enqueue(userId, client, async () => {
    if (!isShowing(userId)) return;
    await eachSafely([syncPlans, syncCheckins], (sync) => sync(client, userId));
  });
}

// Wires local mutations to the cloud for the given user; call with null to stop.
export function enableCloudSync(userId, client = getSupabase()) {
  if (!userId) {
    setSyncHandler(null);
    setProgressSyncHandler(null);
    return;
  }
  setSyncHandler((type, payload) => {
    if (isShowing(userId)) mirrorMutation(type, payload, userId, client);
  });
  setProgressSyncHandler((type, payload) => {
    if (isShowing(userId)) mirrorCheckinMutation(type, payload, userId, client);
  });
}
