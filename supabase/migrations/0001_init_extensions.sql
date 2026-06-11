-- =====================================================================
-- 0001_init_extensions.sql
-- Extensions, shared trigger functions and helper functions.
-- Run order: FIRST. Everything else depends on these helpers.
-- =====================================================================

-- pgcrypto: gen_random_bytes() for referral / coupon codes.
create extension if not exists "pgcrypto";
-- citext: case-insensitive e-mail comparison.
create extension if not exists "citext";

-- ---------------------------------------------------------------------
-- Generic updated_at maintenance trigger.
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- ISO week key, e.g. '2026-W24'. Used to deduplicate weekly chances
-- and to group game leaderboards / draws by week.
-- ---------------------------------------------------------------------
create or replace function public.iso_week_key(ts timestamptz)
returns text
language sql
immutable
as $$
  select to_char(ts at time zone 'Europe/Zurich', 'IYYY-"W"IW');
$$;

-- ---------------------------------------------------------------------
-- Monday (start of week) for a given timestamp, in Zurich local time.
-- Game rotation + draw periods are anchored on Monday.
-- ---------------------------------------------------------------------
create or replace function public.week_start(ts timestamptz)
returns date
language sql
immutable
as $$
  select (date_trunc('week', ts at time zone 'Europe/Zurich'))::date;
$$;
