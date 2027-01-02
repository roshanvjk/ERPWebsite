-- Run this in the Supabase SQL Editor to create the neft_forms table.

create table if not exists public.neft_forms (
  id uuid primary key default gen_random_uuid(),
  form_no text not null unique,
  form_date text not null default '',
  branch_name text not null default '',
  pan_no text not null default '',
  amount_numeric text not null default '',
  amount_words text not null default '',
  payment_mode text not null default '',
  applicant_account_no text not null default '',
  cheque_no text not null default '',
  cheque_date text not null default '',
  remitter_name text not null default '',
  applicant_address text not null default '',
  applicant_mobile text not null default '',
  beneficiary_name text not null default '',
  beneficiary_account_no text not null default '',
  beneficiary_bank_name text not null default '',
  ifsc_code text not null default '',
  beneficiary_branch_address text not null default '',
  sender_to_receiver text not null default '',
  primary_applicant_name text not null default '',
  joint_applicant_1_name text not null default '',
  joint_applicant_2_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists neft_forms_created_at_idx
  on public.neft_forms (created_at desc);

alter table public.neft_forms enable row level security;

create policy "Authenticated users can read neft_forms"
  on public.neft_forms
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert neft_forms"
  on public.neft_forms
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update neft_forms"
  on public.neft_forms
  for update
  to authenticated
  using (true)
  with check (true);
