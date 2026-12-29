import { createClient } from '@supabase/supabase-js';

// Cloud sync is optional: without these env vars the app runs fully local-only
// (no sign-in UI, no network calls) — exactly as it did before Supabase existed.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isCloudEnabled = Boolean(url && anonKey);

// Named here so that this browser can end a session itself, see endSession.
export const SESSION_KEY = 'fitflow.auth';

// A request that never gets an answer must not hold up everything queued behind it.
const REQUEST_TIMEOUT_MS = 30_000;
const fetchWithTimeout = (input, init) =>
  fetch(input, { ...init, signal: init?.signal || AbortSignal.timeout?.(REQUEST_TIMEOUT_MS) });

let client = null;

export function getSupabase() {
  if (!isCloudEnabled) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { storageKey: SESSION_KEY },
      global: { fetch: fetchWithTimeout },
    });
  }
  return client;
}

export function hasStoredSession() {
  return Boolean(window.localStorage.getItem(SESSION_KEY));
}

/**
 * Signs out of this browser at once and tells the server afterwards. Supabase's own
 * signOut waits for the server first: on a bad connection the session would still be
 * there when the next person opens the browser.
 */
export function endSession() {
  let token = null;
  try {
    token = JSON.parse(window.localStorage.getItem(SESSION_KEY))?.access_token;
  } catch {
    // Unreadable session: removing it is all that is left to do.
  }
  window.localStorage.removeItem(SESSION_KEY);
  if (token) getSupabase().auth.admin.signOut(token).catch(() => {});
}
