-- =====================================================================
-- 0006_campaigns_calendar.sql
-- Campaigns + the Swiss / Canton de Vaud special-day calendar.
-- Special days are REMINDERS only; nothing auto-starts (brief Mod.2 note).
-- =====================================================================

create type public.campaign_audience as enum ('all', 'registered');
create type public.campaign_status   as enum ('draft', 'scheduled', 'active', 'ended');

create table public.special_days (
  id                uuid primary key default gen_random_uuid(),
  label_fr          text not null,           -- e.g. 'Fête Nationale Suisse'
  occasion_fr       text not null,           -- short occasion label
  suggestion_fr     text not null,           -- campaign suggestion text
  month             int check (month between 1 and 12),
  day               int check (day between 1 and 31),
  is_movable        boolean not null default false,  -- Pâques, Ascension...
  movable_note      text,
  reminder_lead_days int not null default 2,
  is_active         boolean not null default true,
  sort_order        int not null default 0
);

create table public.campaigns (
  id             uuid primary key default gen_random_uuid(),
  name_fr        text not null,
  description_fr text,
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  game_id        int references public.games(id),
  reward_fr      text,
  audience       public.campaign_audience not null default 'all',
  status         public.campaign_status not null default 'draft',
  special_day_id uuid references public.special_days(id) on delete set null,
  created_by     uuid references public.profiles(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index idx_campaigns_status on public.campaigns (status, starts_at);

create trigger trg_campaigns_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

-- Deferred FK from 0004: a campaign game can supersede the rotation.
alter table public.game_schedule
  add constraint fk_schedule_campaign
  foreign key (campaign_id) references public.campaigns(id) on delete set null;

-- ---------------------------------------------------------------------
-- Upcoming reminders for the admin dashboard: special days whose date
-- falls within the next N days (handles fixed-date occasions only;
-- movable feasts are surfaced via movable_note for manual scheduling).
-- ---------------------------------------------------------------------
create or replace function public.upcoming_special_days(p_within_days int default 14)
returns table (id uuid, label_fr text, suggestion_fr text, next_date date, days_until int)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select sd.id, sd.label_fr, sd.suggestion_fr,
           make_date(extract(year from now())::int, sd.month, sd.day) as this_year,
           make_date(extract(year from now())::int + 1, sd.month, sd.day) as next_year
    from public.special_days sd
    where sd.is_active and not sd.is_movable and sd.month is not null and sd.day is not null
  )
  select id, label_fr, suggestion_fr,
         case when this_year >= current_date then this_year else next_year end as next_date,
         (case when this_year >= current_date then this_year else next_year end - current_date) as days_until
  from base
  where (case when this_year >= current_date then this_year else next_year end - current_date) <= p_within_days
  order by next_date;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.special_days enable row level security;
create policy special_days_admin on public.special_days
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.campaigns enable row level security;
create policy campaigns_public_read on public.campaigns
  for select using (status = 'active' or public.is_admin());
create policy campaigns_admin on public.campaigns
  for all using (public.is_admin()) with check (public.is_admin());
