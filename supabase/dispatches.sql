-- Run this in the Supabase SQL Editor to create the dispatches table.

create table if not exists public.dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_date date not null,
  party_id uuid not null references public.parties(id) on delete restrict,
  product_name text not null,
  number_of_bags numeric not null,
  bag_weight numeric not null,
  total_quantity numeric not null,
  lorry_number text not null,
  driver_name text not null default '',
  destination text not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dispatches_date_idx
  on public.dispatches (dispatch_date desc);

create index if not exists dispatches_party_id_idx
  on public.dispatches (party_id);

alter table public.dispatches enable row level security;

create policy "Authenticated users can read dispatches"
  on public.dispatches
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert dispatches"
  on public.dispatches
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update dispatches"
  on public.dispatches
  for update
  to authenticated
  using (true)
  with check (true);
