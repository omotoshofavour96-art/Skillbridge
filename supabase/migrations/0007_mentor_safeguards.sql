-- SkillBridge · safeguards against a mentor taking a learner's money
--
-- Money moves learner → mentor directly, so SkillBridge never holds it and
-- cannot issue a refund. That means the protection has to live here, in what we
-- let happen:
--
--   1. The account name must match the mentor on the roster. A mentor cannot
--      route their payments to a friend's or a stranger's account.
--   2. Changing the payout account afterwards puts the seat "under review":
--      learners cannot see or be asked to pay into an account nobody has
--      checked yet. An administrator clears it.
--   3. Every finished session can be rated, and a "did not happen" answer is
--      recorded against the mentor. Two of those suspend the seat.
--   4. Learners see a mentor's real record (sessions delivered, average score,
--      no-shows) *before* they pay anything.

alter table public.mentor_profiles
  add column if not exists mentor_name text not null default '',
  add column if not exists identity_verified_at timestamptz,
  add column if not exists verified_by uuid,
  add column if not exists payout_review_required boolean not null default false,
  add column if not exists payout_verified_at timestamptz,
  add column if not exists suspended boolean not null default false;

-- The roster lives in the front-end, so keep a copy of the name here purely for
-- verifying the account name the mentor types.
update public.mentor_profiles m
   set mentor_name = v.name
  from (values
    ('chidi', 'Chidi Nwosu'),
    ('hannah', 'Hannah Lindström'),
    ('nadia', 'Nadia Benali'),
    ('lucas', 'Lucas Ferreira'),
    ('amaka', 'Amaka Eze'),
    ('wanjiru', 'Wanjiru Kamau')
  ) as v(id, name)
 where m.mentor_id = v.id
   and m.mentor_name = '';

-- ---------------------------------------------------------------------------
-- Ratings: the learner's own record of whether the session happened
-- ---------------------------------------------------------------------------
create table if not exists public.mentor_ratings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.mentorship_requests (id) on delete cascade,
  mentor_id text not null,
  learner_id uuid not null references auth.users (id) on delete cascade,
  score smallint not null,
  happened boolean not null default true,
  comment text not null default '',
  created_at timestamptz not null default now(),
  constraint mentor_ratings_score_check check (score between 1 and 5),
  constraint mentor_ratings_comment_length check (length(comment) <= 500)
);

alter table public.mentor_ratings enable row level security;

drop policy if exists mentor_ratings_select_own on public.mentor_ratings;
create policy mentor_ratings_select_own on public.mentor_ratings
  for select to authenticated using (learner_id = auth.uid());

drop policy if exists mentor_ratings_select_seat on public.mentor_ratings;
create policy mentor_ratings_select_seat on public.mentor_ratings
  for select to authenticated using (public.is_mentor_seat(mentor_id) or public.is_platform_admin());

revoke all on table public.mentor_ratings from anon, authenticated;
grant select, insert on public.mentor_ratings to authenticated;

-- A learner may only rate a session that really belongs to them and that the
-- mentor has confirmed or completed.
create or replace function public.submit_mentor_rating(
  p_request_id uuid,
  p_score smallint,
  p_happened boolean,
  p_comment text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  req public.mentorship_requests;
begin
  if auth.uid() is null then
    raise exception 'Sign in to rate a session' using errcode = '42501';
  end if;

  select * into req from public.mentorship_requests where id = p_request_id;
  if req.id is null or req.learner_id <> auth.uid() then
    raise exception 'That request does not belong to this account' using errcode = '42501';
  end if;
  if req.status not in ('confirmed', 'completed') then
    raise exception 'You can rate a session once your mentor has confirmed it' using errcode = '22023';
  end if;
  if p_score < 1 or p_score > 5 then
    raise exception 'Choose a score from 1 to 5' using errcode = '22023';
  end if;

  insert into public.mentor_ratings (request_id, mentor_id, learner_id, score, happened, comment)
  values (p_request_id, req.mentor_id, auth.uid(), p_score, coalesce(p_happened, true), coalesce(left(p_comment, 500), ''))
  on conflict (request_id) do update
    set score = excluded.score,
        happened = excluded.happened,
        comment = excluded.comment,
        created_at = now();

  -- Two "did not happen" answers on one seat suspend it until an admin looks.
  if coalesce(p_happened, true) = false then
    update public.mentor_profiles
       set suspended = true
     where mentor_id = req.mentor_id
       and (select count(*) from public.mentor_ratings
             where mentor_id = req.mentor_id and happened = false) >= 2;
  end if;
end;
$$;

revoke all on function public.submit_mentor_rating(uuid, smallint, boolean, text) from public, anon;
grant execute on function public.submit_mentor_rating(uuid, smallint, boolean, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Public record: what a learner sees before paying anybody
-- ---------------------------------------------------------------------------
create or replace function public.mentor_public_record()
returns table (
  mentor_id text,
  sessions_delivered bigint,
  average_score numeric,
  ratings_count bigint,
  no_shows bigint,
  seated boolean,
  payout_ready boolean,
  under_review boolean,
  suspended boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select m.mentor_id,
         (select count(*) from public.mentor_ratings r where r.mentor_id = m.mentor_id and r.happened),
         round(avg(r.score)::numeric, 1),
         count(r.id),
         count(r.id) filter (where not r.happened),
         (m.user_id is not null),
         (m.bank_name <> '' and m.account_number <> '' and not m.payout_review_required and not m.suspended),
         m.payout_review_required,
         m.suspended
  from public.mentor_profiles m
  left join public.mentor_ratings r on r.mentor_id = m.mentor_id
  group by m.mentor_id, m.user_id, m.bank_name, m.account_number,
           m.payout_review_required, m.suspended;
$$;

revoke all on function public.mentor_public_record() from public, anon;
grant execute on function public.mentor_public_record() to authenticated;

-- ---------------------------------------------------------------------------
-- Setting the payout account: name must match, changes go back to review
-- ---------------------------------------------------------------------------
create or replace function public.set_mentor_payout(
  p_mentor_id text,
  p_bank_name text,
  p_account_name text,
  p_account_number text,
  p_payment_note text default ''
)
returns table (ok boolean, needs_review boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  seat public.mentor_profiles;
  normalised_account text;
  roster_tokens text[];
  matched boolean;
begin
  if auth.uid() is null or not public.is_mentor_seat(p_mentor_id) then
    raise exception 'Only the mentor who holds this seat can set its payout details' using errcode = '42501';
  end if;

  select * into seat from public.mentor_profiles where mentor_id = p_mentor_id;
  if seat.mentor_id is null then
    raise exception 'There is no mentor seat called %', p_mentor_id using errcode = '22023';
  end if;
  if seat.suspended then
    raise exception 'This seat is suspended. Contact the workspace owner before changing payout details' using errcode = '42501';
  end if;

  if coalesce(length(trim(p_bank_name)), 0) < 2 then
    raise exception 'Enter the name of your bank' using errcode = '22023';
  end if;
  if coalesce(length(trim(p_account_name)), 0) < 2 then
    raise exception 'Enter the account name exactly as your bank shows it' using errcode = '22023';
  end if;
  if p_account_number !~ '^[0-9]{6,20}$' then
    raise exception 'An account number is 6 to 20 digits with no letters or spaces' using errcode = '22023';
  end if;
  if length(coalesce(p_payment_note, '')) > 200 then
    raise exception 'Keep the payment note under 200 characters' using errcode = '22023';
  end if;

  -- Every word of the roster name must appear in the account name. Banks write
  -- it as "NWOSU CHIDI" or "Chidi Nwosu", so order and case do not matter.
  normalised_account := regexp_replace(lower(p_account_name), '[^a-z0-9]', ' ', 'g');
  select array_agg(t) into roster_tokens
    from unnest(regexp_split_to_array(regexp_replace(lower(seat.mentor_name), '[^a-z0-9]', ' ', 'g'), '\s+')) as t
   where length(t) > 1;

  matched := coalesce(array_length(roster_tokens, 1), 0) > 0
             and not exists (
               select 1 from unnest(roster_tokens) as t
                where position(t in normalised_account) = 0
             );

  if not matched then
    raise exception 'The account name “%” must be your own name (%). Payments learners send must reach the mentor they booked.',
      trim(p_account_name), seat.mentor_name using errcode = '22023';
  end if;

  update public.mentor_profiles
     set bank_name = trim(p_bank_name),
         account_name = trim(p_account_name),
         account_number = p_account_number,
         payment_note = coalesce(trim(p_payment_note), ''),
         -- First time (or after an admin cleared it) is fine; a change to an
         -- account that was already live has to be looked at by a human.
         payout_review_required = (seat.payout_verified_at is not null
                                   and (seat.account_number is distinct from p_account_number
                                        or seat.account_name is distinct from trim(p_account_name))),
         payout_verified_at = case
           when seat.payout_verified_at is null then now()
           else seat.payout_verified_at
         end
   where mentor_id = p_mentor_id;

  return query
    select true, (select payout_review_required from public.mentor_profiles where mentor_id = p_mentor_id);
end;
$$;

revoke all on function public.set_mentor_payout(text, text, text, text, text) from public, anon;
grant execute on function public.set_mentor_payout(text, text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Administrators: verify, clear a review, suspend, reinstate
-- ---------------------------------------------------------------------------
create or replace function public.admin_review_mentor_seat(p_mentor_id text, p_approve boolean, p_suspend boolean default false)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_platform_admin() then
    raise exception 'Only a SkillBridge administrator can review a mentor seat' using errcode = '42501';
  end if;

  update public.mentor_profiles
     set payout_review_required = not p_approve,
         suspended = p_suspend,
         identity_verified_at = coalesce(identity_verified_at, now()),
         verified_by = coalesce(verified_by, auth.uid())
   where mentor_id = p_mentor_id;

  if not found then
    raise exception 'There is no mentor seat called %', p_mentor_id using errcode = '22023';
  end if;
end;
$$;

revoke all on function public.admin_review_mentor_seat(text, boolean, boolean) from public, anon;
grant execute on function public.admin_review_mentor_seat(text, boolean, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- A seat under review or suspended is invisible to learners: they cannot be
-- asked to pay into an account nobody has checked.
-- ---------------------------------------------------------------------------
drop policy if exists mentor_profiles_select on public.mentor_profiles;
create policy mentor_profiles_select on public.mentor_profiles
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_platform_admin()
    or (
      public.learner_has_request_with(mentor_id)
      and not payout_review_required
      and not suspended
    )
  );

-- Assigning a seat is also the identity check: whoever hands out the seat is
-- saying "I know who this is".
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

  select u.id into target_id from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
  if target_id is null then
    raise exception 'No SkillBridge account uses %', trim(p_email) using errcode = '22023';
  end if;

  select m.mentor_id into other_seat
    from public.mentor_profiles m
   where m.user_id = target_id and m.mentor_id <> p_mentor_id
   limit 1;
  if other_seat is not null then
    raise exception 'That account already holds the % seat — release it first', other_seat using errcode = '23505';
  end if;

  update public.mentor_profiles
     set user_id = target_id,
         identity_verified_at = coalesce(identity_verified_at, now()),
         verified_by = coalesce(verified_by, auth.uid()),
         suspended = false
   where mentor_id = p_mentor_id;
end;
$$;

revoke all on function public.assign_mentor_seat(text, text) from public, anon;
grant execute on function public.assign_mentor_seat(text, text) to authenticated;

grant select (mentor_id, bank_name, account_name, account_number, payment_note, updated_at)
  on public.mentor_profiles to authenticated;
