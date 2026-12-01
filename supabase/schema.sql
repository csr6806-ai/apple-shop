-- =========================================================
-- 아침이슬 과수원 · Supabase 테이블 생성 스크립트
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run 하세요
-- =========================================================

-- 1) 주문 테이블
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  orderer_name text not null,
  orderer_phone text not null,
  recipient_name text not null,
  recipient_phone text not null,
  zip_code text not null,
  address text not null,
  address_detail text,
  delivery_memo text,
  items jsonb not null default '[]'::jsonb,
  total_amount integer not null,
  payment_method text not null,
  status text not null default '입금대기'
    check (status in ('입금대기', '결제완료', '배송중', '배송완료')),
  tracking_number text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- 2) 리뷰 테이블
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  content text not null,
  product_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

-- 3) RLS (anon 키로 프론트에서 insert/select/update 가능하도록 설정)
-- ※ 데모/초기 운영용입니다. 나중에 Auth + 서비스 롤로 강화하세요.
alter table public.orders enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "orders_insert_public" on public.orders;
drop policy if exists "orders_select_public" on public.orders;
drop policy if exists "orders_update_public" on public.orders;
drop policy if exists "reviews_insert_public" on public.reviews;
drop policy if exists "reviews_select_public" on public.reviews;

create policy "orders_insert_public"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "orders_select_public"
  on public.orders for select
  to anon, authenticated
  using (true);

create policy "orders_update_public"
  on public.orders for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "reviews_insert_public"
  on public.reviews for insert
  to anon, authenticated
  with check (true);

create policy "reviews_select_public"
  on public.reviews for select
  to anon, authenticated
  using (true);
