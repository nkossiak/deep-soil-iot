-- which user gets to see which node
create table public.node_access (
  user_id uuid        not null references auth.users (id) on delete cascade,
  node_id varchar(64) not null references public.nodes (id) on delete cascade,
  primary key (user_id, node_id)
);

alter table public.node_access enable row level security;

-- admin role lives in app_metadata, users can't set it themselves
create function public.is_admin() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false)
$$;

-- admins see every node, everyone else just their own
create function public.can_see_node(target varchar) returns boolean
language sql stable set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.node_access
    where user_id = auth.uid() and node_id = target
  )
$$;

create policy "Users can read their own access"
  on public.node_access for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- swap the admin-only rules for per-node ones
drop policy "Admins can read nodes" on public.nodes;
drop policy "Admins can read readings" on public.readings;
drop policy "Admins can read predictions" on public.predictions;

create policy "Users can read their nodes"
  on public.nodes for select to authenticated
  using (public.can_see_node(id));

create policy "Users can read their readings"
  on public.readings for select to authenticated
  using (public.can_see_node(node_id));

create policy "Users can read their predictions"
  on public.predictions for select to authenticated
  using (public.can_see_node(node_id));
