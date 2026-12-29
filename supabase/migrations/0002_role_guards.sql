-- SkillBridge · role guards
-- Roles are granted, never self-assigned. The administrator workspace is
-- unlocked with an access code whose SHA-256 hash lives in app_settings, so the
-- plain code is never stored in the database.

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;
-- no policies: only SECURITY DEFINER functions and the service role can read it

drop trigger if exists app_settings_touch_updated_at on public.app_settings;
create trigger app_settings_touch_updated_at
  before update on public.app_settings
  for each row execute function public.touch_updated_at();

insert into public.app_settings (key, value)
values ('admin_access_code_sha256', encode(digest('SKILLBRIDGE-TEAM', 'sha256'), 'hex'))
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- claim_role: the only path that can change roles
-- ---------------------------------------------------------------------------
create or replace function public.claim_role(requested_role text, access_code text default null)
returns public.profiles
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  uid uuid := auth.uid();
  stored_hash text;
  current_profile public.profiles;
  next_roles text[];
  updated_profile public.profiles;
begin
  if uid is null then
    raise exception 'Sign in before changing roles' using errcode = '42501';
  end if;

  if requested_role not in ('learner', 'tutor', 'admin') then
    raise exception 'Unknown role: %', requested_role using errcode = '22023';
  end if;

  select * into current_profile from public.profiles where id = uid;
  if current_profile.id is null then
    raise exception 'No profile found for this account' using errcode = '42501';
  end if;

  -- already held: this is a workspace switch
  if requested_role = any (current_profile.roles) then
    perform set_config('skillbridge.role_change', 'on', true);
    update public.profiles set active_role = requested_role where id = uid returning * into updated_profile;
    perform set_config('skillbridge.role_change', 'off', true);
    return updated_profile;
  end if;

  if requested_role = 'admin' then
    select value into stored_hash from public.app_settings where key = 'admin_access_code_sha256';
    if stored_hash is null
       or access_code is null
       or length(trim(access_code)) = 0
       or encode(digest(trim(access_code), 'sha256'), 'hex') <> stored_hash then
      raise exception 'That administrator access code is not valid' using errcode = '42501';
    end if;
  end if;

  select array_agg(distinct r) into next_roles from unnest(current_profile.roles || requested_role) as r;

  perform set_config('skillbridge.role_change', 'on', true);
  update public.profiles
     set roles = next_roles,
         active_role = requested_role
   where id = uid
   returning * into updated_profile;
  perform set_config('skillbridge.role_change', 'off', true);

  return updated_profile;
end;
$$;

revoke all on function public.claim_role(text, text) from public, anon;
grant execute on function public.claim_role(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- protect_profile_roles: direct edits to roles are rejected
-- ---------------------------------------------------------------------------
create or replace function public.protect_profile_roles()
returns trigger
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
begin
  if new.roles is distinct from old.roles then
    if auth.role() <> 'service_role'
       and coalesce(current_setting('skillbridge.role_change', true), 'off') <> 'on' then
      raise exception 'Roles can only be changed with claim_role()' using errcode = '42501';
    end if;
  end if;

  if new.active_role is distinct from old.active_role then
    if not (new.active_role = any (new.roles)) then
      raise exception 'active_role must be one of your roles' using errcode = '42501';
    end if;
    if new.roles is not distinct from old.roles and not (new.active_role = any (old.roles)) then
      raise exception 'You do not hold that role' using errcode = '42501';
    end if;
  end if;

  if new.onboarding_completed is distinct from old.onboarding_completed
     and new.onboarding_completed is false
     and coalesce(current_setting('skillbridge.role_change', true), 'off') <> 'on'
     and auth.role() <> 'service_role' then
    raise exception 'Onboarding cannot be reset from the client' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_roles on public.profiles;
create trigger profiles_protect_roles
  before update on public.profiles
  for each row execute function public.protect_profile_roles();
