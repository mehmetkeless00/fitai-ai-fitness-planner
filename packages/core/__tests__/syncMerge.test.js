import { describe, expect, it } from 'vitest';
import { checkinSyncActions, planSyncActions } from '../src/syncMerge.js';

const T1 = '2026-06-01T00:00:00.000Z';
const T2 = '2026-06-02T00:00:00.000Z';
const T3 = '2026-06-03T00:00:00.000Z';
const ids = (list) => list.map((x) => x.id ?? x);

describe('planSyncActions', () => {
  const clean = { id: 'p', updatedAt: T1, syncedAt: T1 };
  const edited = { id: 'p', updatedAt: T2, syncedAt: T1 };
  const cases = [
    ['never uploaded: push', [{ id: 'p', updatedAt: T1 }], [], {}, { push: ['p'] }],
    ['synced before, gone from the cloud: leave alone', [clean], [], {}, {}],
    ['only in the cloud: take', [], [{ id: 'p' }], {}, { take: ['p'] }],
    ['unchanged here: take', [clean], [{ id: 'p', updatedAt: T3 }], {}, { take: ['p'] }],
    ['unchanged here, download older than the last sync: ignore', [{ id: 'p', updatedAt: T2, syncedAt: T2 }], [{ id: 'p', updatedAt: T1 }], {}, {}],
    ['changed here, no server time: push', [edited], [{ id: 'p' }], {}, { push: ['p'] }],
    ['changed here last: push', [edited], [{ id: 'p', updatedAt: T1 }], {}, { push: ['p'] }],
    ['changed in the cloud last: take', [edited], [{ id: 'p', updatedAt: T3 }], {}, { take: ['p'] }],
    ['deleted elsewhere, even if changed here: drop', [edited], [{ id: 'p', deleted: true }], {}, { drop: ['p'] }],
    ['deleted here: erase', [], [{ id: 'p', updatedAt: T3 }], { p: { at: T1 } }, { erase: ['p'] }],
    ['deleted on both sides: only noted', [], [{ id: 'p', deleted: true }], { p: { at: T1 } }, { drop: ['p'] }],
  ];
  it.each(cases)('%s', (_name, locals, remotes, deleted, expected) => {
    const actions = planSyncActions(locals, remotes, deleted);
    const result = Object.fromEntries(Object.entries(actions).map(([k, v]) => [k, ids(v)]));
    expect(result).toEqual({ push: [], take: [], drop: [], erase: [], ...expected });
  });
});

describe('checkinSyncActions', () => {
  const d = '2026-06-01';
  const clean = { id: 'c', date: d, updatedAt: T1, syncedAt: T1 };
  const edited = { ...clean, updatedAt: T2 };
  const never = { id: 'c', date: d, updatedAt: T2 };
  const cloud = (updatedAt) => [{ id: 'c', date: d, updatedAt }];
  const cases = [
    ['never synced, only here: push', [never], [], {}, { push: ['c'] }],
    ['synced before, gone from the cloud: leave alone', [clean], [], {}, {}],
    ['unchanged here, download older than the last sync: ignore', [{ ...clean, updatedAt: T2, syncedAt: T2 }], cloud(T1), {}, {}],
    ['never synced, no server time: the cloud wins', [never], cloud(), {}, { take: ['c'] }],
    ['edited since the last sync, no server time: push', [edited], cloud(), {}, { push: ['c'] }],
    ['edited here last: push', [never], cloud(T1), {}, { push: ['c'] }],
    ['edited in the cloud last: take', [edited], cloud(T3), {}, { take: ['c'] }],
    ['deleted here: erase', [], cloud(T1), { [d]: { at: T2 } }, { erase: [d] }],
    ['deleted here, logged again elsewhere later: take', [], cloud(T3), { [d]: { at: T2 } }, { take: ['c'] }],
  ];
  it.each(cases)('%s', (_name, locals, remotes, deleted, expected) => {
    const actions = checkinSyncActions(locals, remotes, deleted);
    const result = Object.fromEntries(Object.entries(actions).map(([k, v]) => [k, ids(v)]));
    expect(result).toEqual({ push: [], take: [], erase: [], ...expected });
  });
});
