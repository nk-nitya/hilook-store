-- Put stock back when an order is cancelled.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Run 0006_security.sql first. Safe to run more than once, and safe to run
-- before or after the website update.

-- Remembers whether an order is holding stock, so the same items can never be
-- taken twice or returned twice.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'stock_taken_at'
  ) then
    alter table public.orders add column stock_taken_at timestamptz;
    -- Orders already on the way have taken their stock, except those that were
    -- paid after the last item had gone.
    update public.orders o set stock_taken_at = o.created_at
    where o.status in ('paid', 'cod_confirmed', 'processing', 'shipped', 'delivered')
      and not exists (
        select 1 from public.order_admin_notes n
        where n.order_id = o.id and n.note like '%ran out of stock%'
      );
  end if;
end;
$$;

create or replace function public.commit_order_stock(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  taken timestamptz;
begin
  -- Lock the order, so two calls at the same moment cannot both take the stock.
  select stock_taken_at into taken from public.orders where id = p_order_id for update;
  if not found then
    return false;
  end if;
  if taken is not null then
    return true;
  end if;

  -- Lock the items first so two orders cannot take the same last one.
  for item in
    select product_id, variant_id, quantity from public.order_items
    where order_id = p_order_id order by product_id, variant_id
  loop
    if item.variant_id is not null then
      perform 1 from public.product_variants
        where id = item.variant_id and stock >= item.quantity for update;
    else
      perform 1 from public.products
        where id = item.product_id and stock >= item.quantity for update;
    end if;
    if not found then
      return false;
    end if;
  end loop;

  for item in
    select product_id, variant_id, quantity from public.order_items
    where order_id = p_order_id order by product_id, variant_id
  loop
    if item.variant_id is not null then
      update public.product_variants set stock = stock - item.quantity where id = item.variant_id;
      -- Keep the product's total stock in step with its variants.
      update public.products set stock = greatest(stock - item.quantity, 0) where id = item.product_id;
    else
      update public.products set stock = stock - item.quantity where id = item.product_id;
    end if;
  end loop;

  update public.orders set stock_taken_at = now() where id = p_order_id;
  return true;
end;
$$;

-- Returns an order's items to the shop. True only when stock really went back.
create or replace function public.return_order_stock(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  taken timestamptz;
begin
  select stock_taken_at into taken from public.orders where id = p_order_id for update;
  if taken is null then
    return false;
  end if;

  for item in
    select product_id, variant_id, quantity from public.order_items
    where order_id = p_order_id order by product_id, variant_id
  loop
    if item.variant_id is not null then
      update public.product_variants set stock = stock + item.quantity where id = item.variant_id;
    end if;
    update public.products set stock = stock + item.quantity where id = item.product_id;
  end loop;

  update public.orders set stock_taken_at = null where id = p_order_id;
  return true;
end;
$$;

-- Only the website's server may move stock.
revoke execute on function public.commit_order_stock(uuid) from public, anon, authenticated;
revoke execute on function public.return_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.commit_order_stock(uuid) to service_role;
grant execute on function public.return_order_stock(uuid) to service_role;

notify pgrst, 'reload schema';
