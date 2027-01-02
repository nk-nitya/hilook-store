-- GST invoices.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Run 0007_stock_return.sql first. Safe to run more than once, and safe to run
-- before or after the website update.

-- HSN code and GST rate. Set them per category in Admin > GST; a product can
-- have its own, which wins over its category. Empty means "not known yet".
alter table public.categories add column if not exists hsn_code text check (hsn_code ~ '^[0-9]{4,8}$');
alter table public.categories add column if not exists gst_rate numeric(5,2) check (gst_rate between 0 and 40);
alter table public.products add column if not exists hsn_code text check (hsn_code ~ '^[0-9]{4,8}$');
alter table public.products add column if not exists gst_rate numeric(5,2) check (gst_rate between 0 and 40);

-- An issued invoice never changes: everything printed on it is kept in "data".
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete restrict,
  invoice_number text not null unique,
  issued_at timestamptz not null default now(),
  data jsonb not null
);
alter table public.invoices enable row level security;
drop policy if exists "Customers read own invoices" on public.invoices;
create policy "Customers read own invoices" on public.invoices
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())
    )
  );
revoke all on public.invoices from anon, authenticated, service_role;
grant select on public.invoices to authenticated, service_role;

-- Last number used in each financial year (April to March).
create table if not exists public.invoice_counters (
  financial_year text primary key,
  last_number int not null
);
alter table public.invoice_counters enable row level security;
revoke all on public.invoice_counters from anon, authenticated, service_role;

-- Gives an order the next invoice number, e.g. HL/26-27/0001. Calling it again
-- for the same order returns the invoice it already has, so no number is lost.
create or replace function public.issue_invoice(p_order_id uuid, p_data jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_status text;
  existing text;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  start_year int;
  fy text;
  n int;
  new_number text;
begin
  select status into order_status from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;
  select invoice_number into existing from public.invoices where order_id = p_order_id;
  if existing is not null then
    return existing;
  end if;
  if order_status not in ('paid', 'cod_confirmed', 'processing', 'shipped', 'delivered') then
    raise exception 'Order is not confirmed';
  end if;

  start_year := extract(year from today)::int - case when extract(month from today) < 4 then 1 else 0 end;
  fy := right(start_year::text, 2) || '-' || right((start_year + 1)::text, 2);
  insert into public.invoice_counters as c (financial_year, last_number) values (fy, 1)
    on conflict (financial_year) do update set last_number = c.last_number + 1
    returning last_number into n;
  new_number := 'HL/' || fy || '/' || lpad(n::text, greatest(4, length(n::text)), '0');
  insert into public.invoices (order_id, invoice_number, data) values (p_order_id, new_number, p_data);
  return new_number;
end;
$$;
revoke execute on function public.issue_invoice(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.issue_invoice(uuid, jsonb) to service_role;

-- The packer's name on the products, as on the GST registration.
update public.products
  set manufacturer = replace(manufacturer, 'Packed by hilookoverseas,', 'Packed by Hi-Look Overseas,')
  where manufacturer like 'Packed by hilookoverseas,%';

notify pgrst, 'reload schema';
