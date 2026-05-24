create table if not exists inquiries (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  company      text not null,
  email        text not null,
  phone        text,
  service_type text,
  message      text not null,
  created_at   timestamptz not null default now()
);

-- Only service role / admins can read inquiries; inserts come via service client in the API route
alter table inquiries enable row level security;

create policy "inquiries_admin_all" on inquiries
  for all using (is_admin()) with check (is_admin());
