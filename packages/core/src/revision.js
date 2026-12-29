// Every local change stamps `updatedAt`; `syncedAt` is the stamp the cloud last
// confirmed. They differ while a change still has to be uploaded.
//
// Once confirmed, both hold the server's time. Device clocks are often wrong, and the
// next local change must still count as later than the version it was made on.

/** ISO time that is always later than `previous`, even within one millisecond or after a clock change. */
export function nextStamp(previous) {
  const last = previous ? Date.parse(previous) : 0;
  return new Date(Math.max(Date.now(), (last || 0) + 1)).toISOString();
}

export function hasUnsyncedChanges(entry) {
  return !entry.syncedAt || entry.updatedAt !== entry.syncedAt;
}

/** Notes that the cloud stored the version stamped `version` at server time `storedAt`. */
export function confirmSynced(entry, version, storedAt = version) {
  const changedSince = entry.updatedAt !== version;
  entry.syncedAt = storedAt;
  if (!changedSince) entry.updatedAt = storedAt;
  else if (entry.updatedAt <= storedAt) entry.updatedAt = nextStamp(storedAt);
}
