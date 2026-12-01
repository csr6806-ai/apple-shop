-- =========================================================
-- 권한만 빠르게 부여 (테이블은 이미 있는 경우)
-- SQL Editor에 붙여넣고 Run
-- profiles 가입 오류 시 supabase/profiles-fix.sql 도 함께 실행
-- =========================================================

grant usage on schema public to anon, authenticated;

-- profiles: 조회(anon 포함) + 본인 insert/update
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant select, insert, update on public.orders to anon, authenticated;
grant select, insert, delete on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.faqs to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select on public.inquiries to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_public" on public.profiles;
drop policy if exists "profiles_select_admin_demo" on public.profiles;
drop policy if exists "profiles_upsert_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;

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

-- Admin 후기 삭제
drop policy if exists "reviews_delete_public" on public.reviews;
create policy "reviews_delete_public"
  on public.reviews for delete
  to anon, authenticated
  using (true);
