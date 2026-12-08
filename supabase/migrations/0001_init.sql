-- =====================================================================
-- Hilook Overseas store: database setup
-- Run this whole file once in Supabase: SQL Editor -> New query -> Run.
-- It is safe to read top to bottom: tables, security rules, helpers.
-- All money is stored in paise (1 rupee = 100 paise) as whole numbers.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Profiles (one per signed-in user). role = 'admin' unlocks /admin.
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Is the current user an admin? Used by the security rules below.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Signed-in users may edit their own name and phone, but never their role.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce((select auth.role()), '') = 'authenticated'
     and not public.is_admin() then
    raise exception 'Not allowed to change role';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 1 and 200),
  description text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  sku text unique,
  price_paise int not null check (price_paise >= 100),
  mrp_paise int check (mrp_paise is null or mrp_paise >= price_paise),
  stock int not null default 0 check (stock >= 0),
  weight_grams int not null default 500 check (weight_grams > 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id) where is_active;
create index products_created_idx on public.products (created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

-- Variants such as colour or size. Each has its own stock and optional price.
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  sku text,
  price_paise int check (price_paise is null or price_paise >= 100),
  stock int not null default 0 check (stock >= 0),
  sort_order int not null default 0
);
create index product_variants_product_idx on public.product_variants (product_id, sort_order);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- Search active products by name, description or SKU.
create or replace function public.search_products(q text)
returns setof public.products
language sql
stable
set search_path = ''
as $$
  select * from public.products p
  where p.is_active
    and (
      p.name ilike '%' || q || '%'
      or p.description ilike '%' || q || '%'
      or p.sku ilike '%' || q || '%'
    );
$$;

-- ---------------------------------------------------------------------
-- Orders and payments
-- ---------------------------------------------------------------------
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique
    default ('HL' || nextval('public.order_number_seq')::text),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  phone text not null,
  status text not null default 'pending_payment' check (status in (
    'pending_payment', 'payment_failed', 'paid', 'cod_confirmed',
    'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
  )),
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  subtotal_paise int not null check (subtotal_paise >= 0),
  shipping_paise int not null default 0 check (shipping_paise >= 0),
  cod_fee_paise int not null default 0 check (cod_fee_paise >= 0),
  total_paise int not null check (total_paise >= 0),
  razorpay_order_id text unique,
  razorpay_payment_id text,
  shipping_name text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  shiprocket_order_id text,
  shiprocket_shipment_id text,
  awb_code text,
  courier_name text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  name text not null,
  variant_name text,
  sku text,
  unit_price_paise int not null check (unit_price_paise >= 0),
  quantity int not null check (quantity between 1 and 50),
  weight_grams int not null default 500
);
create index order_items_order_idx on public.order_items (order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id) on delete set null,
  razorpay_order_id text,
  razorpay_payment_id text unique,
  status text not null,
  method text,
  amount_paise int,
  source text not null,
  created_at timestamptz not null default now()
);
create index payments_created_idx on public.payments (created_at desc);

-- Remembers Razorpay webhook events so each one is processed only once.
create table public.webhook_events (
  id text primary key,
  event text not null,
  received_at timestamptz not null default now()
);

-- Simple rate limiting that works on the Vercel free tier.
create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);

create or replace function public.rate_limit_hit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_hits int;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds)
                then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds)
                then now() else r.window_start end
  returning hits into current_hits;

  -- Occasionally clear out old rows.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return current_hits <= p_limit;
end;
$$;

-- Reduce stock for a paid order. Returns false (and changes nothing)
-- if any item no longer has enough stock.
create or replace function public.commit_order_stock(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  ok boolean := true;
begin
  -- Lock the rows first so two orders cannot take the same last item.
  for item in
    select oi.product_id, oi.variant_id, oi.quantity
    from public.order_items oi where oi.order_id = p_order_id
  loop
    if item.variant_id is not null then
      perform 1 from public.product_variants
        where id = item.variant_id and stock >= item.quantity for update;
    else
      perform 1 from public.products
        where id = item.product_id and stock >= item.quantity for update;
    end if;
    if not found then
      ok := false;
    end if;
  end loop;

  if not ok then
    return false;
  end if;

  for item in
    select oi.product_id, oi.variant_id, oi.quantity
    from public.order_items oi where oi.order_id = p_order_id
  loop
    if item.variant_id is not null then
      update public.product_variants set stock = stock - item.quantity where id = item.variant_id;
      -- Keep the product's total stock in step with its variants.
      update public.products set stock = greatest(stock - item.quantity, 0) where id = item.product_id;
    else
      update public.products set stock = stock - item.quantity where id = item.product_id;
    end if;
  end loop;
  return true;
end;
$$;

-- Only the server (secret key) may call these helpers.
revoke execute on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;
revoke execute on function public.commit_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to service_role;
grant execute on function public.commit_order_stock(uuid) to service_role;

-- ---------------------------------------------------------------------
-- Row Level Security: who can read and write each table.
-- The server uses the secret key for checkout and webhooks, which
-- bypasses these rules. Browsers only ever get the publishable key.
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.rate_limits enable row level security;

-- Profiles
create policy "Read own profile" on public.profiles
  for select using ((select auth.uid()) = id or public.is_admin());
create policy "Update own profile" on public.profiles
  for update using ((select auth.uid()) = id or public.is_admin())
  with check ((select auth.uid()) = id or public.is_admin());

-- Categories: everyone reads, admins write
create policy "Anyone reads categories" on public.categories
  for select using (true);
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- Products: everyone reads visible products, admins read and write all
create policy "Anyone reads active products" on public.products
  for select using (is_active or public.is_admin());
create policy "Admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads images of active products" on public.product_images
  for select using (
    public.is_admin() or exists (
      select 1 from public.products p where p.id = product_id and p.is_active
    )
  );
create policy "Admins manage images" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads variants of active products" on public.product_variants
  for select using (
    public.is_admin() or exists (
      select 1 from public.products p where p.id = product_id and p.is_active
    )
  );
create policy "Admins manage variants" on public.product_variants
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders: customers read their own, admins read and update all.
-- Orders are only ever created by the server.
create policy "Customers read own orders" on public.orders
  for select using ((select auth.uid()) = user_id or public.is_admin());
create policy "Admins update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy "Customers read own order items" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

create policy "Admins read payments" on public.payments
  for select using (public.is_admin());

-- webhook_events and rate_limits have no policies: only the server can touch them.

-- ---------------------------------------------------------------------
-- Storage bucket for product photos (public to view, admins upload)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Admins upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "Admins update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "Admins delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
