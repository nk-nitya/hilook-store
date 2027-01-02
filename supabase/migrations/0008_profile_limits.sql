-- Extra locks on customer profiles.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Safe to run more than once, and safe to run before or after the website update.

-- ---------------------------------------------------------------------
-- 1. Customers can only write the profile boxes the website shows them.
--    "role" (customer or admin) was already protected by a check. Now they
--    have no permission to write it at all. Make someone an admin here in
--    the SQL Editor, as before.
-- ---------------------------------------------------------------------
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, phone, username, avatar_url, email, updated_at) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- 2. The website limits how long these can be. Now the database does too,
--    for anyone who tries to go around the website.
--    "not valid" = rows that are already saved are left alone.
-- ---------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_text_length;
alter table public.profiles add constraint profiles_text_length check (
  char_length(coalesce(full_name, '')) <= 100
  and char_length(coalesce(phone, '')) <= 20
  and char_length(coalesce(email, '')) <= 255
) not valid;

notify pgrst, 'reload schema';
