-- only admins can read data for now
-- the role lives in app_metadata, which users can't edit themselves

drop policy "Signed-in users can read nodes" on public.nodes;
drop policy "Signed-in users can read readings" on public.readings;
drop policy "Signed-in users can read predictions" on public.predictions;

create policy "Admins can read nodes"
  on public.nodes for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can read readings"
  on public.readings for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can read predictions"
  on public.predictions for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
