-- Profiles table: per-user display info and onboarding state
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text,
  phone        text,
  onboarded    boolean not null default false,
  password_set boolean not null default false,
  created_at   timestamptz default now()
);

alter table profiles enable row level security;

-- Users can read and update their own profile
create policy "profiles_select_own" on profiles
  for select using (id = auth.uid());

create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- Admins can do everything on profiles
create policy "profiles_admin_all" on profiles
  for all using (is_admin()) with check (is_admin());

-- Auto-create a profile row whenever a new auth user is created
create or replace function handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into profiles (id)
  values (NEW.id)
  on conflict (id) do nothing;
  return NEW;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Add contact/location fields to clients
alter table clients
  add column if not exists phone        text,
  add column if not exists address      text,
  add column if not exists site_address text,
  add column if not exists site_contact text;
