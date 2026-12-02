-- the receivers in the field (we only save a hash of their token)
create table public.gateways (
  id         varchar(64)  primary key,
  name       varchar(100) not null,
  token_hash varchar(64)  not null unique
);

-- each underground node belongs to a gateway
create table public.nodes (
  id             varchar(64)  primary key,
  gateway_id     varchar(64)  not null references public.gateways (id),
  name           varchar(100) not null,
  location_label varchar(100),
  depth_cm       integer
);

-- every sample a node sends ends up here
create table public.readings (
  id            bigint       generated always as identity primary key,
  node_id       varchar(64)  not null references public.nodes (id),
  measured_at   timestamptz  not null,
  moisture_pct  numeric(4,1),
  temperature_c numeric(4,1),
  ec_us_cm      integer,
  ph            numeric(4,2),
  n_mg_kg       integer,
  p_mg_kg       integer,
  k_mg_kg       integer,

  unique (node_id, measured_at) -- so retries don't double up
);

-- predictions from the AI model (stretch goal)
create table public.predictions (
  id            bigint       generated always as identity primary key,
  node_id       varchar(64)  not null references public.nodes (id),
  predicted_for timestamptz  not null,
  model_version varchar(64)  not null,
  moisture_pct  numeric(4,1),
  temperature_c numeric(4,1)
);
