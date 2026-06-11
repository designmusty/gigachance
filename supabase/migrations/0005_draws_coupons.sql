-- =====================================================================
-- 0005_draws_coupons.sql
-- Draws (tirages) with patron-approval gate, weighted random winner
-- selection, single-use time-limited coupons.
-- =====================================================================

create type public.draw_type   as enum ('weekly', 'monthly', 'special');
-- open -> drawn -> approved -> announced -> closed
create type public.draw_status as enum ('open', 'drawn', 'approved', 'announced', 'closed');

create table public.draws (
  id              uuid primary key default gen_random_uuid(),
  type            public.draw_type not null,
  title_fr        text not null,
  prize_fr        text not null,
  prize_value_chf numeric(8,2),
  period_start    timestamptz not null,
  period_end      timestamptz not null,
  status          public.draw_status not null default 'open',
  winner_user_id  uuid references public.profiles(id),
  drawn_at        timestamptz,
  approved_by     uuid references public.profiles(id),
  approved_at     timestamptz,
  announced_at    timestamptz,
  delivered       boolean not null default false,
  delivered_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (period_end > period_start)
);

create index idx_draws_status on public.draws (status, period_end desc);

create trigger trg_draws_updated_at
  before update on public.draws
  for each row execute function public.set_updated_at();

create table public.coupons (
  id         uuid primary key default gen_random_uuid(),
  code       text unique not null default upper(encode(extensions.gen_random_bytes(5), 'hex')),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  draw_id    uuid references public.draws(id) on delete set null,
  reward_fr  text not null,
  expires_at timestamptz not null,
  is_used    boolean not null default false,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

create index idx_coupons_user on public.coupons (user_id);
create index idx_coupons_code on public.coupons (code);

-- ---------------------------------------------------------------------
-- perform_draw(): admin-only. Each chance earned within the draw period
-- counts as one weighted ticket; blocked users are excluded. Picks a
-- single winner via cumulative-weight sampling and moves status -> drawn.
-- Winner is NOT announced yet (patron must approve first — brief Mod.1).
-- ---------------------------------------------------------------------
create or replace function public.perform_draw(p_draw_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_draw   public.draws;
  v_winner uuid;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_draw from public.draws where id = p_draw_id for update;
  if not found then raise exception 'draw_not_found'; end if;
  if v_draw.status <> 'open' then raise exception 'draw_not_open'; end if;

  with tickets as (
    select c.user_id, sum(c.amount)::numeric as weight
    from public.chances c
    join public.profiles p on p.id = c.user_id
    where c.earned_at >= v_draw.period_start
      and c.earned_at <  v_draw.period_end
      and not p.is_blocked
    group by c.user_id
  ),
  totals as (
    select sum(weight) as total from tickets
  ),
  ranked as (
    select t.user_id,
           sum(t.weight) over (order by t.user_id
                               rows between unbounded preceding and current row) as cum,
           (select total from totals) as total
    from tickets t
  )
  select user_id into v_winner
  from ranked
  where total > 0
    and cum >= (random() * total)
  order by cum asc
  limit 1;

  if v_winner is null then
    raise exception 'no_participants';
  end if;

  update public.draws
     set winner_user_id = v_winner,
         status         = 'drawn',
         drawn_at       = now()
   where id = p_draw_id;

  return v_winner;
end;
$$;

-- ---------------------------------------------------------------------
-- approve_draw(): patron confirms the drawn winner. Issues the single-use
-- coupon (default validity from app_settings.coupon_default, else 7 days)
-- and moves status -> approved. Announcement is a separate explicit step.
-- ---------------------------------------------------------------------
create or replace function public.approve_draw(
  p_draw_id    uuid,
  p_valid_days int default null
)
returns public.coupons
language plpgsql
security definer
set search_path = public
as $$
declare
  v_draw   public.draws;
  v_days   int;
  v_coupon public.coupons;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select * into v_draw from public.draws where id = p_draw_id for update;
  if not found then raise exception 'draw_not_found'; end if;
  if v_draw.status <> 'drawn' then raise exception 'draw_must_be_drawn_first'; end if;
  if v_draw.winner_user_id is null then raise exception 'no_winner'; end if;

  v_days := coalesce(
    p_valid_days,
    (select (value ->> 'days')::int from public.app_settings where key = 'coupon_default'),
    7
  );

  insert into public.coupons (user_id, draw_id, reward_fr, expires_at)
  values (v_draw.winner_user_id, v_draw.id, v_draw.prize_fr,
          now() + make_interval(days => v_days))
  returning * into v_coupon;

  update public.draws
     set status      = 'approved',
         approved_by = auth.uid(),
         approved_at = now()
   where id = p_draw_id;

  return v_coupon;
end;
$$;

-- ---------------------------------------------------------------------
-- redeem_coupon(): admin scans/enters the code in-restaurant.
-- ---------------------------------------------------------------------
create or replace function public.redeem_coupon(p_code text)
returns public.coupons
language plpgsql
security definer
set search_path = public
as $$
declare v_c public.coupons;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select * into v_c from public.coupons where code = upper(p_code) for update;
  if not found then raise exception 'coupon_not_found'; end if;
  if v_c.is_used then raise exception 'coupon_already_used'; end if;
  if v_c.expires_at < now() then raise exception 'coupon_expired'; end if;

  update public.coupons set is_used = true, used_at = now()
  where id = v_c.id returning * into v_c;
  return v_c;
end;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.draws enable row level security;
-- Public only sees announced/closed draws (the /gagnants & /tirage pages).
create policy draws_public_read on public.draws
  for select using (status in ('announced', 'closed') or public.is_admin());
create policy draws_admin on public.draws
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.coupons enable row level security;
create policy coupons_select_self on public.coupons
  for select using (user_id = auth.uid() or public.is_admin());
create policy coupons_admin on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());
