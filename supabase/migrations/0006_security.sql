-- Security, privacy and complaints.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Safe to run more than once, and safe to run before or after the website update.

-- ---------------------------------------------------------------------
-- 1. Admin second code (authenticator app)
-- Once an admin has added an authenticator app, the database itself also
-- insists on the second code. Someone who only gets into the admin's email
-- cannot read orders or change products, even by skipping the website.
-- ---------------------------------------------------------------------
create or replace function public.admin_status()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not exists (
      select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
    ) then 'none'
    when not exists (
      select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified'
    ) then 'setup'
    when coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2' then 'ok'
    else 'verify'
  end;
$$;

-- Every security rule uses is_admin(), so changing it here covers them all.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.admin_status() in ('ok', 'setup');
$$;

revoke execute on function public.admin_status() from public;
grant execute on function public.admin_status() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 2. Private admin notes on orders
-- Customers can read their own order row, so notes move to a table that
-- only admins can read. Anything written to orders.admin_note is moved
-- here automatically.
-- ---------------------------------------------------------------------
create table if not exists public.order_admin_notes (
  order_id uuid primary key references public.orders (id) on delete cascade,
  note text not null,
  updated_at timestamptz not null default now()
);
alter table public.order_admin_notes enable row level security;
drop policy if exists "Admins manage order notes" on public.order_admin_notes;
create policy "Admins manage order notes" on public.order_admin_notes
  for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.order_admin_notes to authenticated;
grant all on public.order_admin_notes to service_role;

create or replace function public.move_order_admin_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.admin_note is not null then
    insert into public.order_admin_notes (order_id, note, updated_at)
    values (new.id, new.admin_note, now())
    on conflict (order_id) do update set note = excluded.note, updated_at = now();
    update public.orders set admin_note = null where id = new.id;
  end if;
  return null;
end;
$$;
drop trigger if exists orders_move_admin_note on public.orders;
create trigger orders_move_admin_note
  after insert or update of admin_note on public.orders
  for each row execute function public.move_order_admin_note();
revoke execute on function public.move_order_admin_note() from public, anon, authenticated;

-- Move the notes that are already there.
update public.orders set admin_note = admin_note where admin_note is not null;

-- ---------------------------------------------------------------------
-- 3. One profile photo per person
-- ---------------------------------------------------------------------
drop policy if exists "Users upload own avatar" on storage.objects;
drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users upload own avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar.webp');
create policy "Users update own avatar" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar.webp');

-- ---------------------------------------------------------------------
-- 4. Consent at checkout: when the shopper agreed, and to which version
-- ---------------------------------------------------------------------
alter table public.orders add column if not exists terms_accepted_at timestamptz;
alter table public.orders add column if not exists terms_version text;

-- ---------------------------------------------------------------------
-- 5. We no longer ask for a date of birth: clear any already saved
-- ---------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'date_of_birth'
  ) then
    execute 'update public.profiles set date_of_birth = null where date_of_birth is not null';
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 6. Product details that Indian law asks online shops to show
-- ---------------------------------------------------------------------
alter table public.products add column if not exists country_of_origin text;
alter table public.products add column if not exists manufacturer text;
alter table public.products add column if not exists importer text;
alter table public.products add column if not exists net_quantity text;
alter table public.products add column if not exists best_before text;

-- ---------------------------------------------------------------------
-- 7. Complaints, privacy requests and security reports
-- Saved only by the website's server. Only admins can read them.
-- ---------------------------------------------------------------------
create sequence if not exists public.complaint_number_seq start 1001;
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  complaint_number text not null unique
    default ('CP' || nextval('public.complaint_number_seq')::text),
  user_id uuid references auth.users (id) on delete set null,
  topic text not null check (topic in ('order', 'damaged', 'refund', 'privacy', 'security', 'other')),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 20),
  order_number text check (char_length(order_number) <= 20),
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  admin_note text check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists complaints_status_idx on public.complaints (status, created_at desc);
drop trigger if exists complaints_touch on public.complaints;
create trigger complaints_touch before update on public.complaints
  for each row execute function public.touch_updated_at();
alter table public.complaints enable row level security;
drop policy if exists "Admins read complaints" on public.complaints;
create policy "Admins read complaints" on public.complaints
  for select using (public.is_admin());
drop policy if exists "Admins update complaints" on public.complaints;
create policy "Admins update complaints" on public.complaints
  for update using (public.is_admin()) with check (public.is_admin());
grant select, update on public.complaints to authenticated;
grant all on public.complaints to service_role;
grant usage, select on sequence public.complaint_number_seq to service_role;

notify pgrst, 'reload schema';
