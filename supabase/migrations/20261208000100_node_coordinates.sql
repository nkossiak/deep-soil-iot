alter table public.nodes
  add column latitude double precision,
  add column longitude double precision,
  add constraint nodes_latitude_range check (latitude between -90 and 90),
  add constraint nodes_longitude_range check (longitude between -180 and 180),
  add constraint nodes_coordinate_pair check ((latitude is null) = (longitude is null));
