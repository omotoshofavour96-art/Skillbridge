-- SkillBridge · account deletion
-- A learner can permanently delete their own account from Account settings.
-- Deleting the auth user cascades to profiles and learner_state.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Sign in before deleting an account' using errcode = '42501';
  end if;

  delete from public.learner_state where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
