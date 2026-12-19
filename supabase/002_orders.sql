-- ─────────────────────────────────────────────────────────────
-- MILESTONE (c): ORDERS
--
-- Run this AFTER schema.sql: SQL Editor → New query → paste → Run.
-- Safe to run more than once.
--
-- A file like this, which changes an existing database, is called
-- a "migration". Number them (002, 003…) and run them in order.
-- ─────────────────────────────────────────────────────────────


-- 1. DELIVERY ZONES ─────────────────────────────────────────────
-- Fees live in the database so the shop and the order calculation
-- always agree. Change a fee in Table Editor → delivery_zones.

create table if not exists public.delivery_zones (
  slug  text primary key,
  name  text not null,
  fee   integer not null check (fee >= 0),   -- UGX
  sort  integer not null default 0
);

insert into public.delivery_zones (slug, name, fee, sort) values
  ('kampala',   'Kampala, Wakiso, Entebbe', 5000, 1),
  ('upcountry', 'Upcountry',               15000, 2)
on conflict (slug) do nothing;

alter table public.delivery_zones enable row level security;

drop policy if exists "Anyone can view delivery zones" on public.delivery_zones;
create policy "Anyone can view delivery zones" on public.delivery_zones
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage delivery zones" on public.delivery_zones;
create policy "Admins manage delivery zones" on public.delivery_zones
  for all to authenticated using (public.is_admin()) with check (public.is_admin());


-- 2. ORDERS ─────────────────────────────────────────────────────

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,                       -- short, for people: DK-7F3K9Q
  access_token   uuid not null default gen_random_uuid(),    -- secret part of the tracking link
  customer_name  text not null check (length(customer_name) between 2 and 80),
  phone          text not null check (phone ~ '^2567[0-9]{8}$'),   -- stored as 2567XXXXXXXX
  zone           text not null references public.delivery_zones (slug),
  address        text not null check (length(address) between 3 and 300),
  payment_method text not null check (payment_method in ('momo_on_delivery', 'cash_on_delivery')),
  status         text not null default 'new'
                 check (status in ('new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  paid           boolean not null default false,
  subtotal       integer not null check (subtotal >= 0),
  delivery_fee   integer not null check (delivery_fee >= 0),
  total          integer not null check (total >= 0),
  created_at     timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_phone_idx on public.orders (phone, created_at);

-- One row per product in an order. Name and price are COPIED in,
-- so old orders stay correct even if you later change or delete
-- the product.
create table if not exists public.order_items (
  id          bigint generated always as identity primary key,
  order_id    uuid not null references public.orders (id) on delete cascade,
  product_id  uuid references public.products (id) on delete set null,
  name        text not null,
  unit_price  integer not null check (unit_price >= 0),
  qty         integer not null check (qty between 1 and 20)
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- Customers never read or write these tables directly: they go
-- through place_order() and get_order() below. Only admins have
-- direct access.
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Admins view orders" on public.orders;
create policy "Admins view orders" on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins view order items" on public.order_items;
create policy "Admins view order items" on public.order_items
  for select to authenticated using (public.is_admin());


-- 3. PLACING AN ORDER ───────────────────────────────────────────
-- The website sends only WHAT the customer wants (product slugs and
-- quantities). PRICES ARE LOOKED UP HERE, in the database, so nobody
-- can change a price by editing their cart.

create or replace function public.place_order(
  p_name    text,
  p_phone   text,
  p_zone    text,
  p_address text,
  p_payment text,
  p_items   jsonb          -- [{"slug": "kitenge-dress", "qty": 2}, ...]
)
returns table (code text, access_token uuid)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_phone    text;
  v_fee      integer;
  v_subtotal integer := 0;
  v_order    public.orders;
  v_code     text;
  v_item     jsonb;
  v_product  public.products;
  v_qty      integer;
  v_lines    jsonb := '[]'::jsonb;
begin
  -- Phone: accept 0772123456, 256772123456, +256 772 123 456 → 256772123456
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if v_phone ~ '^07[0-9]{8}$' then
    v_phone := '256' || substr(v_phone, 2);
  end if;
  if v_phone !~ '^2567[0-9]{8}$' then
    raise exception 'Please enter a valid Ugandan mobile number, like 0772123456.';
  end if;

  if length(trim(coalesce(p_name, ''))) not between 2 and 80 then
    raise exception 'Please enter your name.';
  end if;
  if length(trim(coalesce(p_address, ''))) not between 3 and 300 then
    raise exception 'Please enter your address or a landmark.';
  end if;
  if p_payment is null or p_payment not in ('momo_on_delivery', 'cash_on_delivery') then
    raise exception 'Please choose how you will pay.';
  end if;

  -- Spam protection: at most 5 orders per phone number per hour.
  if (select count(*) from public.orders o
      where o.phone = v_phone and o.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many orders from this number. Please call us instead.';
  end if;

  select z.fee into v_fee from public.delivery_zones z where z.slug = p_zone;
  if v_fee is null then
    raise exception 'Please choose a delivery area.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'Your cart is empty or too big.';
  end if;

  -- Look up every product and its CURRENT price.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'Quantity must be between 1 and 20.';
    end if;

    select * into v_product from public.products p where p.slug = v_item ->> 'slug';
    if v_product.id is null then
      raise exception 'A product in your cart no longer exists. Please remove it.';
    end if;
    if not v_product.in_stock then
      raise exception '"%" is out of stock. Please remove it from your cart.', v_product.name;
    end if;

    v_subtotal := v_subtotal + v_product.price * v_qty;
    v_lines := v_lines || jsonb_build_object(
      'product_id', v_product.id, 'name', v_product.name,
      'unit_price', v_product.price, 'qty', v_qty);
  end loop;

  -- Short order code people can read over the phone, e.g. DK-7F3K9Q.
  loop
    v_code := 'DK-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.orders o where o.code = v_code);
  end loop;

  insert into public.orders
    (code, customer_name, phone, zone, address, payment_method, subtotal, delivery_fee, total)
  values
    (v_code, trim(p_name), v_phone, p_zone, trim(p_address), p_payment,
     v_subtotal, v_fee, v_subtotal + v_fee)
  returning * into v_order;

  insert into public.order_items (order_id, product_id, name, unit_price, qty)
  select v_order.id, (l ->> 'product_id')::uuid, l ->> 'name',
         (l ->> 'unit_price')::integer, (l ->> 'qty')::integer
  from jsonb_array_elements(v_lines) l;

  return query select v_order.code, v_order.access_token;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to anon, authenticated;


-- 4. TRACKING AN ORDER ──────────────────────────────────────────
-- The customer's tracking link holds the order code AND the secret
-- access token. Both must match, so nobody can look up other
-- people's orders by guessing codes.

create or replace function public.get_order(p_code text, p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', o.code,
    'status', o.status,
    'paid', o.paid,
    'customer_name', o.customer_name,
    'zone', o.zone,
    'payment_method', o.payment_method,
    'subtotal', o.subtotal,
    'delivery_fee', o.delivery_fee,
    'total', o.total,
    'created_at', o.created_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('name', i.name, 'unit_price', i.unit_price, 'qty', i.qty) order by i.id)
      from public.order_items i where i.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  where o.code = p_code and o.access_token = p_token;
$$;

revoke all on function public.get_order(text, uuid) from public;
grant execute on function public.get_order(text, uuid) to anon, authenticated;
