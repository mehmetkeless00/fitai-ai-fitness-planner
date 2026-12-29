-- Adds `updated_at` to plans and check-ins, so that when two devices changed the same
-- thing offline the later change is kept. Also makes the database itself refuse to bring a
-- deleted plan back, whatever app version is asking.
--
-- Run it before turning on sign-in: devices that synced without the column can otherwise
-- keep showing their own older version until the row changes again.
--
-- Safe to run on a live database: no row is removed, and app versions that do not know
-- the column keep working. The app detects the column by itself; no deploy is needed.
-- Run it once in the Supabase SQL editor, after taking a backup. Running it again is harmless.
--
-- Undo:
--   drop trigger if exists plans_updated_at on public.plans;
--   drop trigger if exists checkins_updated_at on public.checkins;
--   drop trigger if exists plans_keep_deleted on public.plans;
--   drop function if exists public.keep_latest_change();
--   drop function if exists public.keep_plan_deleted();
--   alter table public.plans drop column if exists updated_at;
--   alter table public.checkins drop column if exists updated_at;

begin;

alter table public.plans add column if not exists updated_at timestamptz;
alter table public.checkins add column if not exists updated_at timestamptz;

create or replace function public.keep_latest_change()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  latest timestamptz := now();
begin
  if tg_op = 'UPDATE' then
    -- Later than the stored version even if the server clock was set back since;
    -- otherwise a change made now would be taken for an old one.
    latest := greatest(latest, old.updated_at + interval '1 millisecond');

    if new.updated_at is not distinct from old.updated_at then
      -- The client sent no time: the change is happening now.
      new.updated_at := latest;
    elsif new.updated_at < old.updated_at then
      -- An older offline change arriving late: keep what is stored.
      return null;
    end if;
  end if;

  -- A device whose clock runs ahead must not block everyone else's later changes.
  if new.updated_at is null or new.updated_at > latest then
    new.updated_at := latest;
  end if;

  return new;
end;
$$;

-- Before the triggers exist, so the backfill keeps the original dates.
update public.plans set updated_at = least(created_at, now()) where updated_at is null;
update public.checkins set updated_at = least(created_at, now()) where updated_at is null;

alter table public.plans alter column updated_at set default now(), alter column updated_at set not null;
alter table public.checkins alter column updated_at set default now(), alter column updated_at set not null;

drop trigger if exists plans_updated_at on public.plans;
create trigger plans_updated_at
  before insert or update on public.plans
  for each row execute function public.keep_latest_change();

drop trigger if exists checkins_updated_at on public.checkins;
create trigger checkins_updated_at
  before insert or update on public.checkins
  for each row execute function public.keep_latest_change();

create or replace function public.keep_plan_deleted()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.data ? 'deleted' and not new.data ? 'deleted' then
    return null;
  end if;
  return new;
end;
$$;

drop trigger if exists plans_keep_deleted on public.plans;
create trigger plans_keep_deleted
  before update on public.plans
  for each row execute function public.keep_plan_deleted();

-- Same as in schema.sql, for databases created before these lines were added there.
drop policy if exists "Users can delete own plans" on public.plans;
revoke all on public.plans, public.checkins from anon, authenticated;
grant select, insert, update on public.plans to authenticated;
grant select, insert, update, delete on public.checkins to authenticated;

commit;

-- PostgREST caches the table layout; without this the new column stays unknown for a while.
notify pgrst, 'reload schema';
