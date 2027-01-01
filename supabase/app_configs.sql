-- Run this in the Supabase SQL Editor to create the app_configs table.

create table if not exists public.app_configs (
  id uuid primary key default gen_random_uuid(),
  screen_name text not null unique,
  value jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.app_configs enable row level security;

create policy "Authenticated users can read app_configs"
  on public.app_configs
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert app_configs"
  on public.app_configs
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update app_configs"
  on public.app_configs
  for update
  to authenticated
  using (true)
  with check (true);

insert into public.app_configs (screen_name, value)
values (
  'material',
  '["முள்ளுவாடி", "வெள்ளை தாய்லாந்து", "கருப்பு தாய்லாந்து", "வெள்ளைரோஸ்", "VK"]'::jsonb
)
on conflict (screen_name) do nothing;
