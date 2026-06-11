-- =====================================================================
-- 0010_cron_helpers.sql
-- Helpers for the two Vercel cron jobs:
--   1. reminder_sent flag on coupons  (daily coupon-reminder cron)
--   2. next_game_for_week()           (weekly game-rotation cron)
-- =====================================================================

-- Daily coupon-reminder cron needs to know which coupons have already
-- had their 3-day reminder sent so it doesn't double-send.
alter table public.coupons
  add column reminder_sent boolean not null default false;

-- Round-robin game selector used by the Monday rotation cron.
-- Picks the active game with the fewest non-override schedule entries,
-- breaking ties by game ID ascending → guarantees 1→2→…→24→1→… cycle.
create or replace function public.next_game_for_week(p_week_start date)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select g.id
  from public.games g
  where g.is_active
  order by (
    select count(*)
    from public.game_schedule gs
    where gs.game_id = g.id
      and not gs.is_manual_override
  ) asc,
  g.id asc
  limit 1;
$$;
