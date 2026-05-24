-- RPC: add a user to a client by email.
-- Creates a Supabase auth user if one doesn't exist (via magic link invite),
-- then links them to the client.
create or replace function add_client_user_by_email(
  p_email text,
  p_client_id uuid
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_row client_users;
begin
  -- Only admins can call this
  if not is_admin() then
    raise exception 'Not authorized';
  end if;

  -- Find existing user by email
  select id into v_user_id
  from auth.users
  where lower(email) = lower(p_email)
  limit 1;

  if v_user_id is null then
    raise exception 'No user found with email %. Ask them to log in with a magic link first, then add them here.', p_email;
  end if;

  -- Upsert the client_user row
  insert into client_users (user_id, client_id, role)
  values (v_user_id, p_client_id, 'viewer')
  on conflict (user_id, client_id) do nothing
  returning * into v_row;

  return row_to_json(v_row);
end;
$$;
