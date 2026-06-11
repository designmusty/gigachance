-- =====================================================================
-- 0002_profiles.sql
-- User profiles (1:1 with auth.users), admin helper, signup trigger,
-- privilege-escalation guard, RLS.
-- =====================================================================

create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           citext unique not null,
  display_name    text,
  instagram_handle text,
  birthday        date,
  referral_code   text unique not null default encode(extensions.gen_random_bytes(6), 'hex'),
  referred_by     uuid references public.profiles(id),
  is_admin        boolean not null default false,
  is_blocked      boolean not null default false,
  -- FADP (Swiss data protection) explicit consent capture.
  consent_privacy boolean not null default false,
  consent_at      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_profiles_referred_by on public.profiles (referred_by);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- is_admin(): used by every RLS policy. SECURITY DEFINER so it can read
-- profiles regardless of the caller's own row-level access.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
-- On auth signup, create the matching profile row. Consent is read from
-- the signup metadata so the FADP checkbox is recorded at registration.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_consent boolean := coalesce((new.raw_user_meta_data ->> 'consent_privacy')::boolean, false);
begin
  insert into public.profiles (id, email, display_name, consent_privacy, consent_at)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    v_consent,
    case when v_consent then now() else null end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Privilege guard: a normal user updating their own profile must NOT be
-- able to grant themselves admin, unblock themselves, or rotate their
-- referral code. Admins may change anything.
-- ---------------------------------------------------------------------
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.is_admin      := old.is_admin;
    new.is_blocked    := old.is_blocked;
    new.referral_code := old.referral_code;
    -- referred_by may be set ONCE (null -> value, via claim_referral()),
    -- but never changed afterwards.
    if old.referred_by is not null then
      new.referred_by := old.referred_by;
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_protect_profile
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy profiles_select_self_or_admin on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy profiles_update_self on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());
