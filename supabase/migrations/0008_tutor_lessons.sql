-- SkillBridge · the shared free-lesson library
--
-- Until now a tutor's lesson lived only inside their own account's state, so
-- nobody else could see it. That made "the tutor whose lesson you just watched"
-- impossible. This table is the shared shelf:
--
--   tutor submits  → row with status 'pending'
--   keeper reviews → status 'approved' (only an admin can move it)
--   every learner  → reads approved rows, watches the lesson, and can ask that
--                    same tutor for a one-to-one session
--
-- The review gate is enforced by row-level security plus a trigger, not by the
-- browser. A tutor can never approve their own lesson, and cannot edit the
-- review columns once submitted.

create table if not exists public.tutor_lessons (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  tutor_name text not null,
  tutor_headline text not null default '',
  tutor_city text not null default '',
  tutor_languages text[] not null default '{}',
  tutor_open_sessions boolean not null default true,
  title text not null,
  pathway_title text not null,
  module_title text not null default '',
  source_url text not null default '',
  summary text not null default '',
  duration_minutes integer not null default 0,
  format text not null default 'Video class',
  has_captions boolean not null default false,
  status text not null default 'pending',
  review_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint tutor_lessons_status_check check (status in ('pending', 'needs_revision', 'approved')),
  constraint tutor_lessons_title_length check (length(title) between 4 and 140),
  constraint tutor_lessons_summary_length check (length(summary) <= 800)
);

create index if not exists tutor_lessons_status_idx on public.tutor_lessons (status, created_at desc);
create index if not exists tutor_lessons_author_idx on public.tutor_lessons (author_id);

/** True only for an account that carries the admin role. Never exposed to learners. */
create or replace function public.is_platform_keeper()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.roles && array['admin']::text[]
  );
$$;

revoke all on function public.is_platform_keeper() from public;
grant execute on function public.is_platform_keeper() to authenticated;

-- A tutor may never publish their own lesson, and may not edit the review trail.
create or replace function public.protect_tutor_lesson_review()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- A trusted server-side connection (no end-user JWT) may do anything: that is
  -- the owner running a query, not a browser. Every request that arrives through
  -- the API carries a JWT, so auth.uid() is never null for an untrusted caller.
  if auth.uid() is null or public.is_platform_keeper() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.review_note := '';
    new.reviewed_at := null;
    return new;
  end if;

  if new.status is distinct from old.status
     or new.review_note is distinct from old.review_note
     or new.reviewed_at is distinct from old.reviewed_at
     or new.author_id is distinct from old.author_id then
    raise exception 'Only SkillBridge can change the review status of a lesson.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists tutor_lessons_review_guard on public.tutor_lessons;
create trigger tutor_lessons_review_guard
  before insert or update on public.tutor_lessons
  for each row execute function public.protect_tutor_lesson_review();

alter table public.tutor_lessons enable row level security;

-- Everyone signed in reads approved lessons; a tutor also reads their own drafts.
drop policy if exists tutor_lessons_select on public.tutor_lessons;
create policy tutor_lessons_select on public.tutor_lessons
  for select to authenticated
  using (status = 'approved' or author_id = auth.uid() or public.is_platform_keeper());

drop policy if exists tutor_lessons_insert_own on public.tutor_lessons;
create policy tutor_lessons_insert_own on public.tutor_lessons
  for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists tutor_lessons_update_own on public.tutor_lessons;
create policy tutor_lessons_update_own on public.tutor_lessons
  for update to authenticated
  using (author_id = auth.uid() or public.is_platform_keeper())
  with check (author_id = auth.uid() or public.is_platform_keeper());

drop policy if exists tutor_lessons_delete_own on public.tutor_lessons;
create policy tutor_lessons_delete_own on public.tutor_lessons
  for delete to authenticated
  using (author_id = auth.uid() or public.is_platform_keeper());

-- The keeper's approval, callable from the review queue.
create or replace function public.review_tutor_lesson(
  p_id uuid,
  p_decision text,
  p_note text default ''
)
returns public.tutor_lessons
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  row_out public.tutor_lessons;
begin
  if not public.is_platform_keeper() then
    raise exception 'Only SkillBridge can review lessons.' using errcode = '42501';
  end if;
  if p_decision not in ('approved', 'needs_revision') then
    raise exception 'Unknown decision %', p_decision using errcode = '22023';
  end if;

  update public.tutor_lessons
     set status = p_decision,
         review_note = coalesce(p_note, ''),
         reviewed_at = now()
   where id = p_id
  returning * into row_out;

  if row_out.id is null then
    raise exception 'That lesson no longer exists.' using errcode = 'P0002';
  end if;

  return row_out;
end;
$$;

revoke all on function public.review_tutor_lesson(uuid, text, text) from public;
grant execute on function public.review_tutor_lesson(uuid, text, text) to authenticated;
