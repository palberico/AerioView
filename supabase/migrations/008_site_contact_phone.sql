-- Split site_contact into name + phone on both clients and projects
alter table clients
  add column if not exists site_contact_phone text;

alter table projects
  add column if not exists site_contact_phone text;
