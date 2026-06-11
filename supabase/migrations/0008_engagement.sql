-- =====================================================================
-- 0008_engagement.sql
-- Referrals, UTM visit tracking, surveys, reviews + claim_referral().
-- =====================================================================

create table public.referrals (
  id          uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (referred_id)   -- a user can only ever be referred once
);

create index idx_referrals_referrer on public.referrals (referrer_id);

-- UTM analytics (brief Mod.3 marketing stats). Anonymous visits allowed.
create table public.visits (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.profiles(id) on delete set null,
  session_id   text,
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  path         text,
  created_at   timestamptz not null default now()
);

create index idx_visits_utm on public.visits (utm_source, created_at);
create index idx_visits_created on public.visits (created_at);

create table public.surveys (
  id         uuid primary key default gen_random_uuid(),
  title_fr   text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.survey_responses (
  id         uuid primary key default gen_random_uuid(),
  survey_id  uuid not null references public.surveys(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  answers    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (survey_id, user_id)
);

create table public.reviews (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  rating     int check (rating between 1 and 5),
  comment_fr text,
  created_at timestamptz not null default now(),
  unique (user_id)   -- '+2 une seule fois'
);

-- ---------------------------------------------------------------------
-- claim_referral(): the freshly-signed-up user calls this with their
-- inviter's code. Records the link and credits the REFERRER (not the
-- caller) one 'referral' chance, deduped by the referred user id.
-- ---------------------------------------------------------------------
create or replace function public.claim_referral(p_referral_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user     uuid := auth.uid();
  v_referrer uuid;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;

  select id into v_referrer
  from public.profiles where referral_code = p_referral_code;

  if v_referrer is null then raise exception 'invalid_referral_code'; end if;
  if v_referrer = v_user then raise exception 'cannot_refer_yourself'; end if;

  if exists (select 1 from public.profiles where id = v_user and referred_by is not null) then
    raise exception 'already_referred';
  end if;

  update public.profiles set referred_by = v_referrer
  where id = v_user and referred_by is null;

  insert into public.referrals (referrer_id, referred_id)
  values (v_referrer, v_user)
  on conflict (referred_id) do nothing;

  -- Credit the referrer (per_event, deduped by the referred user's id).
  insert into public.chances (user_id, action_code, amount, dedup_key, metadata)
  select v_referrer, 'referral', ca.amount, v_user::text,
         jsonb_build_object('referred', v_user)
  from public.chance_actions ca
  where ca.code = 'referral' and ca.is_active
  on conflict (user_id, action_code, dedup_key) do nothing;
end;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.referrals enable row level security;
create policy referrals_select on public.referrals
  for select using (referrer_id = auth.uid() or referred_id = auth.uid() or public.is_admin());
create policy referrals_admin on public.referrals
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.visits enable row level security;
-- Anonymous + authed clients may log a visit; only admin may read.
create policy visits_insert_any on public.visits for insert with check (true);
create policy visits_admin_read on public.visits for select using (public.is_admin());

alter table public.surveys enable row level security;
create policy surveys_public_read on public.surveys
  for select using (is_active or public.is_admin());
create policy surveys_admin on public.surveys
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.survey_responses enable row level security;
create policy survey_resp_select on public.survey_responses
  for select using (user_id = auth.uid() or public.is_admin());
create policy survey_resp_insert on public.survey_responses
  for insert with check (user_id = auth.uid());
create policy survey_resp_admin on public.survey_responses
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.reviews enable row level security;
create policy reviews_public_read on public.reviews for select using (true);
create policy reviews_insert_self on public.reviews
  for insert with check (user_id = auth.uid());
create policy reviews_admin on public.reviews
  for all using (public.is_admin()) with check (public.is_admin());
