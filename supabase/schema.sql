-- =========================================================
-- 아침이슬 과수원 · Supabase 테이블 생성 스크립트
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run 하세요
-- =========================================================

-- 1) 회원 프로필
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  login_id text unique,
  name text,
  phone text,
  provider text default 'email',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_login_id_idx on public.profiles (login_id);

-- 2) 주문 테이블
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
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

-- 기존 orders 테이블이 있다면 user_id 컬럼 추가
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_user_id_idx on public.orders (user_id);

-- 3) 리뷰 테이블
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  content text not null,
  product_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

-- 4) RLS
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_upsert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "orders_insert_public" on public.orders;
drop policy if exists "orders_select_public" on public.orders;
drop policy if exists "orders_update_public" on public.orders;
drop policy if exists "reviews_insert_public" on public.reviews;
drop policy if exists "reviews_select_public" on public.reviews;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_upsert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 주문: 비회원/회원 모두 insert 가능, 조회는 본인 또는 관리용 전체(데모)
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

-- 5) 신규 가입 시 profiles 자동 생성 (선택)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, login_id, name, phone, provider)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'login_id', new.email),
    coalesce(new.raw_user_meta_data->>'name', '회원'),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'provider', 'email')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
