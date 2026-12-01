-- =========================================================
-- profiles 권한/RLS 수정 (회원가입 permission denied 해결)
-- Supabase SQL Editor에서 Run
-- =========================================================

grant usage on schema public to anon, authenticated;

-- 테이블 권한: 조회는 공개(아이디 중복 확인), 쓰기는 로그인 사용자
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

-- 기존 정책 정리 후 재생성
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_upsert_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_select_admin_demo" on public.profiles;
drop policy if exists "profiles_select_public" on public.profiles;

-- 로그인 전 아이디 중복 확인 / 관리자 목록용 조회
create policy "profiles_select_public"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- auth.users 생성 시 프로필 자동 생성 (security definer → 클라이언트 GRANT 불필요)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  provider_name text := coalesce(
    new.raw_app_meta_data->>'provider',
    meta->>'provider',
    'email'
  );
  display_name text := coalesce(
    nullif(meta->>'name', ''),
    nullif(meta->>'full_name', ''),
    nullif(meta->>'nickname', ''),
    '회원'
  );
  login_value text := coalesce(
    nullif(meta->>'login_id', ''),
    new.email,
    provider_name || '_' || left(new.id::text, 8)
  );
begin
  if provider_name like 'custom:%' then
    provider_name := split_part(provider_name, ':', 2);
  end if;

  insert into public.profiles (id, email, login_id, name, phone, provider)
  values (
    new.id,
    new.email,
    login_value,
    display_name,
    coalesce(meta->>'phone', ''),
    provider_name
  )
  on conflict (id) do update set
    email = excluded.email,
    login_id = coalesce(nullif(excluded.login_id, ''), public.profiles.login_id),
    name = coalesce(nullif(excluded.name, ''), public.profiles.name),
    phone = coalesce(nullif(excluded.phone, ''), public.profiles.phone),
    provider = excluded.provider,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 트리거가 테이블에 쓸 수 있도록 (security definer 소유자 기준)
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on table public.profiles to postgres, service_role;
