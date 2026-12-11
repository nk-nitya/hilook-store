-- =====================================================================
-- WhatsApp chatbot: conversations, messages, support tickets and
-- WhatsApp orders. Run this whole file once in Supabase:
-- SQL Editor -> New query -> paste -> Run. Safe to run after 0001_init.sql.
-- =====================================================================

-- Orders can now also come from WhatsApp. WhatsApp shoppers may skip email.
alter table public.orders alter column email drop not null;
alter table public.orders
  add column if not exists source text not null default 'website'
    check (source in ('website', 'whatsapp')),
  add column if not exists whatsapp_wa_id text,
  add column if not exists razorpay_payment_link_id text unique,
  add column if not exists razorpay_payment_link_url text;

-- One row per WhatsApp number that has messaged the shop.
create table if not exists public.whatsapp_contacts (
  wa_id text primary key,                      -- e.g. 919876543210
  profile_name text,
  bot_state jsonb not null default '{}'::jsonb, -- where the customer is in the bot menu
  human_mode boolean not null default false,   -- true = bot is quiet, a person replies
  needs_reply boolean not null default false,  -- shows as "Needs reply" in /admin
  saved_address jsonb,
  last_inbound_at timestamptz,                 -- free replies are allowed for 24h after this
  last_message_at timestamptz not null default now(),
  last_message_preview text,
  created_at timestamptz not null default now()
);
create index if not exists whatsapp_contacts_recent_idx
  on public.whatsapp_contacts (needs_reply desc, last_message_at desc);

create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  wa_id text not null references public.whatsapp_contacts (wa_id) on delete cascade,
  direction text not null check (direction in ('in', 'out')),
  sent_by text not null check (sent_by in ('customer', 'bot', 'admin')),
  wa_message_id text unique,
  kind text not null default 'text',
  body text not null default '',
  status text,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists whatsapp_messages_chat_idx
  on public.whatsapp_messages (wa_id, created_at desc);

create sequence if not exists public.ticket_number_seq start 1001;

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique
    default ('TK' || nextval('public.ticket_number_seq')::text),
  wa_id text references public.whatsapp_contacts (wa_id) on delete set null,
  customer_name text,
  phone text,
  message text not null check (char_length(message) between 1 and 4000),
  order_number text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists support_tickets_status_idx
  on public.support_tickets (status, created_at desc);

drop trigger if exists support_tickets_touch on public.support_tickets;
create trigger support_tickets_touch before update on public.support_tickets
  for each row execute function public.touch_updated_at();

-- Only admins can see these from the browser. The WhatsApp webhook uses
-- the secret key on the server.
alter table public.whatsapp_contacts enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.support_tickets enable row level security;

drop policy if exists "Admins manage whatsapp contacts" on public.whatsapp_contacts;
create policy "Admins manage whatsapp contacts" on public.whatsapp_contacts
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read whatsapp messages" on public.whatsapp_messages;
create policy "Admins read whatsapp messages" on public.whatsapp_messages
  for select using (public.is_admin());

drop policy if exists "Admins manage tickets" on public.support_tickets;
create policy "Admins manage tickets" on public.support_tickets
  for all using (public.is_admin()) with check (public.is_admin());
