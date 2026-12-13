-- Usernames, profile photos and phone login.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Safe to run more than once.

-- ---------------------------------------------------------------------
-- New profile details
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists date_of_birth date;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- 3 to 20 characters: small letters, numbers, dot and underscore.
alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9](?:[a-z0-9._]{1,18})[a-z0-9]$');

-- No two people can have the same username (ignoring capitals).
create unique index if not exists profiles_username_key on public.profiles (lower(username));

alter table public.profiles drop constraint if exists profiles_avatar_url_length;
alter table public.profiles add constraint profiles_avatar_url_length
  check (avatar_url is null or char_length(avatar_url) <= 1000);

-- New sign-ups by mobile number have no email, so keep their number too.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, phone)
  values (new.id, new.email, nullif(right(regexp_replace(coalesce(new.phone, ''), '\D', '', 'g'), 10), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Is this username free? Used by the sign-up and profile forms.
create or replace function public.username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles
    where lower(username) = lower(trim(candidate))
      and id is distinct from (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------
-- Profile photos: anyone can view, each person manages only their own
-- folder (avatars/<their user id>/...). Max 2 MB.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Users list own avatar" on storage.objects;
drop policy if exists "Users upload own avatar" on storage.objects;
drop policy if exists "Users update own avatar" on storage.objects;
drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users list own avatar" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users upload own avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users update own avatar" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users delete own avatar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------
-- Permissions (this Supabase project does not grant them automatically)
-- ---------------------------------------------------------------------
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant execute on function public.username_available(text) to anon, authenticated;

notify pgrst, 'reload schema';
