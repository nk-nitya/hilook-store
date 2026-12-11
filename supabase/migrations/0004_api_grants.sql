-- Gives the website permission to reach the tables through Supabase's API.
--
-- Supabase projects created after its 2026 change no longer do this
-- automatically, so without this file the shop shows "No products found"
-- and an empty Categories menu even though the products are in the database.
-- Row Level Security (the policies in 0001_init.sql) still decides which rows
-- each visitor may see or change, so this does not open anything up.
-- Safe to run more than once.

-- Shoppers (logged out and logged in) can read the catalogue.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products, public.product_images, public.product_variants
  to anon, authenticated;

-- Logged-in users: their own profile and orders. Admin-only changes are
-- still blocked by the policies for everyone who is not an admin.
grant select, update on public.profiles to authenticated;
grant select on public.orders, public.order_items, public.payments to authenticated;
grant update on public.orders to authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images, public.product_variants
  to authenticated;

-- The server (secret key) handles checkout, payments, webhooks and the
-- WhatsApp bot, so it needs full access.
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Functions the website calls.
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.search_products(text) to anon, authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to service_role;
grant execute on function public.commit_order_stock(uuid) to service_role;

-- Ask the API to pick up the changes straight away.
notify pgrst, 'reload schema';
