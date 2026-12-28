-- نفّذ هذا الملف في Supabase > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner'))
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  category text not null default 'إكسسوارات',
  price integer not null check (price >= 0),
  image text default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  address text not null,
  delivery_method text not null check (delivery_method in ('home','pickup')),
  note text default '',
  items jsonb not null,
  total integer not null check (total >= 0),
  status text not null default 'new' check (status in ('new','contacted','shipping','done','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='owner');
$$;
grant execute on function public.is_owner() to authenticated;
create policy "public can view active products" on public.products for select to anon, authenticated using (active or public.is_owner());
create policy "owner manages products" on public.products for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "customers can place orders" on public.orders for insert to anon, authenticated with check (
 length(trim(customer_name)) between 2 and 100 and length(trim(phone)) between 7 and 30 and length(trim(address)) between 4 and 500
);
create policy "owner views orders" on public.orders for select to authenticated using (public.is_owner());
create policy "owner updates orders" on public.orders for update to authenticated using (public.is_owner()) with check (public.is_owner());
-- بعد إنشاء حساب المالك في Authentication > Users، انسخ UUID الخاص به ونفّذ:
-- insert into public.profiles (id, role) values ('UUID-OF-OWNER', 'owner');
-- ملاحظة: لا تنشئ سياسة تسمح للزوار بقراءة الطلبات أو تعديلها.
