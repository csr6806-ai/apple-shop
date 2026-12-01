-- 이메일 문의 테이블만 추가 (기존 DB용)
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

alter table public.inquiries enable row level security;

grant insert on public.inquiries to anon, authenticated;
grant select on public.inquiries to authenticated;

drop policy if exists "inquiries_insert_public" on public.inquiries;
create policy "inquiries_insert_public"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "inquiries_select_auth" on public.inquiries;
create policy "inquiries_select_auth"
  on public.inquiries for select
  to authenticated
  using (true);
