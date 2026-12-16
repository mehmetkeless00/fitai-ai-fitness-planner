import { describe, it, expect, afterEach, vi } from 'vitest';
import { makeUuid } from '../src/ids.js';
import { savePlan } from '../src/planStorage.js';
import { saveCheckin } from '../src/progressStorage.js';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('makeUuid', () => {
  it('uses crypto.randomUUID when available', () => {
    expect(makeUuid()).toMatch(UUID_V4);
  });

  // Hermes (React Native) has no global crypto; ids still go to uuid columns.
  it('produces a valid v4 UUID without crypto', () => {
    vi.stubGlobal('crypto', undefined);
    const ids = new Set(Array.from({ length: 500 }, makeUuid));
    for (const id of ids) expect(id).toMatch(UUID_V4);
    expect(ids.size).toBe(500);
  });

  it('plan and check-in ids are UUIDs without crypto', () => {
    vi.stubGlobal('crypto', undefined);
    globalThis.localStorage = new MemoryStorage();
    expect(savePlan({ dailyCalories: 2000 })).toMatch(UUID_V4);
    expect(saveCheckin({ date: '2026-12-15', weight: 80 })).toMatch(UUID_V4);
  });
});
