-- Run this in the Supabase SQL Editor to create the expenses table.

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_no text not null unique,
  expense_date date not null,
  category text not null,
  description text not null,
  amount numeric not null check (amount > 0),
  payment_method text not null check (payment_method in ('Cash', 'Bank Transfer', 'UPI', 'Cheque')),
  paid_to text not null,
  reference_no text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists expenses_date_idx
  on public.expenses (expense_date desc);

create index if not exists expenses_category_idx
  on public.expenses (category);

alter table public.expenses enable row level security;

create policy "Authenticated users can read expenses"
  on public.expenses
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert expenses"
  on public.expenses
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update expenses"
  on public.expenses
  for update
  to authenticated
  using (true)
  with check (true);
