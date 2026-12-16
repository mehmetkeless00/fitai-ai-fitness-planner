import { describe, it, expect, afterEach } from 'vitest';
import { toDateKey, daysAgoKey, parseDateKey, formatDate } from '../src/dates.js';

// Node re-reads TZ on change, so each test can pin a zone.
const ORIGINAL_TZ = process.env.TZ;
afterEach(() => { process.env.TZ = ORIGINAL_TZ; });

describe.each(['America/Los_Angeles', 'Europe/Istanbul', 'Pacific/Auckland', 'UTC'])('in %s', (tz) => {
  it('toDateKey uses the local calendar day, not the UTC day', () => {
    process.env.TZ = tz;
    // 00:30 and 23:30 local are the hours where the UTC day differs.
    expect(toDateKey(new Date(2026, 11, 15, 0, 30))).toBe('2026-12-15');
    expect(toDateKey(new Date(2026, 11, 15, 23, 30))).toBe('2026-12-15');
  });

  it('parseDateKey round-trips through toDateKey', () => {
    process.env.TZ = tz;
    expect(toDateKey(parseDateKey('2026-12-15'))).toBe('2026-12-15');
    expect(toDateKey(parseDateKey('2026-01-01'))).toBe('2026-01-01');
  });

  it('formatDate shows the stored day for a date key', () => {
    process.env.TZ = tz;
    expect(formatDate('2026-12-15', 'en')).toBe('Dec 15, 2026');
    expect(formatDate('2026-12-15', 'tr')).toBe('15.12.2026');
  });

  it('a Monday-midnight week strip keeps its weekdays', () => {
    process.env.TZ = tz;
    const monday = new Date(2026, 11, 14); // Mon 14 Dec 2026, local midnight
    const keys = [0, 1, 2, 3, 4, 5, 6].map((i) =>
      toDateKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
    expect(keys[0]).toBe('2026-12-14');
    expect(keys[6]).toBe('2026-12-20');
  });
});

describe('daysAgoKey', () => {
  it('crosses month and year boundaries in local time', () => {
    process.env.TZ = 'Europe/Istanbul';
    expect(daysAgoKey(28, new Date(2026, 0, 10, 1, 0))).toBe('2025-12-13');
    expect(daysAgoKey(0, new Date(2026, 0, 10, 1, 0))).toBe('2026-01-10');
  });
});

describe('formatDate', () => {
  it('still accepts full ISO timestamps', () => {
    process.env.TZ = 'UTC';
    expect(formatDate('2026-03-05T10:00:00.000Z', 'tr')).toBe('05.03.2026');
  });

  it('returns an empty string for garbage instead of "NaN"', () => {
    expect(formatDate('not a date', 'en')).toBe('');
    expect(formatDate(undefined, 'tr')).toBe('');
  });
});
