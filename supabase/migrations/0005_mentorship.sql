-- SkillBridge · mentorship requests
-- Mentorship is the only paid part of SkillBridge. Learning is never gated.
-- Payment is manual: the learner submits a request, pays by transfer, records a
-- reference, and a mentor or admin confirms it from their own signed-in account.
-- A learner can never move a request to 'confirmed' themselves, and can never
-- read anybody else's request.

create table if not exists public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references auth.users (id) on delete cascade,
  learner_name text not null default '',
  learner_email text not null default '',
  package_id text not null,
  package_title text not null,
  amount_ng integer not null default 0 check (amount_ng >= 0),
  mentor_id text not null,
  mentor_name text not null,
  pathway_title text not null default '',
  goal text not null default '',
  preferred_window text not null default '',
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment', 'payment_sent', 'confirmed', 'completed', 'cancelled')),
  payment_reference text,
  scheduled_for timestamptz,
  meeting_link text,
  mentor_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mentorship_requests_learner_idx
  on public.mentorship_requests (learner_id, created_at desc);

create index if not exists mentorship_requests_status_idx
  on public.mentorship_requests (status, created_at desc);

drop trigger if exists mentorship_requests_touch on public.mentorship_requests;
create trigger mentorship_requests_touch
  before update on public.mentorship_requests
  for each row execute function public.touch_updated_at();

-- Staff check. SECURITY DEFINER so the policy can read profiles.roles without
-- granting learners any visibility into other people's profile rows.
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
      and p.roles && array['tutor', 'admin']::text[]
  );
$$;

revoke all on function public.is_mentorship_staff() from public;
grant execute on function public.is_mentorship_staff() to authenticated;

alter table public.mentorship_requests enable row level security;

drop policy if exists mentorship_select_own on public.mentorship_requests;
create policy mentorship_select_own on public.mentorship_requests
  for select to authenticated using (auth.uid() = learner_id);

drop policy if exists mentorship_select_staff on public.mentorship_requests;
create policy mentorship_select_staff on public.mentorship_requests
  for select to authenticated using (public.is_mentorship_staff());

drop policy if exists mentorship_insert_own on public.mentorship_requests;
create policy mentorship_insert_own on public.mentorship_requests
  for insert to authenticated
  with check (
    auth.uid() = learner_id
    and status in ('awaiting_payment', 'payment_sent')
  );

-- A learner may record a payment reference, mark it sent, or cancel. They can
-- never promote their own request to 'confirmed' or 'completed'.
drop policy if exists mentorship_update_own on public.mentorship_requests;
create policy mentorship_update_own on public.mentorship_requests
  for update to authenticated
  using (auth.uid() = learner_id and status in ('awaiting_payment', 'payment_sent'))
  with check (
    auth.uid() = learner_id
    and status in ('awaiting_payment', 'payment_sent', 'cancelled')
  );

drop policy if exists mentorship_update_staff on public.mentorship_requests;
create policy mentorship_update_staff on public.mentorship_requests
  for update to authenticated
  using (public.is_mentorship_staff())
  with check (public.is_mentorship_staff());

grant select, insert, update on public.mentorship_requests to authenticated;
