import { describe, it, expect, beforeEach } from 'vitest';
import {
  savePlan,
  listPlans,
  importPlans,
  setSyncHandler,
  deletePlan,
  renamePlan,
  updatePlanData,
  getActivePlan,
  MAX_PLANS,
  saveCheckin,
  listCheckins,
  setProgressSyncHandler,
  deleteCheckin,
} from '@fitflow/core';
import { enableCloudSync, mirrorMutation, mirrorCheckinMutation, fullSync } from '../utils/cloudSync.js';
import { makeDatabase } from './helpers/fakeSupabase.js';
import { makeDevice, MemoryStorage, samplePlan as sample } from './helpers/devices.js';

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage();
  setSyncHandler(null);
  setProgressSyncHandler(null);
});

describe('importPlans (cloud → local merge)', () => {
  it('unions by id, incoming wins, newest first, capped', () => {
    const localId = savePlan(sample(1));
    const incoming = [];
    for (let i = 2; i <= MAX_PLANS + 1; i++) {
      incoming.push({ id: `cloud-${i}`, name: null, createdAt: new Date(2026, 0, i).toISOString(), data: sample(i) });
    }

    importPlans(incoming);
    const plans = listPlans();
    expect(plans).toHaveLength(MAX_PLANS);
    // Newest incoming entry first; the oldest (local) plan was trimmed
    expect(plans[0].id).toBe(`cloud-${MAX_PLANS + 1}`);
    expect(plans.some((p) => p.id === localId)).toBe(false);
    // Active id was repaired after the original active plan got trimmed
    expect(getActivePlan().id).toBe(plans[0].id);
  });

  it('ignores malformed entries and empty input', () => {
    savePlan(sample(1));
    importPlans([{ id: null }, { nope: true }]);
    importPlans([]);
    importPlans(null);
    expect(listPlans()).toHaveLength(1);
  });
});

describe('sync handler notifications', () => {
  it('notifies on save, update, rename, and delete', () => {
    const events = [];
    setSyncHandler((type, payload) => events.push([type, payload.id]));

    const id = savePlan(sample(1));
    updatePlanData(id, sample(2));
    renamePlan(id, 'Renamed');
    deletePlan(id);

    expect(events.map(([type]) => type)).toEqual(['save', 'save', 'save', 'delete']);
    expect(new Set(events.map(([, eid]) => eid)).size).toBe(1);
  });

  it('a throwing handler never breaks local persistence', () => {
    setSyncHandler(() => {
      throw new Error('network down');
    });
    const id = savePlan(sample(1));
    expect(listPlans()[0].id).toBe(id);
  });
});

describe('cloud adapter', () => {
  const entry = { id: 'abc', name: 'X', createdAt: '2026-01-01T00:00:00Z', data: sample(1) };
  let db;
  let device;

  beforeEach(async () => {
    db = makeDatabase();
    device = makeDevice(db);
    await device.signIn('user-1');
  });

  it('stores a saved plan under the user, and saving again updates the same row', async () => {
    await mirrorMutation('save', entry, 'user-1', device.client);
    await mirrorMutation('save', { ...entry, name: 'Y' }, 'user-1', device.client);
    expect(db.tables.plans).toEqual([
      { id: 'abc', user_id: 'user-1', name: 'Y', created_at: entry.createdAt, data: entry.data },
    ]);
  });

  it('fullSync pushes local plans and merges cloud rows down', async () => {
    db.tables.plans.push({
      id: 'cloud-9', user_id: 'user-1', name: 'From other device',
      created_at: new Date(2026, 5, 1).toISOString(), data: sample(9),
    });
    device.client.offline = true;
    savePlan(sample(1));
    await device.settle();
    device.client.offline = false;

    await fullSync('user-1', device.client);
    expect(db.tables.plans).toHaveLength(2);
    const plans = listPlans();
    expect(plans).toHaveLength(2);
    expect(plans[0]).toMatchObject({ id: 'cloud-9', name: 'From other device' });
  });

  it('does nothing without a client or user', async () => {
    await expect(mirrorMutation('save', { id: 'x' }, null, null)).resolves.toBeUndefined();
    await expect(fullSync(null, null)).resolves.toBeUndefined();
  });

  it('stops mirroring after enableCloudSync(null)', async () => {
    enableCloudSync(null);
    savePlan(sample(1));
    await device.settle();
    expect(db.tables.plans).toEqual([]);
  });
});

describe('check-in cloud sync', () => {
  const cloudDay = (over) => ({
    id: 'cloud-c', user_id: 'user-1', date: '2026-06-11', weight: 79.8,
    workouts_done: ['Tuesday'], created_at: '2026-06-11T08:00:00Z', ...over,
  });
  let db;
  let device;

  beforeEach(() => {
    db = makeDatabase();
    device = makeDevice(db);
    device.use();
  });

  it('stores a check-in under the user and deletes it by day', async () => {
    await device.signIn('user-1');
    const entry = { id: 'c1', date: '2026-06-12', weight: 79.5, workoutsDone: ['Monday'] };
    await mirrorCheckinMutation('save', entry, 'user-1', device.client);
    expect(db.tables.checkins).toEqual([
      { id: 'c1', user_id: 'user-1', date: '2026-06-12', weight: 79.5, workouts_done: ['Monday'] },
    ]);
    await mirrorCheckinMutation('delete', { id: 'other-id', date: '2026-06-12' }, 'user-1', device.client);
    expect(db.tables.checkins).toEqual([]);
  });

  it('live saves resolve conflicts on (user_id, date), not id', async () => {
    db.tables.checkins.push(cloudDay());
    await device.signIn('user-1');
    await mirrorCheckinMutation('save', { id: 'c1', date: '2026-06-11', weight: 80 }, 'user-1', device.client);
    expect(db.tables.checkins).toHaveLength(1);
    expect(db.tables.checkins[0].weight).toBe(80);
  });

  it('deleteCheckin notifies with the removed entry date', () => {
    const events = [];
    setProgressSyncHandler((type, payload) => events.push({ type, payload }));
    const id = saveCheckin({ date: '2026-06-12', weight: 80 });
    deleteCheckin(id);
    expect(events.at(-1)).toEqual({ type: 'delete', payload: { id, date: '2026-06-12' } });
  });

  // Regression: a second device with the same day under another id used to push
  // it in one batch with everything else; the unique(user_id, date) clash rejected
  // the whole batch, and the stale local day overwrote the cloud's.
  it('a day logged before signing in yields to the cloud; other days are pushed', async () => {
    db.tables.checkins.push(cloudDay());
    saveCheckin({ date: '2026-06-10', weight: 80, workoutsDone: [] });
    saveCheckin({ date: '2026-06-11', weight: 81, workoutsDone: [] });

    await device.signIn('user-1');

    expect(db.tables.checkins.map((r) => [r.date, r.weight]).sort()).toEqual([
      ['2026-06-10', 80],
      ['2026-06-11', 79.8],
    ]);
    expect(listCheckins().find((c) => c.date === '2026-06-11')).toMatchObject({ id: 'cloud-c', weight: 79.8 });
    expect(listCheckins()).toHaveLength(2);
  });
});
