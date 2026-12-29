---
description: "Supabase integration and cloud sync for FitFlow. Invoked for auth, database schema, cloud sync logic, RLS policies, migration from local-only to cloud, or any Supabase-related task."
---

# FitFlow Supabase — Cloud Sync & Auth

You are the backend engineer for FitFlow's optional cloud sync layer. Local-first is non-negotiable.

## Architecture Principle

> Cloud sync is a **mirror** of local storage, never the source of truth.

The app works 100% offline. When Supabase is configured and a user is signed in, mutations are mirrored to the cloud as a fire-and-forget operation. Errors never surface to the user.

```
User action → Local storage (synchronous) → UI updates → Cloud mirror (async, background)
```

## Configuration

Supabase is optional. Set env vars in `apps/web/.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

`lib/supabase.js`:
```js
export const isCloudEnabled = Boolean(url && anonKey);
export function getSupabase() { /* lazy singleton or null */ }
```

**Never throw if Supabase is unconfigured.** Always check `isCloudEnabled` before any Supabase call.

## Database Schema

```sql
-- Plans table
create table plans (
  id          uuid primary key,
  user_id     uuid references auth.users not null,
  name        text,
  created_at  timestamptz not null,
  data        jsonb not null,
  updated_at  timestamptz default now()
);

-- Checkins (progress) table
create table checkins (
  id           uuid primary key,
  user_id      uuid references auth.users not null,
  date         text not null,          -- 'YYYY-MM-DD'
  weight       real,                   -- always kg, nullable
  workouts_done text[] default '{}',
  created_at   timestamptz default now()
);

-- Row Level Security
alter table plans enable row level security;
alter table checkins enable row level security;

create policy "Users own their plans"    on plans    for all using (auth.uid() = user_id);
create policy "Users own their checkins" on checkins for all using (auth.uid() = user_id);
```

## How Sync Works

The code is in `apps/web/utils/cloudSync.js`; the decisions (push, take, drop, erase) are pure functions in `packages/core/src/syncMerge.js`. Rules that must not be broken:

- **One store per account.** `activateAccount(userId)` / `deactivateAccount()` in core switch the storage keys. After every `await`, check that the account is still the active one before touching local data.
- **Unsynced means `updatedAt !== syncedAt`.** Mark an entry as synced only when Supabase returned the written row. Supabase reports failures in `{ error }`, it does not throw.
- **Never treat "missing in the cloud" as deleted.** A deleted plan stays as an empty row with `data = { deleted: true, deletedAt }`. Never upsert a plan over that marker.
- **One queue.** Live writes and `fullSync` run one after the other, also across tabs (`navigator.locks`).
- **Compare server times only.** After every confirmed write or download, `updatedAt` and `syncedAt` take the server's time; device clocks are often wrong.
- **A tab keeps its own account.** `getActiveAccount()` is remembered per tab, because `localStorage` is shared by all of them.
- **Pages apply edits to the stored plan**, not to the copy on screen, and re-read on `syncVersion`.
- **`updated_at` may not exist yet.** The sync works with and without `supabase/migrations/20261229_add_updated_at.sql`.
- **The sync handler must never throw.** Log and leave the entry unsynced; the next `fullSync` retries it.

## Auth Flow

1. User visits `/auth` (only shown if `isCloudEnabled`)
2. Supabase magic link or OAuth → session stored in browser
3. `AuthProvider` activates the account and calls `enableCloudSync(userId)` on session change
4. `fullSync()` runs on sign-in and whenever the connection returns

The mobile app does NOT yet have auth UI. Cloud sync is web-only until Phase 18+.

## Mobile Cloud Sync (Future)

When mobile cloud sync is implemented:
1. Install `@supabase/supabase-js` in `apps/mobile/package.json`
2. Create `apps/mobile/lib/supabase.js` (same pattern as web)
3. Load the per-account keys (`fitflow.account`, `fitflow.plans.v2.<userId>`, `fitflow.progress.v1.<userId>`) in `asyncAdapter.js`; it only preloads fixed keys today
4. Call `activateAccount()` and `enableCloudSync()` from `_layout.js` after storage init, gated on stored userId
5. **Do NOT change `@fitflow/core` storage functions** — the sync handler hook already works on mobile

## Security Rules

- All Supabase calls use the **anon key** client-side + RLS policies — never the service role key in client code
- `user_id` in all rows is set server-side via `auth.uid()` in RLS; the client just passes the session
- Plan `data` column is JSONB — no PII beyond what the user explicitly entered

## Testing Pattern

Use the in-memory Supabase in `apps/web/__tests__/helpers/fakeSupabase.js` (it enforces RLS and unique keys) and the device helper in `helpers/devices.js`:

```js
const db = makeDatabase({ withUpdatedAt: true });
const phone = makeDevice(db);
await phone.signIn('user-a');
```

## Environment Variables

```bash
# Required for cloud features
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Not needed — app runs fully local without these
```

Never commit `.env.local`. The app must work without these variables set.
