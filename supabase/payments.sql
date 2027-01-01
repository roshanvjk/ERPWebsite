-- Run this in the Supabase SQL Editor to create the payments table.

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_no text not null unique,
  payment_date date not null,
  party_id uuid not null references public.parties(id) on delete restrict,
  payment_type text not null check (payment_type in ('Received', 'Paid')),
  amount numeric not null check (amount > 0),
  payment_method text not null check (payment_method in ('Cash', 'Bank Transfer', 'UPI', 'Cheque')),
  transaction_ref text not null default '',
  reference_type text not null default 'Other',
  reference_no text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_date_idx
  on public.payments (payment_date desc);

create index if not exists payments_party_id_idx
  on public.payments (party_id);

create unique index if not exists payments_unique_tx_ref_idx
  on public.payments (party_id, transaction_ref)
  where transaction_ref <> '';

alter table public.payments enable row level security;

create policy "Authenticated users can read payments"
  on public.payments
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert payments"
  on public.payments
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update payments"
  on public.payments
  for update
  to authenticated
  using (true)
  with check (true);
