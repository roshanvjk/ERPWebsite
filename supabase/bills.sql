-- Run this in the Supabase SQL Editor to create the bills table.

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  bill_no text not null unique,
  weight_entry_id uuid references public.weight_entries(id) on delete set null,
  party_id uuid not null references public.parties(id) on delete restrict,
  bill_date timestamptz not null default now(),
  lorry_number text not null,
  material text not null,
  first_weight numeric not null,
  last_weight numeric not null,
  gross_weight numeric not null,
  sand_deduction numeric not null,
  sand_reduced_weight numeric not null,
  point_rate numeric not null,
  points jsonb,
  items jsonb,
  point1 numeric,
  point2 numeric,
  point3 numeric,
  average_point numeric not null,
  point_value numeric not null,
  push_wages_deduction numeric not null,
  after_push_wages numeric not null,
  weight_wages_deduction numeric not null,
  after_weight_wages numeric not null,
  commission numeric not null,
  total_amount numeric not null,
  bags numeric not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bills_bill_date_idx
  on public.bills (bill_date desc);

create index if not exists bills_party_id_idx
  on public.bills (party_id);

alter table public.bills enable row level security;

create policy "Authenticated users can read bills"
  on public.bills
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert bills"
  on public.bills
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update bills"
  on public.bills
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete bills"
  on public.bills
  for delete
  to authenticated
  using (true);
