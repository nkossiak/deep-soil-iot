# Database

Supabase (PostgreSQL). Tables are created by the files in `supabase/migrations/`.

## Tables

| Table | Holds |
|---|---|
| `gateways` | Receivers in the field |
| `nodes` | Underground sensors, with depth and map location |
| `readings` | Soil samples from the sensors |
| `predictions` | AI forecasts (later) |
| `node_access` | Which user can see which node |

## Who sees what
- **Admin:** every node
- **Regular user:** only the nodes given to them
- **Not signed in:** nothing

## Give a user a node
```sql
insert into public.node_access (user_id, node_id)
select id, 'soil-001' from auth.users where email = 'someone@example.com';
```

## Make a user admin
```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
where email = 'someone@example.com';
```

They need to sign in again to see it.
