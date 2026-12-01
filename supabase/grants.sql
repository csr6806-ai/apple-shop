-- =========================================================
-- 권한만 빠르게 부여 (테이블은 이미 있는 경우)
-- SQL Editor에 붙여넣고 Run
-- =========================================================

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert on public.reviews to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
