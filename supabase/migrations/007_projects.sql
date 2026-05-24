-- Projects table (Client → Projects → Flights hierarchy)
-- A project represents a job site / engagement for a client.
create table projects (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references clients(id) on delete cascade,
  name         text not null,
  site_address text,
  site_contact text,
  notes        text,
  created_at   timestamptz not null default now()
);

alter table projects enable row level security;

-- Client portal users can see projects that belong to their client
create policy "projects_select" on projects
  for select using (client_id in (select get_my_client_ids()));

-- Admins can do everything
create policy "projects_admin_all" on projects
  for all using (is_admin()) with check (is_admin());

-- Add project_id to flights
alter table flights
  add column project_id uuid references projects(id) on delete cascade;

-- Migrate any existing flights: create one default project per client and link flights to it
do $$
declare
  r            record;
  v_project_id uuid;
begin
  for r in
    select distinct f.client_id, c.name as client_name
    from   flights f
    join   clients c on c.id = f.client_id
  loop
    insert into projects (client_id, name)
    values (r.client_id, r.client_name || ' – Default Project')
    returning id into v_project_id;

    update flights
    set    project_id = v_project_id
    where  client_id  = r.client_id;
  end loop;
end;
$$;

-- Drop all policies that reference flights.client_id before dropping the column
drop policy if exists "flights_select"       on flights;
drop policy if exists "maps_select"          on maps;
drop policy if exists "annotations_select"   on annotations;
drop policy if exists "action_items_select"  on action_items;

-- Now safe to drop the redundant column
-- (client is now derived via flights.project_id → projects.client_id)
alter table flights drop column client_id;

-- Recreate all four select policies using the new hierarchy

create policy "flights_select" on flights
  for select using (
    project_id in (
      select id from projects
      where client_id in (select get_my_client_ids())
    )
  );

create policy "maps_select" on maps
  for select using (
    flight_id in (
      select f.id from flights f
      join projects p on p.id = f.project_id
      where p.client_id in (select get_my_client_ids())
    )
  );

create policy "annotations_select" on annotations
  for select using (
    map_id in (
      select m.id from maps m
      join flights f on f.id = m.flight_id
      join projects p on p.id = f.project_id
      where p.client_id in (select get_my_client_ids())
    )
  );

create policy "action_items_select" on action_items
  for select using (
    flight_id in (
      select f.id from flights f
      join projects p on p.id = f.project_id
      where p.client_id in (select get_my_client_ids())
    )
  );
