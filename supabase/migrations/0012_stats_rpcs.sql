-- =====================================================================
-- 0012_stats_rpcs.sql
-- Admin statistics RPCs — replaces client-side JS aggregation.
-- =====================================================================

-- Top 5 users by total chances earned (all time)
create or replace function public.admin_top_users(p_limit int default 5)
returns table (user_id uuid, display_name text, email text, total_chances bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    p.display_name,
    p.email,
    coalesce(sum(c.amount), 0)::bigint as total_chances
  from public.profiles p
  left join public.chances c on c.user_id = p.id
  group by p.id, p.display_name, p.email
  order by total_chances desc
  limit p_limit;
$$;

-- Game play aggregates for a given period
create or replace function public.admin_game_stats(p_from timestamptz, p_limit int default 5)
returns table (
  game_id int,
  game_name text,
  plays bigint,
  completions bigint,
  avg_score numeric
)
language sql
stable
security definer
set search_path = public
as $$
  select
    gp.game_id,
    g.name_fr as game_name,
    count(*)::bigint as plays,
    count(*) filter (where gp.completed)::bigint as completions,
    round(avg(gp.score), 0) as avg_score
  from public.game_plays gp
  join public.games g on g.id = gp.game_id
  where gp.played_at >= p_from
  group by gp.game_id, g.name_fr
  order by plays desc
  limit p_limit;
$$;

-- UTM source breakdown for a given period
create or replace function public.admin_utm_stats(p_from timestamptz, p_limit int default 10)
returns table (utm_source text, visit_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    utm_source,
    count(*)::bigint as visit_count
  from public.visits
  where utm_source is not null
    and created_at >= p_from
  group by utm_source
  order by visit_count desc
  limit p_limit;
$$;

-- Draw status breakdown
create or replace function public.admin_draw_stats()
returns table (status text, cnt bigint)
language sql
stable
security definer
set search_path = public
as $$
  select status::text, count(*)::bigint as cnt
  from public.draws
  group by status
  order by cnt desc;
$$;
