-- Adds `updated_at` to plans and check-ins, so that when two devices changed the same
-- thing offline the later change is kept.
--
-- Safe to run on a live database: no row is removed, and app versions that do not know
-- the column keep working. The app detects the column by itself; no deploy is needed.
-- Run it once in the Supabase SQL editor, after taking a backup. Running it again is harmless.
--
-- Undo:
--   drop trigger if exists plans_updated_at on public.plans;
--   drop trigger if exists checkins_updated_at on public.checkins;
--   drop function if exists public.keep_latest_change();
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
begin
  -- A device whose clock runs ahead must not block everyone else's later changes.
  if new.updated_at is null or new.updated_at > now() then
    new.updated_at := now();
  end if;

  if tg_op = 'UPDATE' then
    if new.updated_at is not distinct from old.updated_at then
      -- The client sent no time: the change is happening now.
      new.updated_at := now();
    elsif new.updated_at < old.updated_at then
      -- An older offline change arriving late: keep what is stored.
      return null;
    end if;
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

commit;

-- PostgREST caches the table layout; without this the new column stays unknown for a while.
notify pgrst, 'reload schema';
