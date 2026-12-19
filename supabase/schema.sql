-- ─────────────────────────────────────────────────────────────
-- DUKA UG DATABASE
--
-- How to use: Supabase dashboard → SQL Editor → New query →
-- paste this whole file → Run. Then (optional) do the same with
-- seed.sql for the demo products.
--
-- IMPORTANT: change the email near the bottom to YOUR email:
-- the account that is allowed to manage the shop.
-- ─────────────────────────────────────────────────────────────


-- 1. TABLES ─────────────────────────────────────────────────────

create table if not exists public.categories (
  slug  text primary key,                  -- used in the URL: /category/phones
  name  text not null,
  emoji text not null default '🛍️',
  sort  integer not null default 0         -- order in the menu
);

create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,        -- used in the URL: /product/kitenge-dress
  name        text not null check (length(name) between 2 and 120),
  category    text not null references public.categories (slug) on update cascade,
  price       integer not null check (price > 0),          -- UGX, no cents
  old_price   integer check (old_price is null or old_price > 0),
  emoji       text not null default '🛍️',
  image_url   text,
  description text not null default '',
  in_stock    boolean not null default true,
  created_at  timestamptz not null default now()
);

-- People allowed to manage the shop. Only reachable through
-- is_admin() below; nobody can read or edit this list from the website.
create table if not exists public.admins (
  email text primary key
);


-- 2. "IS THIS USER AN ADMIN?" ───────────────────────────────────

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer           -- may read the admins table on the user's behalf
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;


-- 3. SECURITY RULES (Row Level Security) ────────────────────────
-- With RLS on, a table is locked until a policy allows something.
-- Everyone may READ the catalogue; only admins may CHANGE it.

alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.admins     enable row level security;  -- no policies = fully locked

drop policy if exists "Anyone can view categories" on public.categories;
create policy "Anyone can view categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anyone can view products" on public.products;
create policy "Anyone can view products" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());


-- 4. PHOTO STORAGE ──────────────────────────────────────────────
-- A public bucket: anyone can VIEW photos (needed for the shop),
-- only admins can upload, replace or delete them. Max 2 MB per
-- photo; the admin page shrinks photos well below that anyway.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152,
        array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());


-- 5. YOUR ADMIN ACCOUNT ─────────────────────────────────────────
-- ✏️ Replace with the email you will log in with.
-- Then create that user in: Authentication → Users → Add user.

insert into public.admins (email) values ('you@example.com')
on conflict do nothing;
