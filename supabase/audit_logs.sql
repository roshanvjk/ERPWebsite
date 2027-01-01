-- Run this in the Supabase SQL Editor to create the audit_logs table.

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  activity_time timestamptz not null default now(),
  module_name text not null,
  record_id text not null default '',
  action_type text not null,
  description text not null,
  previous_value jsonb,
  updated_value jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_time_idx
  on public.audit_logs (activity_time desc);

create index if not exists audit_logs_module_idx
  on public.audit_logs (module_name);

alter table public.audit_logs enable row level security;

create policy "Authenticated users can read audit_logs"
  on public.audit_logs
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert audit_logs"
  on public.audit_logs
  for insert
  to authenticated
  with check (true);
