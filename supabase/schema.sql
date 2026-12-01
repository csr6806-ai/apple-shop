-- =========================================================
-- 부부워커 사과 · Supabase 테이블 생성 스크립트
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

-- 3-1) FAQ 테이블
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null
    check (category in ('shipping', 'order', 'return', 'storage', 'product', 'gift', 'member')),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists faqs_sort_order_idx on public.faqs (sort_order asc, created_at desc);
create index if not exists faqs_category_idx on public.faqs (category);
create index if not exists faqs_published_idx on public.faqs (published);

-- 3-2) 이메일 문의
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  topic text not null default '기타',
  order_number text,
  subject text not null,
  message text not null,
  status text not null default '접수'
    check (status in ('접수', '처리중', '완료')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);

-- 4) 테이블 권한 (anon/authenticated) — RLS와 별도로 필수
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.faqs to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select on public.inquiries to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 5) RLS
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.faqs enable row level security;
alter table public.inquiries enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_public" on public.profiles;
drop policy if exists "profiles_upsert_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "orders_insert_public" on public.orders;
drop policy if exists "orders_select_public" on public.orders;
drop policy if exists "orders_update_public" on public.orders;
drop policy if exists "reviews_insert_public" on public.reviews;
drop policy if exists "reviews_select_public" on public.reviews;
drop policy if exists "reviews_delete_public" on public.reviews;
drop policy if exists "faqs_select_public" on public.faqs;
drop policy if exists "faqs_insert_public" on public.faqs;
drop policy if exists "faqs_update_public" on public.faqs;
drop policy if exists "faqs_delete_public" on public.faqs;
drop policy if exists "inquiries_insert_public" on public.inquiries;
drop policy if exists "inquiries_select_auth" on public.inquiries;
drop policy if exists "profiles_select_admin_demo" on public.profiles;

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

create policy "reviews_delete_public"
  on public.reviews for delete
  to anon, authenticated
  using (true);

create policy "faqs_select_public"
  on public.faqs for select
  to anon, authenticated
  using (true);

create policy "faqs_insert_public"
  on public.faqs for insert
  to anon, authenticated
  with check (true);

create policy "faqs_update_public"
  on public.faqs for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "faqs_delete_public"
  on public.faqs for delete
  to anon, authenticated
  using (true);

create policy "inquiries_insert_public"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

create policy "inquiries_select_auth"
  on public.inquiries for select
  to authenticated
  using (true);

grant delete on public.reviews to anon, authenticated;
grant select on public.profiles to anon, authenticated;

-- 6) 신규 가입/소셜 로그인 시 profiles 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  provider_name text := coalesce(
    new.raw_app_meta_data->>'provider',
    meta->>'provider',
    'email'
  );
  display_name text := coalesce(
    meta->>'name',
    meta->>'full_name',
    meta->>'nickname',
    '회원'
  );
  login_value text := coalesce(
    meta->>'login_id',
    new.email,
    provider_name || '_' || left(new.id::text, 8)
  );
begin
  -- custom:naver → naver 로 정규화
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
  for each row execute procedure public.handle_new_user();
