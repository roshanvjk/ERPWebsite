-- Run this in the Supabase SQL Editor to add approval_status, phone_number, and role to public.profiles.

alter table public.profiles
  add column if not exists phone_number text not null default '',
  add column if not exists approval_status text not null default 'Approved'
    check (approval_status in ('Pending', 'Approved', 'Rejected')),
  add column if not exists role text not null default 'user'
    check (role in ('admin', 'user'));

-- To promote your main administrator account, run:
-- update public.profiles set role = 'admin', approval_status = 'Approved' where email = 'your-admin@email.com';
