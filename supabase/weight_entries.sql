-- Run this in the Supabase SQL Editor to create the weight_entries table.

create table if not exists public.weight_entries (
  id uuid primary key default gen_random_uuid(),
  lorry_no text not null,
  rst_no text not null unique,
  material text not null,
  first_weight numeric not null,
  second_weight numeric not null default 0,
  net_weight numeric not null default 0,
  broker text not null default '',
  entry_time timestamptz not null default now(),
  weight_charges numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists weight_entries_entry_time_idx
  on public.weight_entries (entry_time desc);

alter table public.weight_entries enable row level security;

create policy "Authenticated users can read weight_entries"
  on public.weight_entries
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert weight_entries"
  on public.weight_entries
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update weight_entries"
  on public.weight_entries
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete weight_entries"
  on public.weight_entries
  for delete
  to authenticated
  using (true);
