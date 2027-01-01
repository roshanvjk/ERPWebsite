-- Run this in the Supabase SQL Editor to create employees and salary_entries tables.

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  employee_no text not null unique,
  employee_name text not null,
  phone_number text not null default '',
  address text not null default '',
  joining_date date not null,
  job_type text not null,
  salary_type text not null check (salary_type in ('Weekly', 'Monthly', 'Daily')),
  salary_amount numeric not null check (salary_amount >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists employees_name_idx
  on public.employees (employee_name);

alter table public.employees enable row level security;

create policy "Authenticated users can read employees"
  on public.employees
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert employees"
  on public.employees
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update employees"
  on public.employees
  for update
  to authenticated
  using (true)
  with check (true);

create table if not exists public.salary_entries (
  id uuid primary key default gen_random_uuid(),
  payment_date date not null,
  employee_id uuid not null references public.employees(id) on delete restrict,
  entry_kind text not null default 'Salary' check (entry_kind in ('Salary', 'Advance')),
  salary_period text not null,
  amount_payable numeric not null check (amount_payable >= 0),
  advance_deduction numeric not null default 0 check (advance_deduction >= 0),
  other_deductions numeric not null default 0 check (other_deductions >= 0),
  net_salary numeric not null,
  payment_method text not null check (payment_method in ('Cash', 'Bank Transfer', 'UPI', 'Cheque')),
  payment_status text not null check (payment_status in ('Paid', 'Pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists salary_entries_date_idx
  on public.salary_entries (payment_date desc);

create index if not exists salary_entries_employee_idx
  on public.salary_entries (employee_id);

alter table public.salary_entries enable row level security;

create policy "Authenticated users can read salary_entries"
  on public.salary_entries
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert salary_entries"
  on public.salary_entries
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update salary_entries"
  on public.salary_entries
  for update
  to authenticated
  using (true)
  with check (true);
