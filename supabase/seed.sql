-- fake data for local testing only
-- test tokens: local-dev-token-gateway-a / local-dev-token-gateway-b
-- test accounts all use the password local-test-password

insert into public.gateways (id, name, token_hash) values
  ('gateway-a', 'Gateway A', '90f15deb3ff8bdd306172a2a5f00f81b98f1729d41ff7d7cbdeab17442853520'),
  ('gateway-b', 'Gateway B', '7461d749b2dc2c49563a9a6e463e1bc0e872d8c7a98c126a3b65f960819d9887');

insert into public.nodes (id, gateway_id, name, location_label, depth_cm) values
  ('soil-001', 'gateway-a', 'Node 1', 'West plot',    30),
  ('soil-002', 'gateway-a', 'Node 2', 'Central plot', 30),
  ('soil-003', 'gateway-a', 'Node 3', 'East plot',    30),
  ('soil-004', 'gateway-a', 'Node 4', 'Central plot', 60),
  ('soil-005', 'gateway-b', 'Node 5', 'East plot',    90);

-- test accounts for each access case (listed in docs/setup.md)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('local-test-password', extensions.gen_salt('bf')), now(),
  app_meta, '{}', now(), now(), '', '', '', ''
from (values
  ('00000000-0000-0000-0000-0000000000a1'::uuid, 'admin@example.com',  '{"provider": "email", "providers": ["email"], "role": "admin"}'::jsonb),
  ('00000000-0000-0000-0000-0000000000f1'::uuid, 'farmer@example.com', '{"provider": "email", "providers": ["email"]}'::jsonb),
  ('00000000-0000-0000-0000-0000000000f2'::uuid, 'newbie@example.com', '{"provider": "email", "providers": ["email"]}'::jsonb)
) as accounts (id, email, app_meta);

-- supabase auth needs a matching identity row to allow password sign-in
insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now()
from auth.users
where email like '%@example.com';

insert into public.node_access (user_id, node_id) values
  ('00000000-0000-0000-0000-0000000000f1', 'soil-001'),
  ('00000000-0000-0000-0000-0000000000f1', 'soil-002'),
  ('00000000-0000-0000-0000-0000000000f1', 'soil-003');
