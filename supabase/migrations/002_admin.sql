-- Admin users (contractor accounts that can manage everything)
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table admins enable row level security;

create policy "admins_select_own" on admins
  for select using (user_id = auth.uid());

-- Helper: is the current user an admin?
create or replace function is_admin()
returns boolean language sql security definer as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Admins can do everything on all tables
create policy "clients_admin_all" on clients
  for all using (is_admin()) with check (is_admin());

create policy "client_users_admin_all" on client_users
  for all using (is_admin()) with check (is_admin());

create policy "flights_admin_all" on flights
  for all using (is_admin()) with check (is_admin());

create policy "maps_admin_all" on maps
  for all using (is_admin()) with check (is_admin());

create policy "annotations_admin_all" on annotations
  for all using (is_admin()) with check (is_admin());

create policy "action_items_admin_all" on action_items
  for all using (is_admin()) with check (is_admin());

-- Storage: create the maps bucket (run this separately in Storage dashboard
-- or via Supabase CLI — SQL alone cannot create buckets)
-- Bucket name: maps, public: true
