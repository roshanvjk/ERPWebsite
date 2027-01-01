-- Run this in the Supabase SQL Editor to create the roasting_drying_entries table.

create table if not exists public.roasting_drying_entries (
  id uuid primary key default gen_random_uuid(),
  processing_date date not null,
  processed_quantity numeric not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists roasting_drying_entries_date_idx
  on public.roasting_drying_entries (processing_date desc);

alter table public.roasting_drying_entries enable row level security;

create policy "Authenticated users can read roasting_drying_entries"
  on public.roasting_drying_entries
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert roasting_drying_entries"
  on public.roasting_drying_entries
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update roasting_drying_entries"
  on public.roasting_drying_entries
  for update
  to authenticated
  using (true)
  with check (true);
