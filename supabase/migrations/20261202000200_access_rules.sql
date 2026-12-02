-- RLS locks every table down by default
alter table public.gateways    enable row level security;
alter table public.nodes       enable row level security;
alter table public.readings    enable row level security;
alter table public.predictions enable row level security;

-- gateways gets no policy so it stays backend only

-- signed-in users get read access
create policy "Signed-in users can read nodes"
  on public.nodes for select to authenticated using (true);

create policy "Signed-in users can read readings"
  on public.readings for select to authenticated using (true);

create policy "Signed-in users can read predictions"
  on public.predictions for select to authenticated using (true);
