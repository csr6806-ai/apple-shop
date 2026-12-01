-- =========================================================
-- 권한만 빠르게 부여 (테이블은 이미 있는 경우)
-- SQL Editor에 붙여넣고 Run
-- =========================================================

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.profiles to anon;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert, delete on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.faqs to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select on public.inquiries to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- inquiries 테이블이 없다면 schema.sql의 inquiries 섹션을 먼저 실행하세요.

-- Admin 후기 삭제 / 회원 조회 정책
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
