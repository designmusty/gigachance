-- =====================================================================
-- 0007_rewards_settings_mail.sql
-- Reward catalogue, key/value app settings, editable mail templates,
-- and the outbound mail log.
-- =====================================================================

create table public.rewards (
  id            uuid primary key default gen_random_uuid(),
  period        text not null,            -- 'weekly' | 'monthly' | 'special' | 'big'
  title_fr      text not null,
  description_fr text,
  value_chf     numeric(8,2),
  image_url     text,
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger trg_rewards_updated_at
  before update on public.rewards
  for each row execute function public.set_updated_at();

-- Key/value config (happy hour window, coupon defaults, maintenance mode).
create table public.app_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger trg_settings_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

-- Patron-editable templates. Body supports {{placeholder}} tokens.
create table public.mail_templates (
  key        text primary key,           -- 'winner_congrats', 'new_game', ...
  subject_fr text not null,
  body_fr    text not null,
  updated_at timestamptz not null default now()
);

create trigger trg_mail_templates_updated_at
  before update on public.mail_templates
  for each row execute function public.set_updated_at();

create table public.mail_log (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.profiles(id) on delete set null,
  to_email     citext not null,
  template_key text,
  subject      text not null,
  status       text not null default 'queued',  -- queued | sent | failed
  provider_id  text,
  error        text,
  created_at   timestamptz not null default now(),
  sent_at      timestamptz
);

create index idx_mail_log_status on public.mail_log (status, created_at);

-- ---------------------------------------------------------------------
-- get_public_settings(): whitelist of settings safe to expose to the
-- public site (happy hour window, maintenance flag). Everything else in
-- app_settings stays admin-only.
-- ---------------------------------------------------------------------
create or replace function public.get_public_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
  from public.app_settings
  where key in ('happy_hour', 'site_open');
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.rewards enable row level security;
create policy rewards_public_read on public.rewards
  for select using (is_active or public.is_admin());
create policy rewards_admin on public.rewards
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.app_settings enable row level security;
create policy settings_admin on public.app_settings
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.mail_templates enable row level security;
create policy mail_templates_admin on public.mail_templates
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.mail_log enable row level security;
create policy mail_log_admin on public.mail_log
  for all using (public.is_admin()) with check (public.is_admin());
