import { createClient } from '@supabase/supabase-js';

// Cloud sync is optional: without these env vars the app runs fully local-only
// (no sign-in UI, no network calls) — exactly as it did before Supabase existed.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isCloudEnabled = Boolean(url && anonKey);

// Named here so that signing out works offline, when Supabase cannot end the session.
export const SESSION_KEY = 'fitflow.auth';

let client = null;

export function getSupabase() {
  if (!isCloudEnabled) return null;
  if (!client) {
    client = createClient(url, anonKey, { auth: { storageKey: SESSION_KEY } });
  }
  return client;
}
