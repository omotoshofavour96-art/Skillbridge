-- SkillBridge · core schema
-- Identity lives in auth.users (Supabase Auth). Everything the interface needs
-- about a person lives in public.profiles; their workspace snapshot lives in
-- public.learner_state. Both are readable and writable only by their owner.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- profiles: one row per account
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  headline text not null default '',
  avatar_url text not null default '',
  roles text[] not null default array['learner']::text[],
  active_role text not null default 'learner',
  preferences jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  accepted_terms_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_roles_not_empty check (array_length(roles, 1) >= 1),
  constraint profiles_roles_check check (roles <@ array['learner', 'tutor', 'admin']::text[]),
  constraint profiles_active_role_check check (active_role in ('learner', 'tutor', 'admin'))
);

-- ---------------------------------------------------------------------------
-- learner_state: the full workspace snapshot, one row per account
-- ---------------------------------------------------------------------------
create table if not exists public.learner_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

create index if not exists learner_state_updated_at_idx on public.learner_state (updated_at desc);

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists learner_state_touch_updated_at on public.learner_state;
create trigger learner_state_touch_updated_at
  before update on public.learner_state
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- signup: create the profile and the empty workspace next to the auth user
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_roles text[];
begin
  if jsonb_typeof(new.raw_user_meta_data -> 'roles') = 'array' then
    select coalesce(array_agg(value), array['learner']::text[])
      into requested_roles
      from jsonb_array_elements_text(new.raw_user_meta_data -> 'roles') as value;
  else
    requested_roles := array['learner']::text[];
  end if;

  -- nobody can bootstrap an administrator account by editing signup metadata
  requested_roles := array(select distinct r from unnest(requested_roles) as r where r in ('learner', 'tutor'));
  if array_length(requested_roles, 1) is null then
    requested_roles := array['learner']::text[];
  end if;

  insert into public.profiles (id, full_name, headline, avatar_url, roles, active_role, onboarding_completed, accepted_terms_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'learner'), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'headline', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', ''),
    requested_roles,
    case when new.raw_user_meta_data ->> 'active_role' = 'tutor' and 'tutor' = any(requested_roles) then 'tutor' else 'learner' end,
    false,
    now()
  )
  on conflict (id) do nothing;

  insert into public.learner_state (user_id, state)
  values (new.id, '{}'::jsonb)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- row-level security: your row, nobody else's
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.learner_state enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists learner_state_select_own on public.learner_state;
create policy learner_state_select_own on public.learner_state
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists learner_state_insert_own on public.learner_state;
create policy learner_state_insert_own on public.learner_state
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists learner_state_update_own on public.learner_state;
create policy learner_state_update_own on public.learner_state
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.learner_state to authenticated;
