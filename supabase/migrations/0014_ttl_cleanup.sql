-- =====================================================================
-- 0014_ttl_cleanup.sql
-- Scheduled cleanup functions for high-volume tables.
-- Run via Supabase pg_cron or manually.
-- =====================================================================

-- Cleanup function: delete rows older than p_days days
-- Safe to call repeatedly (idempotent).
create or replace function public.cleanup_old_records(p_days int default 90)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_visits  int;
  v_mail    int;
  v_plays   int;
  cutoff    timestamptz := now() - make_interval(days => p_days);
begin
  -- Visits: keep 90 days for UTM analytics
  delete from public.visits where created_at < cutoff;
  get diagnostics v_visits = row_count;

  -- Mail log: keep 90 days for debugging
  delete from public.mail_log where created_at < cutoff;
  get diagnostics v_mail = row_count;

  -- Game plays: keep 180 days (longer — used for leaderboard history)
  delete from public.game_plays
  where played_at < now() - make_interval(days => greatest(p_days, 180));
  get diagnostics v_plays = row_count;

  return jsonb_build_object(
    'visits_deleted', v_visits,
    'mail_log_deleted', v_mail,
    'game_plays_deleted', v_plays,
    'cutoff', cutoff
  );
end;
$$;

-- Grant execute only to service role (called from cron job)
revoke execute on function public.cleanup_old_records(int) from public;
