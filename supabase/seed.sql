-- Sample data so the shop is not empty. Run after 0001_init.sql.
-- Delete or hide these products from /admin once you add your own.

insert into public.categories (slug, name, description, image_url, sort_order) values
  ('cosmetics', 'Cosmetics', 'Shop our cosmetics collection.', '/samples/cosmetics.svg', 0),
  ('cushion-covers', 'Cushion Covers', 'Shop our cushion covers collection.', '/samples/cushion-covers.svg', 1),
  ('blankets', 'Blankets', 'Shop our blankets collection.', '/samples/blankets.svg', 2),
  ('crochet', 'Crochet', 'Shop our crochet collection.', '/samples/crochet.svg', 3),
  ('handicrafts', 'Handicrafts', 'Shop our handicrafts collection.', '/samples/handicrafts.svg', 4),
  ('jewellery', 'Jewellery', 'Shop our jewellery collection.', '/samples/jewellery.svg', 5),
  ('sarees', 'Sarees', 'Shop our sarees collection.', '/samples/sarees.svg', 6)
on conflict (slug) do nothing;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'rose-glow-face-serum', 'Rose Glow Face Serum', 'Lightweight serum with rose extract for daily glow. 30 ml.', c.id, 'HL-COS-001', 49900, 69900, 40, 150, true
  from public.categories c where c.slug = 'cosmetics'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/cosmetics.svg', 'Rose Glow Face Serum', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'kumkumadi-night-cream', 'Kumkumadi Night Cream', 'Ayurvedic night cream with saffron. 50 g.', c.id, 'HL-COS-002', 64900, 89900, 25, 120, false
  from public.categories c where c.slug = 'cosmetics'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/cosmetics.svg', 'Kumkumadi Night Cream', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'matte-liquid-lipstick', 'Matte Liquid Lipstick', 'Long-wear matte lipstick, transfer proof.', c.id, 'HL-COS-003', 34900, null, 60, 50, false
  from public.categories c where c.slug = 'cosmetics'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/cosmetics.svg', 'Matte Liquid Lipstick', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'block-print-cushion-cover-16x16', 'Block Print Cushion Cover 16x16', 'Hand block printed cotton cushion cover with hidden zip.', c.id, 'HL-CUS-004', 39900, 59900, 50, 200, true
  from public.categories c where c.slug = 'cushion-covers'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/cushion-covers.svg', 'Block Print Cushion Cover 16x16', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'velvet-embroidered-cushion-cover', 'Velvet Embroidered Cushion Cover', 'Soft velvet with zari embroidery. 18x18 inches.', c.id, 'HL-CUS-005', 54900, 79900, 30, 250, false
  from public.categories c where c.slug = 'cushion-covers'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/cushion-covers.svg', 'Velvet Embroidered Cushion Cover', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'jaipuri-razai-double', 'Jaipuri Razai Double', 'Light, warm cotton-filled Jaipuri quilt for double beds.', c.id, 'HL-BLA-006', 189900, 249900, 15, 1800, false
  from public.categories c where c.slug = 'blankets'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/blankets.svg', 'Jaipuri Razai Double', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'fleece-throw-blanket', 'Fleece Throw Blanket', 'Cosy fleece throw for sofa and travel. 50x60 inches.', c.id, 'HL-BLA-007', 89900, 129900, 20, 900, true
  from public.categories c where c.slug = 'blankets'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/blankets.svg', 'Fleece Throw Blanket', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'crochet-table-runner', 'Crochet Table Runner', 'Handmade cotton crochet table runner, 13x72 inches.', c.id, 'HL-CRO-008', 74900, null, 12, 300, false
  from public.categories c where c.slug = 'crochet'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/crochet.svg', 'Crochet Table Runner', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'crochet-baby-booties', 'Crochet Baby Booties', 'Soft handmade booties for 0-6 months.', c.id, 'HL-CRO-009', 29900, 39900, 25, 80, false
  from public.categories c where c.slug = 'crochet'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/crochet.svg', 'Crochet Baby Booties', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'brass-diya-set-of-4', 'Brass Diya Set of 4', 'Traditional brass diyas for pooja and festive decor.', c.id, 'HL-HAN-010', 59900, 79900, 30, 400, true
  from public.categories c where c.slug = 'handicrafts'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/handicrafts.svg', 'Brass Diya Set of 4', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'madhubani-painted-wall-plate', 'Madhubani Painted Wall Plate', 'Hand painted wooden wall plate, 10 inch.', c.id, 'HL-HAN-011', 89900, 119900, 10, 500, false
  from public.categories c where c.slug = 'handicrafts'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/handicrafts.svg', 'Madhubani Painted Wall Plate', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'oxidised-silver-jhumkas', 'Oxidised Silver Jhumkas', 'Lightweight oxidised jhumka earrings.', c.id, 'HL-JEW-012', 34900, 49900, 45, 40, false
  from public.categories c where c.slug = 'jewellery'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/jewellery.svg', 'Oxidised Silver Jhumkas', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'kundan-choker-set', 'Kundan Choker Set', 'Kundan choker necklace with matching earrings.', c.id, 'HL-JEW-013', 149900, 199900, 10, 150, true
  from public.categories c where c.slug = 'jewellery'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/jewellery.svg', 'Kundan Choker Set', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'kanjivaram-silk-saree', 'Kanjivaram Silk Saree', 'Pure zari Kanjivaram silk saree with blouse piece.', c.id, 'HL-SAR-014', 799900, 999900, 5, 900, false
  from public.categories c where c.slug = 'sarees'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/sarees.svg', 'Kanjivaram Silk Saree', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'chanderi-cotton-saree', 'Chanderi Cotton Saree', 'Lightweight Chanderi cotton silk saree for everyday elegance.', c.id, 'HL-SAR-015', 179900, 229900, 18, 600, false
  from public.categories c where c.slug = 'sarees'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/sarees.svg', 'Chanderi Cotton Saree', 0 from p;

with p as (
  insert into public.products (slug, name, description, category_id, sku, price_paise, mrp_paise, stock, weight_grams, is_featured)
  select 'banarasi-georgette-saree', 'Banarasi Georgette Saree', 'Banarasi georgette saree with woven border.', c.id, 'HL-SAR-016', 299900, 399900, 8, 700, true
  from public.categories c where c.slug = 'sarees'
  on conflict (slug) do nothing
  returning id
)
insert into public.product_images (product_id, url, alt, sort_order)
select id, '/samples/sarees.svg', 'Banarasi Georgette Saree', 0 from p;

-- Example of variants: this cushion cover comes in three colours.
insert into public.product_variants (product_id, name, sku, stock, sort_order)
select p.id, v.name, v.sku, v.stock, v.ord
from public.products p
cross join (values ('Indigo', 'HL-CUS-004-IND', 20, 0), ('Mustard', 'HL-CUS-004-MUS', 15, 1), ('Rust', 'HL-CUS-004-RUS', 15, 2)) as v(name, sku, stock, ord)
where p.slug = 'block-print-cushion-cover-16x16'
  and not exists (select 1 from public.product_variants pv where pv.product_id = p.id);
