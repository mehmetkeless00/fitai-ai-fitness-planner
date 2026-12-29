import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  activateAccount,
  deletePlan,
  getActivePlan,
  listCheckins,
  listPlans,
  renamePlan,
  saveCheckin,
  savePlan,
} from '@fitflow/core';
import { fullSync } from '../utils/cloudSync.js';
import { makeDatabase } from './helpers/fakeSupabase.js';
import { makeDevice, otherTab, samplePlan } from './helpers/devices.js';

const day = (n) => `2026-06-${String(n).padStart(2, '0')}`;
const names = () => listPlans().map((p) => p.name).sort();
const rowsOf = (db, table, user) => db.tables[table].filter((r) => r.user_id === user);

describe.each([
  ['before the updated_at migration', { withUpdatedAt: false }],
  ['after the updated_at migration', { withUpdatedAt: true }],
  ['with a server clock 5 minutes ahead', { withUpdatedAt: true, ahead: 300_000 }],
  ['with a server clock 5 minutes behind', { withUpdatedAt: true, ahead: -300_000 }],
])('two accounts on one browser, %s', (_label, options) => {
  let db;
  let browser;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db = makeDatabase(options);
    browser = makeDevice(db);
  });

  it('B sees nothing of A, neither while signing in nor after a sync', async () => {
    await browser.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    saveCheckin({ date: day(1), weight: 80, workoutsDone: ['Monday'] });
    await browser.settle();
    browser.signOut();
    expect(listPlans()).toEqual([]);
    expect(listCheckins()).toEqual([]);

    await browser.signIn('user-b');
    expect(listPlans()).toEqual([]);
    expect(listCheckins()).toEqual([]);
    expect(getActivePlan()).toBeNull();
    expect(rowsOf(db, 'plans', 'user-b')).toEqual([]);
    expect(rowsOf(db, 'checkins', 'user-b')).toEqual([]);
  });

  it("B's own plan and day reach the cloud, even on a day A also logged", async () => {
    await browser.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    saveCheckin({ date: day(1), weight: 80, workoutsDone: [] });
    await browser.settle();
    browser.signOut();

    await browser.signIn('user-b');
    savePlan(samplePlan(2), 'B plan');
    saveCheckin({ date: day(1), weight: 60, workoutsDone: [] });
    await browser.settle();
    await browser.sync();

    expect(rowsOf(db, 'plans', 'user-b').map((r) => r.name)).toEqual(['B plan']);
    expect(rowsOf(db, 'checkins', 'user-b').map((r) => r.weight)).toEqual([60]);
    expect(rowsOf(db, 'plans', 'user-a').map((r) => r.name)).toEqual(['A plan']);
    expect(rowsOf(db, 'checkins', 'user-a').map((r) => r.weight)).toEqual([80]);
  });

  it('switching accounts directly, without signing out first, keeps them apart', async () => {
    await browser.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    await browser.settle();
    await browser.signIn('user-b');
    savePlan(samplePlan(2), 'B plan');
    await browser.settle();
    expect(names()).toEqual(['B plan']);
    await browser.signIn('user-a');
    expect(names()).toEqual(['A plan']);
  });

  it("A's offline changes survive B using the browser and upload when A returns", async () => {
    await browser.signIn('user-a');
    browser.client.offline = true;
    savePlan(samplePlan(1), 'A offline');
    saveCheckin({ date: day(1), weight: 80, workoutsDone: [] });
    await browser.settle();
    browser.signOut();

    browser.client.offline = false;
    await browser.signIn('user-b');
    expect(db.tables.plans).toEqual([]);
    browser.signOut();

    await browser.signIn('user-a');
    expect(rowsOf(db, 'plans', 'user-a').map((r) => r.name)).toEqual(['A offline']);
    expect(rowsOf(db, 'checkins', 'user-a')).toHaveLength(1);
  });

  it('a download that arrives after the switch is not written into the other account', async () => {
    const other = makeDevice(db);
    await other.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    saveCheckin({ date: day(1), weight: 80, workoutsDone: [] });
    await other.settle();

    // The account changes on this browser while A's rows are on their way.
    let arrived;
    browser.client.beforeRequest = async () => {
      if (arrived) return;
      arrived = true;
      const { activateAccount } = await import('@fitflow/core');
      activateAccount('user-b');
    };
    await browser.signIn('user-a');
    expect(arrived).toBe(true);
    expect(listPlans()).toEqual([]);
    expect(listCheckins()).toEqual([]);
  });

  it("an upload still queued when the user switches is never stored as the other user's", async () => {
    await browser.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    const switched = browser.signIn('user-b');
    await switched;
    await browser.settle();
    expect(rowsOf(db, 'plans', 'user-b')).toEqual([]);

    await browser.signIn('user-a');
    expect(rowsOf(db, 'plans', 'user-a').map((r) => r.name)).toEqual(['A plan']);
  });

  it('syncing without a session neither reads an empty cloud as truth nor confirms anything', async () => {
    await browser.signIn('user-a');
    const id = savePlan(samplePlan(1), 'A plan');
    await browser.settle();
    browser.client.session = null;
    deletePlan(id);
    await fullSync('user-a', browser.client);
    expect(db.tables.plans[0].data.deleted).toBeUndefined();

    browser.client.session = 'user-a';
    await browser.sync();
    expect(db.tables.plans[0].data.deleted).toBe(true);
    expect(listPlans()).toEqual([]);
  });

  // Regression: all tabs share localStorage, so the tab that hears about the switch
  // second used to believe nothing had changed and kept the old account on screen.
  it('a second tab notices the switch and never writes its old data into the new account', async () => {
    await browser.signIn('user-a');
    saveCheckin({ date: day(1), weight: 91.7, workoutsDone: [] });
    await browser.settle();
    const secondTab = otherTab(browser.storage);
    globalThis.localStorage = secondTab;
    expect(listCheckins()).toHaveLength(1);

    browser.signOut();
    await browser.signIn('user-b');

    // The second tab has not heard yet: what it saves still belongs to A.
    globalThis.localStorage = secondTab;
    saveCheckin({ date: day(2), weight: 91.5, workoutsDone: [] });
    expect(activateAccount('user-b')).toBe(true);
    expect(listCheckins()).toEqual([]);
    await browser.sync();
    expect(rowsOf(db, 'checkins', 'user-b')).toEqual([]);

    await browser.signIn('user-a');
    expect(rowsOf(db, 'checkins', 'user-a').map((r) => r.weight).sort()).toEqual([91.5, 91.7]);
  });

  it('a full disk while switching does not mix the accounts', async () => {
    await browser.signIn('user-a');
    savePlan(samplePlan(1), 'A plan');
    await browser.settle();
    browser.storage.full = (key) => key === 'fitflow.account';
    await browser.signIn('user-b');
    savePlan(samplePlan(2), 'B plan');
    await browser.settle();
    await browser.signIn('user-a');
    expect(names()).toEqual(['A plan']);
    expect(rowsOf(db, 'plans', 'user-a').map((r) => r.name)).toEqual(['A plan']);
    expect(rowsOf(db, 'plans', 'user-b').map((r) => r.name)).toEqual(['B plan']);
  });

  it('data made before signing in moves into the first account and only there', async () => {
    browser.use();
    savePlan(samplePlan(1), 'Before sign-in');
    saveCheckin({ date: day(1), weight: 70, workoutsDone: [] });

    await browser.signIn('user-a');
    expect(names()).toEqual(['Before sign-in']);
    expect(getActivePlan().name).toBe('Before sign-in');
    expect(rowsOf(db, 'plans', 'user-a')).toHaveLength(1);
    expect(rowsOf(db, 'checkins', 'user-a')).toHaveLength(1);

    await browser.signIn('user-b');
    expect(listPlans()).toEqual([]);
    expect(listCheckins()).toEqual([]);
    expect(rowsOf(db, 'plans', 'user-b')).toEqual([]);
  });

  it('a full disk while moving data into the account loses nothing', async () => {
    browser.use();
    savePlan(samplePlan(1), 'Precious');
    saveCheckin({ date: day(1), weight: 70, workoutsDone: [] });
    browser.storage.full = (key) => key.endsWith('.user-a');
    await browser.signIn('user-a');
    browser.signOut();
    expect(names()).toEqual(['Precious']);
    expect(listCheckins()).toHaveLength(1);

    browser.storage.full = () => false;
    await browser.signIn('user-a');
    expect(names()).toEqual(['Precious']);
    expect(listCheckins()).toHaveLength(1);
  });

  it("one account cannot change or delete another's rows", async () => {
    await browser.signIn('user-a');
    const id = savePlan(samplePlan(1), 'A plan');
    await browser.settle();
    await browser.signIn('user-b');
    renamePlan(id, 'Hijacked');
    deletePlan(id);
    await browser.settle();
    expect(rowsOf(db, 'plans', 'user-a')[0]).toMatchObject({ name: 'A plan' });
    expect(rowsOf(db, 'plans', 'user-a')[0].data.deleted).toBeUndefined();
  });
});
