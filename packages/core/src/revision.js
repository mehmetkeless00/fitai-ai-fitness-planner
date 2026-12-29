// Every local change stamps `updatedAt`; `syncedAt` is the stamp the cloud last
// confirmed. They differ while a change still has to be uploaded.

/** ISO time that is always later than `previous`, even within one millisecond or after a clock change. */
export function nextStamp(previous) {
  const last = previous ? Date.parse(previous) : 0;
  return new Date(Math.max(Date.now(), (last || 0) + 1)).toISOString();
}

export function hasUnsyncedChanges(entry) {
  return !entry.syncedAt || entry.updatedAt !== entry.syncedAt;
}
