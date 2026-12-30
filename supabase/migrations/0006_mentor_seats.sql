-- SkillBridge · mentor seats and per-mentor payout details
--
-- Round 23. Two changes:
--
-- 1. A mentor seat. Each mentor in the roster has one seat row in
--    public.mentor_profiles. An administrator gives the seat to a real account
--    (the mentor's own SkillBridge login). That account can then
--      · fill in the bank details learners pay into (bank, account name, number), and
--      · see every request whose money belongs to that seat, and confirm it.
--    Nobody else can claim a seat, so a stranger cannot redirect a learner's
--    payment to their own account.
--
-- 2. Money follows the deal. A request is visible to
--      · the learner who made it,
--      · the mentor who holds that seat,
--      · a platform administrator (oversight).
--    A generic "tutor" role no longer sees the payment queue — only the person
--    whose deal it is can see the money coming in.
--
-- Bank details are readable only by the mentor who owns the seat, an
-- administrator, and a learner who actually has a live request with that
-- mentor. There is no way for a signed-in stranger to list account numbers.
--
-- Idempotent: safe to run more than once.

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------

create table if not exists public.mentor_profiles (
  mentor_id text primary key,
  user_id uuid unique references auth.users (id) on delete set null,
  bank_name text not null default '',
  account_name text not null default '',
  account_number text not null default '',
  payment_note text not null default '',
  updated_at timestamptz not null default now(),
  constraint mentor_profiles_account_number_check
    check (account_number = '' or account_number ~ '^[0-9]{6,20}$'),
  constraint mentor_profiles_field_lengths_check
    check (length(bank_name) <= 80 and length(account_name) <= 120 and length(payment_note) <= 200)
);

-- One empty seat per mentor in the roster. Re-running the file never touches a
-- seat somebody already claimed or filled in.
insert into public.mentor_profiles (mentor_id)
values ('chidi'), ('hannah'), ('nadia'), ('lucas'), ('amaka'), ('wanjiru')
on conflict (mentor_id) do nothing;

drop trigger if exists mentor_profiles_touch on public.mentor_profiles;
create trigger mentor_profiles_touch
  before update on public.mentor_profiles
  for each row execute function public.touch_updated_at();

alter table public.mentor_profiles enable row level security;

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so RLS policies can ask these questions
-- without opening the underlying tables to the caller)
-- ---------------------------------------------------------------------------

-- Platform administrator = a profile carrying the 'admin' role.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and 'admin' = any (p.roles)
  );
$$;

-- Does the caller hold this mentor seat?
create or replace function public.is_mentor_seat(p_mentor_id text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.mentor_profiles m
    where m.mentor_id = p_mentor_id
      and m.user_id = auth.uid()
  );
$$;

-- Does the caller have a live request with this mentor? (lets the learner read
-- the bank details of the one mentor they are actually paying)
create or replace function public.learner_has_request_with(p_mentor_id text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.mentorship_requests r
    where r.learner_id = auth.uid()
      and r.mentor_id = p_mentor_id
      and r.status <> 'cancelled'
  );
$$;

-- Which seat, if any, does the signed-in account hold?
create or replace function public.my_mentor_seat()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select m.mentor_id
  from public.mentor_profiles m
  where m.user_id = auth.uid()
  limit 1;
$$;

revoke all on function public.is_platform_admin() from public, anon;
revoke all on function public.is_mentor_seat(text) from public, anon;
revoke all on function public.learner_has_request_with(text) from public, anon;
revoke all on function public.my_mentor_seat() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.is_mentor_seat(text) to authenticated;
grant execute on function public.learner_has_request_with(text) to authenticated;
grant execute on function public.my_mentor_seat() to authenticated;

-- ---------------------------------------------------------------------------
-- Mentor desk access = administrator only.
-- Mentors no longer need a role: holding a seat is what grants access to a
-- deal (see is_mentor_seat policies below). A plain tutor account sees nothing.
-- ---------------------------------------------------------------------------

create or replace function public.is_mentorship_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and 'admin' = any (p.roles)
  );
$$;

revoke all on function public.is_mentorship_staff() from public, anon;
grant execute on function public.is_mentorship_staff() to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security on mentor_profiles
-- ---------------------------------------------------------------------------

drop policy if exists mentor_profiles_select on public.mentor_profiles;
create policy mentor_profiles_select on public.mentor_profiles
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_platform_admin()
    or public.learner_has_request_with(mentor_id)
  );

-- A seated mentor edits the payout fields of their own seat and nothing else.
drop policy if exists mentor_profiles_update_own on public.mentor_profiles;
create policy mentor_profiles_update_own on public.mentor_profiles
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Nobody inserts or deletes seats from the browser: seats are created above
-- and handed out by assign_mentor_seat() / release_mentor_seat().

revoke all on table public.mentor_profiles from public, anon, authenticated;
grant select (mentor_id, bank_name, account_name, account_number, payment_note, updated_at)
  on public.mentor_profiles to authenticated;
grant update (bank_name, account_name, account_number, payment_note)
  on public.mentor_profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Admin actions on seats
-- ---------------------------------------------------------------------------

create or replace function public.assign_mentor_seat(p_mentor_id text, p_email text)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  target_id uuid;
  other_seat text;
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception 'Only a SkillBridge administrator can give a mentor seat' using errcode = '42501';
  end if;
  if not exists (select 1 from public.mentor_profiles where mentor_id = p_mentor_id) then
    raise exception 'There is no mentor seat called %', p_mentor_id using errcode = '22023';
  end if;
  if p_email is null or length(trim(p_email)) = 0 then
    raise exception 'Enter the email the mentor signed up with' using errcode = '22023';
  end if;

  select u.id into target_id
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;

  if target_id is null then
    raise exception 'No SkillBridge account uses %', trim(p_email) using errcode = '22023';
  end if;

  select m.mentor_id into other_seat
  from public.mentor_profiles m
  where m.user_id = target_id
    and m.mentor_id <> p_mentor_id
  limit 1;

  if other_seat is not null then
    raise exception 'That account already holds the % seat — release it first', other_seat
      using errcode = '23505';
  end if;

  update public.mentor_profiles set user_id = target_id where mentor_id = p_mentor_id;
end;
$$;

create or replace function public.release_mentor_seat(p_mentor_id text)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception 'Only a SkillBridge administrator can release a mentor seat' using errcode = '42501';
  end if;
  update public.mentor_profiles set user_id = null where mentor_id = p_mentor_id;
end;
$$;

-- Every seat, and (for an administrator only) who holds it.
create or replace function public.mentor_seat_directory()
returns table (mentor_id text, claimed boolean, claimed_email text, payout_ready boolean)
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception 'Only a SkillBridge administrator can read the seat list' using errcode = '42501';
  end if;

  return query
    select m.mentor_id,
           m.user_id is not null as claimed,
           (select u.email::text from auth.users u where u.id = m.user_id) as claimed_email,
           (m.bank_name <> '' and m.account_number <> '') as payout_ready
    from public.mentor_profiles m
    order by m.mentor_id;
end;
$$;

revoke all on function public.assign_mentor_seat(text, text) from public, anon;
revoke all on function public.release_mentor_seat(text) from public, anon;
revoke all on function public.mentor_seat_directory() from public, anon;
grant execute on function public.assign_mentor_seat(text, text) to authenticated;
grant execute on function public.release_mentor_seat(text) to authenticated;
grant execute on function public.mentor_seat_directory() to authenticated;

-- ---------------------------------------------------------------------------
-- mentorship_requests: the seat holder gets their own deals
-- ---------------------------------------------------------------------------

drop policy if exists mentorship_select_mentor on public.mentorship_requests;
create policy mentorship_select_mentor on public.mentorship_requests
  for select to authenticated
  using (public.is_mentor_seat(mentor_id));

drop policy if exists mentorship_update_mentor on public.mentorship_requests;
create policy mentorship_update_mentor on public.mentorship_requests
  for update to authenticated
  using (public.is_mentor_seat(mentor_id))
  with check (public.is_mentor_seat(mentor_id));

-- The existing mentorship_select_staff / mentorship_update_staff policies call
-- is_mentorship_staff(), which is now administrator-only (see above).

-- A learner can never read or write the payout columns of a request, and a
-- mentor can never widen the amount a learner was quoted: amounts are written
-- once at insert time. Guard the amount explicitly.
create or replace function public.protect_mentorship_amount()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.amount_ng is distinct from old.amount_ng
     or new.package_id is distinct from old.package_id
     or new.package_title is distinct from old.package_title
     or new.learner_id is distinct from old.learner_id then
    if auth.role() <> 'service_role' then
      raise exception 'The package and amount on a mentorship request cannot be changed after it is created'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists mentorship_requests_protect_amount on public.mentorship_requests;
create trigger mentorship_requests_protect_amount
  before update on public.mentorship_requests
  for each row execute function public.protect_mentorship_amount();

-- ---------------------------------------------------------------------------
-- Ops: clear a seat's payout details and free it. Without this a retired QA
-- account leaves its bank details on the row forever, because only the seat
-- holder may edit those columns.
-- ---------------------------------------------------------------------------
create or replace function public.admin_reset_mentor_seat(p_mentor_id text)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception 'Only a SkillBridge administrator can reset a mentor seat' using errcode = '42501';
  end if;
  update public.mentor_profiles
     set user_id = null,
         bank_name = '', account_name = '', account_number = '', payment_note = '',
         payout_verified_at = null,
         payout_review_required = false,
         suspended = false
   where mentor_id = p_mentor_id;
  if not found then
    raise exception 'There is no mentor seat called %', p_mentor_id using errcode = '22023';
  end if;
end;
$$;

revoke all on function public.admin_reset_mentor_seat(text) from public, anon;
grant execute on function public.admin_reset_mentor_seat(text) to authenticated;
