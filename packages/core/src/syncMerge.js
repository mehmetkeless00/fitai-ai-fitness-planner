import { hasUnsyncedChanges } from './revision.js';

// Decides what a sync has to do, without touching storage or the network.
// Remote entries carry `updatedAt` only when the database has that column (see
// apps/web/supabase/migrations); without it, an unsynced local change is the only
// evidence of who edited last.

const isNewer = (local, remote) => (local.updatedAt || '') > remote.updatedAt;

// Without changes here the cloud's version is taken, unless the download is older than
// what this device already confirmed: another tab may have uploaded since.
const isOutdated = (local, remote) => Boolean(remote.updatedAt) && remote.updatedAt < local.syncedAt;

/**
 * A plan deleted anywhere stays deleted. The cloud keeps a marker for it
 * (`remote.deleted`), so a plan is never removed just because a download came back short.
 * - push: upload the local version. A plan that was synced before but is missing from
 *   the cloud is left alone: uploading it could undo a deletion.
 * - take: store the cloud version locally
 * - drop: ids another device deleted
 * - erase: ids this device deleted that are still in the cloud
 */
export function planSyncActions(locals, remotes, deletedHere = {}) {
  const local = new Map(locals.map((p) => [p.id, p]));
  const remoteIds = new Set(remotes.map((r) => r.id));
  const actions = { push: [], take: [], drop: [], erase: [] };

  for (const remote of remotes) {
    const own = local.get(remote.id);
    if (remote.deleted) actions.drop.push(remote.id);
    else if (deletedHere[remote.id]) actions.erase.push(remote.id);
    else if (!own) actions.take.push(remote);
    else if (!hasUnsyncedChanges(own)) {
      if (!isOutdated(own, remote)) actions.take.push(remote);
    } else if (remote.updatedAt && !isNewer(own, remote)) actions.take.push(remote);
    else actions.push.push(own);
  }
  actions.push.push(...locals.filter((p) => !remoteIds.has(p.id) && hasUnsyncedChanges(p)));
  return actions;
}

/** Same for check-ins, which are matched by day. A day is only pushed when it has unsynced changes. */
export function checkinSyncActions(locals, remotes, deletedHere = {}) {
  const local = new Map(locals.map((c) => [c.date, c]));
  const remoteDates = new Set(remotes.map((r) => r.date));
  const actions = { push: [], take: [], erase: [] };

  for (const remote of remotes) {
    const own = local.get(remote.date);
    const deletion = deletedHere[remote.date];
    if (deletion && !(remote.updatedAt && remote.updatedAt > deletion.at)) actions.erase.push(remote.date);
    else if (!own) actions.take.push(remote);
    else if (!hasUnsyncedChanges(own)) {
      if (!isOutdated(own, remote)) actions.take.push(remote);
    }
    // Without a server time, a day this device never synced yields to the cloud's.
    else if (remote.updatedAt ? isNewer(own, remote) : own.syncedAt) actions.push.push(own);
    else actions.take.push(remote);
  }
  actions.push.push(...locals.filter((c) => !remoteDates.has(c.date) && hasUnsyncedChanges(c)));
  return actions;
}
