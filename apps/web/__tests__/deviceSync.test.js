import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  deleteCheckin,
  deletePlan,
  listCheckins,
  listPlans,
  MAX_PLANS,
  renamePlan,
  saveCheckin,
  savePlan,
} from '@fitflow/core';
import { makeDatabase } from './helpers/fakeSupabase.js';
import { makeDevice, samplePlan } from './helpers/devices.js';

const DAY = '2026-06-10';
const names = () => listPlans().map((p) => p.name).sort();

describe.each([
  ['before the updated_at migration', { withUpdatedAt: false }],
  ['after the updated_at migration', { withUpdatedAt: true }],
  ['with a server clock 5 minutes ahead', { withUpdatedAt: true, ahead: 300_000 }],
  ['with a server clock 5 minutes behind', { withUpdatedAt: true, ahead: -300_000 }],
])('one account on two devices, %s', (_label, options) => {
  let db;
  let phone;
  let laptop;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db = makeDatabase(options);
    phone = makeDevice(db);
    laptop = makeDevice(db);
  });

  async function sharePlan(name = 'Shared') {
    await phone.signIn('user-a');
    const id = savePlan(samplePlan(1), name);
    await phone.settle();
    await laptop.signIn('user-a');
    expect(names()).toEqual([name]);
    return id;
  }

  it('a deleted plan does not come back when the other device syncs', async () => {
    const id = await sharePlan();
    phone.use();
    deletePlan(id);
    await phone.settle();

    await laptop.sync();
    expect(listPlans()).toEqual([]);
    await phone.sync();
    expect(listPlans()).toEqual([]);
    expect(db.tables.plans.every((r) => r.data.deleted)).toBe(true);
  });

  it('the marker left by a deletion holds no plan content', async () => {
    const id = await sharePlan();
    deletePlan(id);
    await laptop.settle();
    expect(db.tables.plans[0].name).toBeNull();
    expect(Object.keys(db.tables.plans[0].data).sort()).toEqual(['deleted', 'deletedAt']);
  });

  it('editing the plan on a device that missed the deletion does not revive it', async () => {
    const id = await sharePlan();
    phone.use();
    deletePlan(id);
    await phone.settle();

    laptop.use();
    renamePlan(id, 'Edited later');
    await laptop.settle();
    expect(db.tables.plans[0].data.deleted).toBe(true);
    await laptop.sync();
    expect(listPlans()).toEqual([]);
  });

  it('a deletion made offline is sent later and not undone by the download', async () => {
    const id = await sharePlan();
    laptop.client.offline = true;
    deletePlan(id);
    await laptop.settle();
    laptop.client.offline = false;
    await laptop.sync();
    expect(listPlans()).toEqual([]);
    await phone.sync();
    expect(listPlans()).toEqual([]);
  });

  it('a plan the cloud has never seen is uploaded, not taken for deleted', async () => {
    await sharePlan();
    laptop.client.offline = true;
    savePlan(samplePlan(2), 'Made offline');
    await laptop.settle();
    laptop.client.offline = false;
    await laptop.sync();
    expect(names()).toEqual(['Made offline', 'Shared']);
    await phone.sync();
    expect(names()).toEqual(['Made offline', 'Shared']);
  });

  it('an offline rename reaches the other device', async () => {
    const id = await sharePlan();
    laptop.client.offline = true;
    renamePlan(id, 'Renamed offline');
    await laptop.settle();
    laptop.client.offline = false;
    await laptop.sync();
    expect(names()).toEqual(['Renamed offline']);
    await phone.sync();
    expect(names()).toEqual(['Renamed offline']);
  });

  it('an offline edit of a day the cloud already has is not lost', async () => {
    await phone.signIn('user-a');
    saveCheckin({ date: DAY, weight: 80, workoutsDone: [] });
    await phone.settle();
    await laptop.signIn('user-a');

    laptop.client.offline = true;
    saveCheckin({ date: DAY, weight: 79, workoutsDone: ['Monday'] });
    await laptop.settle();
    laptop.client.offline = false;
    await laptop.sync();
    expect(listCheckins()[0]).toMatchObject({ weight: 79, workoutsDone: ['Monday'] });
    await phone.sync();
    expect(listCheckins()[0]).toMatchObject({ weight: 79, workoutsDone: ['Monday'] });
  });

  it('a day deleted offline stays deleted, and logging it again brings it back', async () => {
    await phone.signIn('user-a');
    const id = saveCheckin({ date: DAY, weight: 80, workoutsDone: [] });
    await phone.settle();
    phone.client.offline = true;
    deleteCheckin(id);
    await phone.settle();
    phone.client.offline = false;
    await phone.sync();
    expect(listCheckins()).toEqual([]);
    expect(db.tables.checkins).toEqual([]);

    saveCheckin({ date: DAY, weight: 78, workoutsDone: [] });
    await phone.settle();
    await phone.sync();
    expect(listCheckins()[0].weight).toBe(78);
  });

  it('a rejected write is retried by the next sync', async () => {
    await phone.signIn('user-a');
    phone.client.failWrites = true;
    savePlan(samplePlan(1), 'Retry me');
    saveCheckin({ date: DAY, weight: 80, workoutsDone: [] });
    await phone.settle();
    expect(db.tables.plans).toEqual([]);
    phone.client.failWrites = false;
    await phone.sync();
    expect(db.tables.plans).toHaveLength(1);
    expect(db.tables.checkins).toHaveLength(1);
  });

  // Regression: the answer to a live save used to be stored with the device's time, so
  // with a slow clock the next offline change looked older than what it was based on.
  it('offline changes right after a sync are kept, several in a row', async () => {
    const id = await sharePlan();
    saveCheckin({ date: DAY, weight: 80, workoutsDone: [] });
    renamePlan(id, 'Online 1');
    renamePlan(id, 'Online 2');
    await laptop.settle();
    laptop.client.offline = true;
    renamePlan(id, 'Offline');
    deleteCheckin(listCheckins()[0].id);
    saveCheckin({ date: DAY, weight: 78, workoutsDone: [] });
    await laptop.settle();
    laptop.client.offline = false;
    await laptop.sync();
    await phone.sync();
    expect(names()).toEqual(['Offline']);
    expect(listCheckins().map((c) => c.weight)).toEqual([78]);
  });

  it('a synced plan whose row is gone from the cloud stays here but is not uploaded again', async () => {
    await sharePlan();
    db.tables.plans = [];
    await laptop.sync();
    expect(names()).toEqual(['Shared']);
    expect(db.tables.plans).toEqual([]);
  });

  it('an edit made while a sync is running is kept', async () => {
    const id = await sharePlan();
    let edited = false;
    laptop.client.beforeRequest = async () => {
      if (edited) return;
      edited = true;
      renamePlan(id, 'During sync');
    };
    await laptop.sync();
    await laptop.settle();
    expect(names()).toEqual(['During sync']);
    expect(db.tables.plans[0].name).toBe('During sync');
  });

  it('more offline plans than the limit all reach the cloud', async () => {
    await phone.signIn('user-a');
    phone.client.offline = true;
    for (let i = 1; i <= MAX_PLANS + 2; i++) savePlan(samplePlan(i), `P${i}`);
    await phone.settle();
    phone.client.offline = false;
    await phone.sync();
    expect(db.tables.plans).toHaveLength(MAX_PLANS + 2);
  });

  it('one row the database refuses does not hold back the rest', async () => {
    await phone.signIn('user-a');
    phone.client.offline = true;
    savePlan(samplePlan(1), 'Clashing');
    savePlan(samplePlan(2), 'Fine');
    const taken = listPlans().find((p) => p.name === 'Clashing').id;
    db.tables.plans.push({ id: taken, user_id: 'user-b', name: 'Theirs', data: {}, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' });
    await phone.settle();
    phone.client.offline = false;
    await phone.sync();
    expect(db.tables.plans.map((r) => r.name).sort()).toEqual(['Fine', 'Theirs']);
    expect(names()).toEqual(['Clashing', 'Fine']);
  });
});

describe('both devices edited the same thing (needs updated_at)', () => {
  it.each([
    ['the phone edited last', '2030-01-01T10:00:00.000Z', '2030-01-01T09:00:00.000Z', 70],
    ['the laptop edited last', '2030-01-01T09:00:00.000Z', '2030-01-01T10:00:00.000Z', 90],
  ])('the later edit wins when %s', async (_label, phoneTime, laptopTime, expected) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime('2030-01-01T08:00:00.000Z');
      const db = makeDatabase({ withUpdatedAt: true });
      const phone = makeDevice(db);
      const laptop = makeDevice(db);
      await phone.signIn('user-a');
      saveCheckin({ date: DAY, weight: 80, workoutsDone: [] });
      await phone.settle();
      await laptop.signIn('user-a');

      for (const [device, time, weight] of [[phone, phoneTime, 70], [laptop, laptopTime, 90]]) {
        device.client.offline = true;
        device.use();
        vi.setSystemTime(time);
        saveCheckin({ date: DAY, weight, workoutsDone: [] });
        await device.settle();
        device.client.offline = false;
      }
      vi.setSystemTime('2030-01-01T11:00:00.000Z');
      await phone.sync();
      await laptop.sync();
      await phone.sync();
      expect(db.tables.checkins[0].weight).toBe(expected);
      expect(listCheckins()[0].weight).toBe(expected);
      laptop.use();
      expect(listCheckins()[0].weight).toBe(expected);
    } finally {
      vi.useRealTimers();
    }
  });
});

it('changes are not dropped after the server clock is set back', async () => {
  const db = makeDatabase({ withUpdatedAt: true, ahead: 5000 });
  const phone = makeDevice(db);
  await phone.signIn('user-a');
  const id = savePlan(samplePlan(1), 'First');
  await phone.settle();
  db.setServerClock(0);
  renamePlan(id, 'Live');
  await phone.settle();
  expect(db.tables.plans[0].name).toBe('Live');
  phone.client.offline = true;
  renamePlan(id, 'Offline');
  await phone.settle();
  phone.client.offline = false;
  await phone.sync();
  expect(db.tables.plans[0].name).toBe('Offline');
  deletePlan(id);
  await phone.settle();
  expect(db.tables.plans[0].data.deleted).toBe(true);
});

it('the database keeps a plan deleted even when an old app version uploads it', async () => {
  const db = makeDatabase({ withUpdatedAt: true });
  const phone = makeDevice(db);
  await phone.signIn('user-a');
  const id = savePlan(samplePlan(1), 'Gone');
  await phone.settle();
  deletePlan(id);
  await phone.settle();
  await phone.client.from('plans').upsert({ id, user_id: 'user-a', name: 'Back', data: samplePlan(1) });
  await phone.client.from('plans').delete().eq('id', id);
  expect(db.tables.plans).toHaveLength(1);
  expect(db.tables.plans[0].data.deleted).toBe(true);
});
