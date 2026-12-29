// Mirrors the signed-in account's local data to Supabase. Local storage remains the
// source of truth; cloud writes are fire-and-forget so a flaky connection never
// blocks the UI. What could not be sent stays marked as unsynced and is retried by
// the next fullSync.

import {
  checkinSyncActions,
  getActiveAccount,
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
const UNKNOWN_COLUMN = '42703';

// One cloud task at a time: a live edit must not race the full sync that is reading the same row.
let queue = Promise.resolve();

function enqueue(userId, client, task) {
  if (!client || !userId) return Promise.resolve();
  queue = queue.then(async () => {
    try {
      // Without this user's session, row-level security answers "no rows" instead of
      // an error, which would look like an empty cloud.
      const { data } = await client.auth.getSession();
      if (data?.session?.user?.id === userId) await task();
    } catch (err) {
      console.error('Cloud sync failed:', err);
    }
  });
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

function stampsOf(row) {
  const iso = (value) => new Date(value).toISOString();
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
async function download(client, table, columns, userId, orderBy) {
  const select = (cols) =>
    rowsOf(client.from(table).select(cols).eq('user_id', userId).order(orderBy, { ascending: false }));
  try {
    return { rows: await select(`${columns}, updated_at`), hasTimestamps: true };
  } catch (error) {
    if (error?.code !== UNKNOWN_COLUMN) throw error;
    return { rows: await select(columns), hasTimestamps: false };
  }
}

// Updates or inserts, but never over a deletion marker: a device that has not heard
// of the deletion yet must not bring the plan back.
async function uploadPlan(client, entry, userId, sendTime) {
  const row = toRow(entry, userId);
  if (sendTime) row.updated_at = entry.updatedAt;
  let written = await rowsOf(
    client.from('plans').update(row).match({ id: entry.id, user_id: userId }).is('data->>deleted', null).select('id')
  );
  if (written.length === 0) {
    written = await rowsOf(
      client.from('plans').upsert(row, { onConflict: 'id', ignoreDuplicates: true }).select('id')
    );
  }
  if (written.length > 0 && isShowing(userId)) markPlanSynced(entry.id, entry.updatedAt);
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

async function uploadCheckins(client, entries, userId, sendTime) {
  if (entries.length === 0) return;
  const rows = entries.map((e) => ({
    ...toCheckinRow(e, userId),
    ...(sendTime ? { updated_at: e.updatedAt } : {}),
  }));
  // One check-in per user per day. Another device may already hold this day under
  // a different id; resolve on the day, not the id.
  const written = await rowsOf(
    client.from('checkins').upsert(rows, { onConflict: 'user_id,date' }).select('date')
  );
  const dates = new Set(written.map((r) => r.date));
  if (isShowing(userId)) markCheckinsSynced(entries.filter((e) => dates.has(e.date)));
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
  const { rows, hasTimestamps } = await download(client, 'plans', PLAN_COLUMNS, userId, 'created_at');
  if (!isShowing(userId)) return;

  const deletedHere = listDeletedPlans();
  const { push, take, drop, erase } = planSyncActions(listPlans(), rows.map(toEntry), deletedHere);
  removeDeletedPlans(drop);
  importPlans(take.map(asStored));

  await eachSafely(erase, (id) => erasePlan(client, id, userId));
  await eachSafely(push, (entry) => uploadPlan(client, entry, userId, hasTimestamps));
}

async function syncCheckins(client, userId) {
  const { rows, hasTimestamps } = await download(client, 'checkins', CHECKIN_COLUMNS, userId, 'date');
  if (!isShowing(userId)) return;

  const deletedHere = listDeletedCheckins();
  const { push, take, erase } = checkinSyncActions(listCheckins(), rows.map(toCheckinEntry), deletedHere);
  importCheckins(take.map(asStored));
  // Everything not left to erase is settled: already gone from the cloud, or logged again since.
  Object.keys(deletedHere).filter((date) => !erase.includes(date)).forEach(markCheckinDeletionSynced);

  await eachSafely(erase, (date) => eraseCheckin(client, date, userId));
  try {
    await uploadCheckins(client, push, userId, hasTimestamps);
  } catch {
    await eachSafely(push, (entry) => uploadCheckins(client, [entry], userId, hasTimestamps));
  }
}

// Handles a single local mutation. Exported for tests (client injectable).
export function mirrorMutation(type, payload, userId, client = getSupabase()) {
  return enqueue(userId, client, async () => {
    if (type === 'save') await uploadPlan(client, payload, userId, false);
    else if (type === 'delete') await erasePlan(client, payload.id, userId);
  });
}

// Handles a single check-in mutation. Exported for tests (client injectable).
export function mirrorCheckinMutation(type, payload, userId, client = getSupabase()) {
  return enqueue(userId, client, async () => {
    if (type === 'save') await uploadCheckins(client, [payload], userId, false);
    else if (type === 'delete') await eraseCheckin(client, payload.date, userId);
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
