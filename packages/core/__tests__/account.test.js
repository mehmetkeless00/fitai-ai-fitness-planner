import { beforeEach, describe, expect, it } from 'vitest';
import {
  activateAccount,
  deactivateAccount,
  deleteCheckin,
  deletePlan,
  getActiveAccount,
  getActivePlan,
  importPlans,
  listCheckins,
  listDeletedCheckins,
  listDeletedPlans,
  listPlans,
  markCheckinDeletionSynced,
  markCheckinsSynced,
  markPlanDeletionSynced,
  markPlanSynced,
  MAX_PLANS,
  removeDeletedPlans,
  renamePlan,
  saveCheckin,
  savePlan,
  setActivePlan,
} from '../src/index.js';
import { hasUnsyncedChanges, nextStamp } from '../src/revision.js';

class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
}

const plan = (n = 1) => ({ dailyCalories: 2000 + n, generatedAt: new Date(2026, 0, n).toISOString() });
const names = () => listPlans().map((p) => p.name);

beforeEach(() => { globalThis.localStorage = new MemoryStorage(); });

describe('accounts', () => {
  it('keep their plans and check-ins apart, and come back after signing in again', () => {
    expect(activateAccount('a')).toBe(true);
    savePlan(plan(1), 'A');
    saveCheckin({ date: '2026-06-01', weight: 80 });

    activateAccount('b');
    expect(listPlans()).toEqual([]);
    expect(listCheckins()).toEqual([]);
    savePlan(plan(2), 'B');

    expect(deactivateAccount()).toBe(true);
    expect(getActiveAccount()).toBeNull();
    expect(listPlans()).toEqual([]);

    activateAccount('a');
    expect(names()).toEqual(['A']);
    expect(listCheckins()).toHaveLength(1);
    expect(activateAccount('a')).toBe(false);
  });

  it('take over what was made before signing in, keeping the active plan', () => {
    const first = savePlan(plan(1), 'first');
    savePlan(plan(2), 'second');
    setActivePlan(first);
    activateAccount('a');
    expect(names()).toEqual(['second', 'first']);
    expect(getActivePlan().id).toBe(first);
    expect(listPlans().every(hasUnsyncedChanges)).toBe(true);
    deactivateAccount();
    expect(listPlans()).toEqual([]);
  });

  it('take over a plan from the oldest storage format once', () => {
    localStorage.setItem('userPlan', JSON.stringify(plan(1)));
    activateAccount('a');
    expect(listPlans()).toHaveLength(1);
    activateAccount('b');
    expect(listPlans()).toEqual([]);
  });

  it('keep the oldest-format plan when the disk is too full to convert it', () => {
    localStorage.setItem('userPlan', JSON.stringify(plan(1)));
    const { setItem } = localStorage;
    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    expect(listPlans()).toHaveLength(1);
    localStorage.setItem = setItem;
    expect(localStorage.getItem('userPlan')).not.toBeNull();
    expect(listPlans()).toHaveLength(1);
  });

  it('keep the later check-in when both have the same day', () => {
    activateAccount('a');
    saveCheckin({ date: '2026-06-01', weight: 80 });
    deactivateAccount();
    saveCheckin({ date: '2026-06-01', weight: 78 });
    const stored = JSON.parse(localStorage.getItem('fitflow.progress.v1'));
    stored.entries[0].updatedAt = '2099-01-01T00:00:00.000Z';
    localStorage.setItem('fitflow.progress.v1', JSON.stringify(stored));
    activateAccount('a');
    expect(listCheckins().map((c) => c.weight)).toEqual([78]);
  });
});

describe('change tracking', () => {
  it('a change is unsynced until the cloud confirms exactly that version', () => {
    activateAccount('a');
    const id = savePlan(plan(1), 'one');
    const version = listPlans()[0].updatedAt;
    renamePlan(id, 'two');
    markPlanSynced(id, version);
    expect(hasUnsyncedChanges(listPlans()[0])).toBe(true);
    markPlanSynced(id, listPlans()[0].updatedAt);
    expect(hasUnsyncedChanges(listPlans()[0])).toBe(false);
  });

  it('check-ins are tracked the same way', () => {
    activateAccount('a');
    saveCheckin({ date: '2026-06-01', weight: 80 });
    markCheckinsSynced(listCheckins().map((c) => ({ date: c.date, version: c.updatedAt })));
    expect(hasUnsyncedChanges(listCheckins()[0])).toBe(false);
    saveCheckin({ date: '2026-06-01', weight: 79 });
    expect(hasUnsyncedChanges(listCheckins()[0])).toBe(true);
  });

  it("takes over the server's time, so the next change counts as later than it", () => {
    activateAccount('a');
    const id = savePlan(plan(1), 'one');
    const server = '2099-01-01T00:00:00.000Z';
    markPlanSynced(id, listPlans()[0].updatedAt, server);
    expect(hasUnsyncedChanges(listPlans()[0])).toBe(false);
    renamePlan(id, 'two');
    expect(listPlans()[0].updatedAt > server).toBe(true);
    deletePlan(id);
    expect(listDeletedPlans()[id].at > server).toBe(true);
  });

  it('a change made while the upload was running stays unsynced and later than it', () => {
    activateAccount('a');
    const id = savePlan(plan(1), 'one');
    const sent = listPlans()[0].updatedAt;
    renamePlan(id, 'two');
    markPlanSynced(id, sent, '2099-01-01T00:00:00.000Z');
    expect(hasUnsyncedChanges(listPlans()[0])).toBe(true);
    expect(listPlans()[0].updatedAt > '2099-01-01T00:00:00.000Z').toBe(true);
  });

  it('stamps always move forward, even when the clock is set back', () => {
    expect(nextStamp('2099-01-01T00:00:00.000Z')).toBe('2099-01-01T00:00:00.001Z');
  });

  it('unsynced plans are never trimmed in an account; synced ones are', () => {
    activateAccount('a');
    for (let i = 1; i <= MAX_PLANS + 2; i++) savePlan(plan(i), `P${i}`);
    expect(listPlans()).toHaveLength(MAX_PLANS + 2);
    listPlans().forEach((p) => markPlanSynced(p.id, p.updatedAt));
    savePlan(plan(20), 'newest');
    expect(listPlans()).toHaveLength(MAX_PLANS);
  });
});

describe('deletions', () => {
  it('a deleted plan cannot be imported again', () => {
    activateAccount('a');
    const id = savePlan(plan(1), 'gone');
    const [copy] = listPlans();
    deletePlan(id);
    expect(listDeletedPlans()[id].synced).toBe(false);
    importPlans([copy]);
    expect(listPlans()).toEqual([]);
    markPlanDeletionSynced(id);
    expect(listDeletedPlans()[id].synced).toBe(true);
  });

  it('removing a plan deleted elsewhere picks another active plan', () => {
    activateAccount('a');
    const kept = savePlan(plan(1), 'kept');
    const gone = savePlan(plan(2), 'gone');
    removeDeletedPlans([gone]);
    expect(getActivePlan().id).toBe(kept);
  });

  it('a deleted day is remembered until confirmed or logged again', () => {
    activateAccount('a');
    deleteCheckin(saveCheckin({ date: '2026-06-01', weight: 80 }));
    expect(Object.keys(listDeletedCheckins())).toEqual(['2026-06-01']);
    saveCheckin({ date: '2026-06-01', weight: 79 });
    expect(listDeletedCheckins()).toEqual({});
    deleteCheckin(listCheckins()[0].id);
    markCheckinDeletionSynced('2026-06-01');
    expect(listDeletedCheckins()).toEqual({});
  });

  it('nothing is remembered without an account, where no cloud copy exists', () => {
    deletePlan(savePlan(plan(1)));
    deleteCheckin(saveCheckin({ date: '2026-06-01', weight: 80 }));
    expect(listDeletedPlans()).toEqual({});
    expect(listDeletedCheckins()).toEqual({});
  });
});
