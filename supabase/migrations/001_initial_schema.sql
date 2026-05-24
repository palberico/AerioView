-- Enable PostGIS extension
create extension if not exists postgis;

-- Clients table (one row per HOA or construction company)
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  logo_url text,
  created_at timestamptz default now()
);

-- Link Supabase auth users to clients
create table client_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  client_id uuid references clients(id) on delete cascade not null,
  role text not null default 'viewer', -- 'admin' | 'viewer'
  created_at timestamptz default now(),
  unique(user_id, client_id)
);

-- Drone flights
create table flights (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade not null,
  name text not null,
  flight_date date not null,
  location_name text,
  center_lng double precision,
  center_lat double precision,
  notes text,
  created_at timestamptz default now()
);

-- Annotated maps per flight
create table maps (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid references flights(id) on delete cascade not null,
  title text not null,
  storage_path text not null, -- Supabase Storage path to the map image
  thumbnail_path text,
  created_at timestamptz default now()
);

-- Map annotations (points of interest)
create table annotations (
  id uuid primary key default gen_random_uuid(),
  map_id uuid references maps(id) on delete cascade not null,
  label text not null,
  description text,
  x_pct double precision not null, -- 0-100 percentage from left
  y_pct double precision not null, -- 0-100 percentage from top
  color text default '#ef4444',
  created_at timestamptz default now()
);

-- Flagged action items
create table action_items (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid references flights(id) on delete cascade not null,
  annotation_id uuid references annotations(id) on delete set null,
  title text not null,
  description text,
  priority text not null default 'medium', -- 'low' | 'medium' | 'high'
  status text not null default 'open',     -- 'open' | 'in_progress' | 'resolved'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS policies
alter table clients enable row level security;
alter table client_users enable row level security;
alter table flights enable row level security;
alter table maps enable row level security;
alter table annotations enable row level security;
alter table action_items enable row level security;

-- Helper function: get client IDs for current user
create or replace function get_my_client_ids()
returns setof uuid language sql security definer as $$
  select client_id from client_users where user_id = auth.uid();
$$;

-- Clients: visible if user belongs to client
create policy "clients_select" on clients
  for select using (id in (select get_my_client_ids()));

-- Client users: can see own membership
create policy "client_users_select" on client_users
  for select using (user_id = auth.uid());

-- Flights: visible if user belongs to client
create policy "flights_select" on flights
  for select using (client_id in (select get_my_client_ids()));

-- Maps: visible via flight -> client membership
create policy "maps_select" on maps
  for select using (
    flight_id in (
      select id from flights where client_id in (select get_my_client_ids())
    )
  );

-- Annotations: visible via map -> flight -> client
create policy "annotations_select" on annotations
  for select using (
    map_id in (
      select m.id from maps m
      join flights f on f.id = m.flight_id
      where f.client_id in (select get_my_client_ids())
    )
  );

-- Action items: visible via flight -> client
create policy "action_items_select" on action_items
  for select using (
    flight_id in (
      select id from flights where client_id in (select get_my_client_ids())
    )
  );
