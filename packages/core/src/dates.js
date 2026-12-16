// Calendar-date helpers. Check-ins are keyed by the user's *local* calendar day
// ('YYYY-MM-DD'). Never derive a key with toISOString(): that is the UTC day,
// which is yesterday in Turkey just after midnight and tomorrow on a US evening.

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (n) => String(n).padStart(2, '0');

/** Local calendar day of `date` as 'YYYY-MM-DD'. */
export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Date-key `days` days before (negative: after) today, in local time. */
export function daysAgoKey(days, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() - days);
  return toDateKey(d);
}

/**
 * Parses a 'YYYY-MM-DD' key as local midnight; anything else (ISO timestamps)
 * goes through Date. `new Date('2026-12-15')` would be UTC midnight, which is
 * Dec 14 for anyone west of Greenwich.
 */
export function parseDateKey(str) {
  const m = DATE_KEY_RE.exec(str || '');
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(str);
}

// Always Gregorian — avoids the iOS Hijri calendar bug when device region is Arabic.
export function formatDate(dateStr, lang) {
  const d = parseDateKey(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const day = d.getDate();
  const month = d.getMonth();
  const year = d.getFullYear();
  if (lang === 'tr') return `${pad(day)}.${pad(month + 1)}.${year}`;
  return `${MONTHS_EN[month]} ${day}, ${year}`;
}
