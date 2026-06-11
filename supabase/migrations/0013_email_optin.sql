-- Add email marketing opt-in flag (default true = opted in, respects existing consent)
-- Separate from consent_privacy (required for account) vs email_marketing (optional)
alter table public.profiles
  add column email_marketing boolean not null default true;

-- Index for broadcast query
create index idx_profiles_marketing on public.profiles (email_marketing, is_blocked, consent_privacy);
