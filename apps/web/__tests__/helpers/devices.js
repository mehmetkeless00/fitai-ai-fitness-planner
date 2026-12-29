import { activateAccount, deactivateAccount, getActiveAccount } from '@fitflow/core';
import { enableCloudSync, fullSync, mirrorMutation } from '../../utils/cloudSync.js';
import { makeClient } from './fakeSupabase.js';

export class MemoryStorage {
  constructor() {
    this.map = new Map();
    this.full = () => false;
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    if (this.full(k)) throw new Error('QuotaExceededError');
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}

/** Another tab of the same browser: the same stored data, but its own localStorage object. */
export function otherTab(storage) {
  const tab = new MemoryStorage();
  tab.map = storage.map;
  return tab;
}

/** A browser with its own storage and connection. Only one is "in use" at a time. */
export function makeDevice(db) {
  const device = { storage: new MemoryStorage(), client: makeClient(db, null) };

  device.use = () => {
    globalThis.localStorage = device.storage;
    enableCloudSync(device.client.session && getActiveAccount(), device.client);
  };
  // Same steps as AuthProvider on a session change.
  device.signIn = async (userId) => {
    device.client.session = userId;
    globalThis.localStorage = device.storage;
    activateAccount(userId);
    device.use();
    await device.sync();
  };
  device.signOut = () => {
    device.client.session = null;
    globalThis.localStorage = device.storage;
    deactivateAccount();
    device.use();
  };
  device.sync = () => {
    device.use();
    return fullSync(device.client.session, device.client);
  };
  // Resolves once every upload queued so far has finished.
  device.settle = () => mirrorMutation('none', {}, device.client.session, device.client);
  return device;
}

export const samplePlan = (n = 1) => ({
  fitnessGoal: 'build-muscle',
  dailyCalories: 2000 + n,
  generatedAt: new Date(2026, 0, n).toISOString(),
});
