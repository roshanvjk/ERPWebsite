-- Run this in the Supabase SQL Editor to create the parties table.

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  party_name text not null,
  company_name text not null default '',
  contact_person text not null default '',
  mobile_number text not null default '',
  alternate_phone text not null default '',
  whatsapp_number text not null default '',
  email text not null default '',
  full_address text not null default '',
  street text not null default '',
  area_village text not null default '',
  city text not null default '',
  district text not null default '',
  state text not null default '',
  country text not null default 'India',
  pin_code text not null default '',
  gst_number text not null default '',
  pan_number text not null default '',
  bank_account_holder text not null default '',
  bank_account_number text not null default '',
  bank_name text not null default '',
  branch_name text not null default '',
  ifsc_code text not null default '',
  upi_id text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists parties_party_name_idx
  on public.parties (party_name);

alter table public.parties enable row level security;

create policy "Authenticated users can read parties"
  on public.parties
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert parties"
  on public.parties
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update parties"
  on public.parties
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete parties"
  on public.parties
  for delete
  to authenticated
  using (true);
