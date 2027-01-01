-- Run this in the Supabase SQL Editor to create the thippi_dispatches table.

create table if not exists public.thippi_dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_date date not null,
  andar text not null,
  lorry_number text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists thippi_dispatches_date_idx
  on public.thippi_dispatches (dispatch_date desc);

alter table public.thippi_dispatches enable row level security;

create policy "Authenticated users can read thippi_dispatches"
  on public.thippi_dispatches
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert thippi_dispatches"
  on public.thippi_dispatches
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update thippi_dispatches"
  on public.thippi_dispatches
  for update
  to authenticated
  using (true)
  with check (true);
