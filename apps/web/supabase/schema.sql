-- FitFlow cloud plans schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query),
-- then run the files in migrations/ in order. Do both before turning on sign-in.
-- Running it again is harmless.
--
-- A deleted plan stays as an empty row with data = {"deleted": true, "deletedAt": "..."},
-- so that other devices learn about the deletion.

create table if not exists public.plans (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text,
  created_at timestamptz not null default now(),
  data jsonb not null
);

create index if not exists plans_user_id_idx on public.plans (user_id);

-- Row Level Security: users can only ever see and modify their own plans.
alter table public.plans enable row level security;

drop policy if exists "Users can read own plans" on public.plans;
create policy "Users can read own plans"
  on public.plans for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own plans" on public.plans;
create policy "Users can insert own plans"
  on public.plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own plans" on public.plans;
create policy "Users can update own plans"
  on public.plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No delete policy: the app leaves an empty marker instead (see above). Removing the row
-- would make other devices take the plan for one that was never uploaded.
drop policy if exists "Users can delete own plans" on public.plans;

-- Set explicitly, because Supabase projects differ in what they grant by default.
revoke all on public.plans from anon, authenticated;
grant select, insert, update on public.plans to authenticated;

-- Daily progress check-ins (weight + completed workouts)

create table if not exists public.checkins (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  weight numeric,
  workouts_done jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index if not exists checkins_user_id_idx on public.checkins (user_id);

alter table public.checkins enable row level security;

drop policy if exists "Users can read own checkins" on public.checkins;
create policy "Users can read own checkins"
  on public.checkins for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own checkins" on public.checkins;
create policy "Users can insert own checkins"
  on public.checkins for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own checkins" on public.checkins;
create policy "Users can update own checkins"
  on public.checkins for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own checkins" on public.checkins;
create policy "Users can delete own checkins"
  on public.checkins for delete
  using (auth.uid() = user_id);

revoke all on public.checkins from anon, authenticated;
grant select, insert, update, delete on public.checkins to authenticated;
