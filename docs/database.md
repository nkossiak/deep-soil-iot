# Database

Supabase PostgreSQL. Structure lives in `supabase/migrations/`:
- `create_tables.sql`: main tables
- `access_rules.sql`, `admin_only_reads.sql`, `node_access.sql`: who can read what (applied in order)

## Tables

```
gateways 1 ── * nodes 1 ── * readings
                       1 ── * predictions
                       * ── * users (through node_access)
```

| Table | Holds |
|---|---|
| `gateways` | Above-ground receivers and their token hash |
| `nodes` | Underground sensor nodes |
| `readings` | Measured soil samples |
| `predictions` | AI forecasts (stretch goal) |
| `node_access` | Which user can see which node |

## Readings

| Column | Unit |
|---|---|
| `measured_at` | UTC timestamp |
| `moisture_pct` | % |
| `temperature_c` | °C |
| `ec_us_cm` | µS/cm |
| `ph` | pH |
| `n_mg_kg`, `p_mg_kg`, `k_mg_kg` | mg/kg |

- Empty value = missing, never 0.
- `(node_id, measured_at)` is unique, so re-uploads don't duplicate.

## Access

| Who | gateways | nodes / readings / predictions |
|---|---|---|
| Not signed in | none | none |
| Signed in | none | read, only nodes in `node_access` |
| Admin | none | read, all nodes |
| Backend | full | full |

Anyone can sign up. A new account sees nothing until it gets nodes.

Give a user a node:

```sql
insert into public.node_access (user_id, node_id)
select id, 'soil-001' from auth.users where email = 'someone@example.com';
```

Make a user admin (shows up after they sign in again):

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
where email = 'someone@example.com';
```

## Design
Node location uses two nullable numeric columns on `nodes`, keeping it lean without PostGIS. Both coordinates must be present together; latitude is -90 to 90 and longitude is -180 to 180. Existing nodes remain unlocated after the migration.

Record decimal-degree coordinates with a phone at installation, then set the pair in Studio or an admin SQL session:

```sql
update public.nodes
set latitude = 46.7470, longitude = -117.0700
where id = 'soil-001';
```

Those numbers are illustrative. Use actual installation coordinates for real nodes. Clear both columns to remove a location. The existing node RLS policies also protect location data; normal users still cannot edit it.

- Relational model, normalized (3NF).
- Foreign keys keep links valid.
- Row Level Security for least-privilege access.
- Role-based access (admin) plus a many-to-many link table for per-user nodes.
- Migrations keep the schema versioned.
