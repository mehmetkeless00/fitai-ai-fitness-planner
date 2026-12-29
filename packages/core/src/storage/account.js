import { getAdapter } from './adapter.js';

// Which signed-in account this device is showing. Each account keeps its plans and
// check-ins under its own storage keys, so two people sharing a browser never see
// or upload each other's data. Without an account the original keys are used.
const ACCOUNT_KEY = 'fitflow.account';

export function getActiveAccount() {
  try {
    return getAdapter().getItem(ACCOUNT_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveAccount(userId) {
  try {
    if (userId) getAdapter().setItem(ACCOUNT_KEY, userId);
    else getAdapter().removeItem(ACCOUNT_KEY);
  } catch {
    // Storage disabled: nothing is persisted, so there is nothing to keep apart.
  }
}

export function accountKey(baseKey, userId) {
  return userId ? `${baseKey}.${userId}` : baseKey;
}
