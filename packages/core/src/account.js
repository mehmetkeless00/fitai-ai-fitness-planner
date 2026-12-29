import { getActiveAccount, setActiveAccount } from './storage/account.js';
import { adoptAnonymousPlans } from './planStorage.js';
import { adoptAnonymousCheckins } from './progressStorage.js';

/**
 * Shows the data of the signed-in account. Whatever was made on this device before
 * signing in moves into it. Returns true when a different account was shown before.
 */
export function activateAccount(userId) {
  const changed = getActiveAccount() !== userId;
  adoptAnonymousPlans(userId);
  adoptAnonymousCheckins(userId);
  if (changed) setActiveAccount(userId);
  return changed;
}

/**
 * Hides the account's data after signing out. It stays on the device under the
 * account's own keys, so changes that were not uploaded yet are not lost.
 */
export function deactivateAccount() {
  const changed = getActiveAccount() !== null;
  if (changed) setActiveAccount(null);
  return changed;
}
