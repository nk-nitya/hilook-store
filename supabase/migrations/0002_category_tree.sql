-- Lets a category sit inside another one (for example Cushion Covers inside
-- Home Furnishing). Run this once in the Supabase SQL Editor, then run
-- supabase/seed.sql to load the new catalogue.

alter table public.categories
  add column if not exists parent_id uuid references public.categories (id) on delete set null;

create index if not exists categories_parent_id_idx on public.categories (parent_id);

-- A category cannot be its own parent.
alter table public.categories drop constraint if exists categories_parent_not_self;
alter table public.categories add constraint categories_parent_not_self check (parent_id is null or parent_id <> id);
