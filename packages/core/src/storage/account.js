import { getAdapter, getStorageObject } from './adapter.js';

// Which signed-in account this device is showing. Each account keeps its plans and
// check-ins under its own storage keys, so two people sharing a browser never see
// or upload each other's data. Without an account the original keys are used.
const ACCOUNT_KEY = 'fitflow.account';

// The stored key is shared by all open tabs, but a tab must keep reading and writing
// the account it has on screen until it switches itself. So each tab remembers it;
// the key only decides where a new tab starts.
const shown = new WeakMap();

export function getActiveAccount() {
  try {
    const storage = getStorageObject();
    if (!storage) return null;
    if (!shown.has(storage)) shown.set(storage, getAdapter().getItem(ACCOUNT_KEY) || null);
    return shown.get(storage);
  } catch {
    return null;
  }
}

export function setActiveAccount(userId) {
  try {
    shown.set(getStorageObject(), userId || null);
    // Removed first: if the disk is too full to write, a new tab must not start
    // with the previous account.
    getAdapter().removeItem(ACCOUNT_KEY);
    if (userId) getAdapter().setItem(ACCOUNT_KEY, userId);
  } catch {
    // This tab still shows the right account; a new tab starts signed out until
    // the session is known.
  }
}

export function accountKey(baseKey, userId) {
  return userId ? `${baseKey}.${userId}` : baseKey;
}
