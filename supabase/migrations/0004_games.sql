-- =====================================================================
-- 0004_games.sql
-- 24-game pool, weekly rotation schedule, plays/leaderboard.
-- =====================================================================

create type public.game_difficulty as enum ('easy', 'medium', 'hard');

create table public.games (
  id                 int primary key,            -- 1..24, matches the brief
  slug               text unique not null,
  name_fr            text not null,
  description_fr     text not null,
  difficulty_note_fr text not null,
  difficulty         public.game_difficulty not null default 'medium',
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

-- One row per week → which game is live. Auto-filled by the rotation job,
-- overridable by the patron, and supersedable by a campaign game.
create table public.game_schedule (
  id                 uuid primary key default gen_random_uuid(),
  week_start         date not null unique,       -- Monday (Zurich)
  game_id            int not null references public.games(id),
  is_manual_override boolean not null default false,
  campaign_id        uuid,                        -- FK added in 0006
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create trigger trg_schedule_updated_at
  before update on public.game_schedule
  for each row execute function public.set_updated_at();

create table public.game_plays (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  game_id          int  not null references public.games(id),
  week_start       date not null,
  score            int  not null default 0 check (score >= 0),
  duration_seconds int,
  completed        boolean not null default false,
  played_at        timestamptz not null default now()
);

create index idx_game_plays_leaderboard
  on public.game_plays (game_id, week_start, score desc, played_at asc);
create index idx_game_plays_user
  on public.game_plays (user_id, played_at);

-- ---------------------------------------------------------------------
-- Privacy-preserving leaderboard: exposes display_name + score only,
-- never e-mails or the underlying user_id.
-- ---------------------------------------------------------------------
create or replace function public.get_leaderboard(
  p_game_id    int,
  p_week_start date,
  p_limit      int default 10
)
returns table (rank bigint, display_name text, score int, played_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select
    row_number() over (order by gp.score desc, gp.played_at asc) as rank,
    coalesce(pr.display_name, 'Joueur') as display_name,
    gp.score,
    gp.played_at
  from public.game_plays gp
  join public.profiles pr on pr.id = gp.user_id
  where gp.game_id = p_game_id
    and gp.week_start = p_week_start
  order by gp.score desc, gp.played_at asc
  limit p_limit;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.games enable row level security;
create policy games_public_read on public.games for select using (true);
create policy games_admin on public.games
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.game_schedule enable row level security;
create policy schedule_public_read on public.game_schedule for select using (true);
create policy schedule_admin on public.game_schedule
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.game_plays enable row level security;
create policy plays_select_self on public.game_plays
  for select using (user_id = auth.uid() or public.is_admin());
create policy plays_insert_self on public.game_plays
  for insert with check (user_id = auth.uid());
create policy plays_admin on public.game_plays
  for all using (public.is_admin()) with check (public.is_admin());
