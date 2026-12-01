-- Admin 회원/후기 관리용 추가 정책 (이미 schema.sql 최신이면 생략 가능)
-- SQL Editor에서 Run

drop policy if exists "reviews_delete_public" on public.reviews;
create policy "reviews_delete_public"
  on public.reviews for delete
  to anon, authenticated
  using (true);

drop policy if exists "profiles_select_admin_demo" on public.profiles;
create policy "profiles_select_admin_demo"
  on public.profiles for select
  to anon, authenticated
  using (true);

grant delete on public.reviews to anon, authenticated;
grant select on public.profiles to anon, authenticated;
