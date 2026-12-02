-- fake data for local testing only
-- test tokens: local-dev-token-gateway-a / local-dev-token-gateway-b

insert into public.gateways (id, name, token_hash) values
  ('gateway-a', 'Gateway A', '90f15deb3ff8bdd306172a2a5f00f81b98f1729d41ff7d7cbdeab17442853520'),
  ('gateway-b', 'Gateway B', '7461d749b2dc2c49563a9a6e463e1bc0e872d8c7a98c126a3b65f960819d9887');

insert into public.nodes (id, gateway_id, name, location_label, depth_cm) values
  ('soil-001', 'gateway-a', 'Node 1', 'West plot',    30),
  ('soil-002', 'gateway-a', 'Node 2', 'Central plot', 30),
  ('soil-003', 'gateway-a', 'Node 3', 'East plot',    30),
  ('soil-004', 'gateway-a', 'Node 4', 'Central plot', 60),
  ('soil-005', 'gateway-b', 'Node 5', 'East plot',    90);
