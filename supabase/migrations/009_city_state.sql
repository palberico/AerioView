-- Add city/state to clients (company address)
alter table clients
  add column if not exists city  text,
  add column if not exists state text;

-- Add site_city/site_state to projects (job site address)
alter table projects
  add column if not exists site_city  text,
  add column if not exists site_state text;
