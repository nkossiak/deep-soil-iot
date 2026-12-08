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

-- illustrative locations for the local map, replace with installation coordinates
update public.nodes set latitude = p.lat, longitude = p.lng
from (values
  ('soil-001', 46.7470, -117.0700),
  ('soil-002', 46.7460, -117.0677),
  ('soil-003', 46.7471, -117.0655),
  ('soil-004', 46.7465, -117.0685),
  ('soil-005', 46.7457, -117.0665)
) as p (id, lat, lng)
where nodes.id = p.id;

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

-- a week of hourly readings for the dashboard, times count back from when the seed runs
-- node 4 is a few hours behind and node 5 two days behind so the status colors show up
insert into public.readings (node_id, measured_at, moisture_pct, temperature_c, ec_us_cm, ph, n_mg_kg, p_mg_kg, k_mg_kg)
select
  n.id,
  now() - make_interval(mins => n.behind) - make_interval(hours => h),
  round((n.moisture + h / 24.0 * 0.38 + sin(h / 24.0 * 2.2) * 0.45)::numeric, 1),
  round((n.temp + sin(h / 24.0 * 6.28) * 0.55 - h / 24.0 * 0.04)::numeric, 1),
  n.ec + round(sin(h * 0.1) * 8)::int,
  n.ph, n.n, n.p, n.k
from (values
  ('soil-001',   12, 23.4, 12.1, 410, 6.8,  21, 14, 180),
  ('soil-002',   18, 27.2, 12.6, 435, 6.7,  24, 16, 195),
  ('soil-003',   25, 30.1, 11.8, 398, 6.9,  20, 13, 176),
  ('soil-004',  240, 28.6, 11.3, 460, null, 23, 15, 188),
  ('soil-005', 2880, 31.5, 10.7, 425, 6.8,  22, 14, 184)
) as n (id, behind, moisture, temp, ec, ph, n, p, k),
generate_series(0, 167) as h;

-- example predictions a day out, made up by hand and not from any model
insert into public.predictions (node_id, predicted_for, model_version, moisture_pct, temperature_c)
select id, date_trunc('hour', now()) + interval '24 hours', 'example', moisture, temp
from (values
  ('soil-001', 22.1, 12.5),
  ('soil-002', 25.9, 13.0),
  ('soil-003', 28.8, 12.2),
  ('soil-004', 27.3, 11.7),
  ('soil-005', 30.2, 11.1)
) as p (id, moisture, temp);
