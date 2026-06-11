-- Fix: next_game_for_week reads game_schedule (mutable), must be volatile not stable.
create or replace function public.next_game_for_week(p_week_start date)
returns int
language sql
volatile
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
