-- SkillBridge · administrator code check
-- Lets the sign-up form validate the code before an account exists, so a typo
-- never leaves a half-finished administrator sign-up behind. Returns a bare
-- boolean: no part of the stored hash is exposed.

create or replace function public.verify_admin_code(candidate text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  stored_hash text;
begin
  if candidate is null or length(trim(candidate)) = 0 then
    return false;
  end if;

  select value into stored_hash from public.app_settings where key = 'admin_access_code_sha256';
  if stored_hash is null then
    return false;
  end if;

  return encode(digest(trim(candidate), 'sha256'), 'hex') = stored_hash;
end;
$$;

revoke all on function public.verify_admin_code(text) from public;
grant execute on function public.verify_admin_code(text) to anon, authenticated;
