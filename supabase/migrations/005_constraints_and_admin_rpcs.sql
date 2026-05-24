do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'client_users_role_check'
  ) then
    alter table client_users
      add constraint client_users_role_check
      check (role in ('admin', 'viewer'));
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'action_items_priority_check'
  ) then
    alter table action_items
      add constraint action_items_priority_check
      check (priority in ('low', 'medium', 'high'));
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'action_items_status_check'
  ) then
    alter table action_items
      add constraint action_items_status_check
      check (status in ('open', 'in_progress', 'resolved'));
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'annotations_x_pct_range_check'
  ) then
    alter table annotations
      add constraint annotations_x_pct_range_check
      check (x_pct >= 0 and x_pct <= 100);
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'annotations_y_pct_range_check'
  ) then
    alter table annotations
      add constraint annotations_y_pct_range_check
      check (y_pct >= 0 and y_pct <= 100);
  end if;
end
$$;

create or replace function validate_action_item_annotation()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_annotation_flight_id uuid;
begin
  if new.annotation_id is null then
    return new;
  end if;

  select m.flight_id
  into v_annotation_flight_id
  from annotations a
  join maps m on m.id = a.map_id
  where a.id = new.annotation_id;

  if v_annotation_flight_id is null then
    raise exception 'Annotation % does not exist.', new.annotation_id;
  end if;

  if v_annotation_flight_id <> new.flight_id then
    raise exception 'Annotation % does not belong to flight %.', new.annotation_id, new.flight_id;
  end if;

  return new;
end;
$$;

drop trigger if exists action_items_validate_annotation on action_items;

create trigger action_items_validate_annotation
  before insert or update on action_items
  for each row
  execute function validate_action_item_annotation();

drop function if exists admin_link_user_to_client(uuid, uuid, text, text, text);

create or replace function admin_link_user_to_client(
  p_user_id uuid,
  p_client_id uuid,
  p_role text default 'viewer',
  p_full_name text default null,
  p_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_membership_id uuid;
  v_membership_role text;
  v_status text := 'created';
begin
  if not is_admin() then
    raise exception 'Not authorized';
  end if;

  if p_role not in ('admin', 'viewer') then
    raise exception 'Invalid role %', p_role;
  end if;

  perform 1 from clients where id = p_client_id;
  if not found then
    raise exception 'Client % does not exist.', p_client_id;
  end if;

  insert into profiles (id, full_name, phone)
  values (
    p_user_id,
    nullif(trim(coalesce(p_full_name, '')), ''),
    nullif(trim(coalesce(p_phone, '')), '')
  )
  on conflict (id) do update
    set full_name = coalesce(excluded.full_name, profiles.full_name),
        phone = coalesce(excluded.phone, profiles.phone);

  insert into client_users (user_id, client_id, role)
  values (p_user_id, p_client_id, p_role)
  on conflict (user_id, client_id) do nothing
  returning id, role into v_membership_id, v_membership_role;

  if v_membership_id is null then
    v_status := 'already_exists';
    select id, role
    into v_membership_id, v_membership_role
    from client_users
    where user_id = p_user_id
      and client_id = p_client_id;
  end if;

  return jsonb_build_object(
    'status', v_status,
    'membership_id', v_membership_id,
    'role', v_membership_role
  );
end;
$$;

drop function if exists admin_create_client_with_primary_contact(text, text, text, text, text, text, uuid, text, text);

create or replace function admin_create_client_with_primary_contact(
  p_company text,
  p_slug_base text,
  p_phone text default null,
  p_address text default null,
  p_site_address text default null,
  p_site_contact text default null,
  p_contact_user_id uuid default null,
  p_contact_name text default null,
  p_contact_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt integer;
  v_candidate_slug text;
  v_client_id uuid;
begin
  if not is_admin() then
    raise exception 'Not authorized';
  end if;

  if nullif(trim(coalesce(p_company, '')), '') is null then
    raise exception 'Company name is required.';
  end if;

  if nullif(trim(coalesce(p_slug_base, '')), '') is null then
    raise exception 'Slug is required.';
  end if;

  for v_attempt in 0..9 loop
    v_candidate_slug := case
      when v_attempt = 0 then trim(coalesce(p_slug_base, ''))
      else trim(coalesce(p_slug_base, '')) || '-' || v_attempt
    end;

    begin
      insert into clients (
        name,
        slug,
        phone,
        address,
        site_address,
        site_contact
      )
      values (
        trim(coalesce(p_company, '')),
        v_candidate_slug,
        nullif(trim(coalesce(p_phone, '')), ''),
        nullif(trim(coalesce(p_address, '')), ''),
        nullif(trim(coalesce(p_site_address, '')), ''),
        nullif(trim(coalesce(p_site_contact, '')), '')
      )
      returning id into v_client_id;

      exit;
    exception
      when unique_violation then
        if v_attempt = 9 then
          raise exception 'Could not generate a unique slug. Try a different company name.';
        end if;
    end;
  end loop;

  if p_contact_user_id is not null then
    perform admin_link_user_to_client(
      p_contact_user_id,
      v_client_id,
      'viewer',
      p_contact_name,
      p_contact_phone
    );
  end if;

  return jsonb_build_object(
    'client_id', v_client_id,
    'client_slug', v_candidate_slug
  );
end;
$$;

drop function if exists add_client_user_by_email(text, uuid);

create or replace function add_client_user_by_email(
  p_email text,
  p_client_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  if not is_admin() then
    raise exception 'Not authorized';
  end if;

  select id
  into v_user_id
  from auth.users
  where lower(email) = lower(trim(coalesce(p_email, '')))
  limit 1;

  if v_user_id is null then
    raise exception 'No user found with email %. Ask them to log in with a magic link first, then add them here.', p_email;
  end if;

  return admin_link_user_to_client(v_user_id, p_client_id, 'viewer', null, null);
end;
$$;
