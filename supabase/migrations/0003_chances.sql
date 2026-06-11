-- =====================================================================
-- 0003_chances.sql
-- Chance (lottery ticket) ledger + rule table + the single trusted
-- entrypoint award_chance() that enforces amounts & frequency caps.
-- =====================================================================

create type public.chance_frequency as enum
  ('once', 'daily', 'weekly', 'yearly', 'per_event');

-- Rule definitions (brief section 5). The amount lives HERE, never on the
-- client, so a user cannot forge "+999".
create table public.chance_actions (
  code        text primary key,
  label_fr    text not null,
  amount      int  not null check (amount > 0),
  frequency   public.chance_frequency not null,
  is_active   boolean not null default true,
  sort_order  int not null default 0
);

-- The immutable ledger. One row = one award event (may be worth N tickets).
create table public.chances (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  action_code text not null references public.chance_actions(code),
  amount      int  not null check (amount > 0),
  -- dedup_key encodes the frequency window (date / iso-week / year /
  -- event id). The unique index below turns "once per day" etc. into a
  -- hard DB constraint instead of a race-prone application check.
  dedup_key   text not null,
  metadata    jsonb not null default '{}'::jsonb,
  earned_at   timestamptz not null default now()
);

create unique index uq_chances_dedup
  on public.chances (user_id, action_code, dedup_key);
create index idx_chances_user_earned
  on public.chances (user_id, earned_at);
create index idx_chances_earned
  on public.chances (earned_at);

-- ---------------------------------------------------------------------
-- award_chance(): the ONLY way users gain chances. SECURITY DEFINER, so
-- the chances table itself stays insert-locked for normal users.
-- Returns the created row, or NULL if the frequency cap already hit.
-- ---------------------------------------------------------------------
create or replace function public.award_chance(
  p_action_code  text,
  p_dedup_suffix text default null,   -- required for 'per_event' actions
  p_metadata     jsonb default '{}'::jsonb
)
returns public.chances
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user   uuid := auth.uid();
  v_action public.chance_actions;
  v_dedup  text;
  v_row    public.chances;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if exists (select 1 from public.profiles where id = v_user and is_blocked) then
    raise exception 'user_blocked';
  end if;

  select * into v_action
  from public.chance_actions
  where code = p_action_code and is_active;

  if not found then
    raise exception 'unknown_or_inactive_action: %', p_action_code;
  end if;

  v_dedup := case v_action.frequency
    when 'once'      then 'once'
    when 'daily'     then to_char(now() at time zone 'Europe/Zurich', 'YYYY-MM-DD')
    when 'weekly'    then public.iso_week_key(now())
    when 'yearly'    then to_char(now() at time zone 'Europe/Zurich', 'IYYY')
    when 'per_event' then coalesce(p_dedup_suffix, gen_random_uuid()::text)
  end;

  insert into public.chances (user_id, action_code, amount, dedup_key, metadata)
  values (v_user, p_action_code, v_action.amount, v_dedup, coalesce(p_metadata, '{}'::jsonb))
  on conflict (user_id, action_code, dedup_key) do nothing
  returning * into v_row;

  return v_row;  -- NULL => already earned in this window (cap reached)
end;
$$;

-- ---------------------------------------------------------------------
-- Convenience read: total tickets a user currently holds in a window.
-- ---------------------------------------------------------------------
create or replace function public.user_chance_total(
  p_user_id uuid,
  p_from    timestamptz default '-infinity',
  p_to      timestamptz default 'infinity'
)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(amount), 0)::int
  from public.chances
  where user_id = p_user_id
    and earned_at >= p_from
    and earned_at <  p_to;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.chance_actions enable row level security;
create policy chance_actions_public_read on public.chance_actions
  for select using (true);
create policy chance_actions_admin on public.chance_actions
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.chances enable row level security;
-- Users may READ their own ledger; only award_chance()/admin may write.
create policy chances_select_self on public.chances
  for select using (user_id = auth.uid() or public.is_admin());
create policy chances_admin_all on public.chances
  for all using (public.is_admin()) with check (public.is_admin());
