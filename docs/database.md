# Database

Supabase PostgreSQL. Structure lives in `supabase/migrations/`:
- `create_tables.sql`: all tables
- `access_rules.sql`: who can read/write

## Tables

```
gateways 1 ── * nodes 1 ── * readings
                       1 ── * predictions
```

| Table | Holds |
|---|---|
| `gateways` | Above-ground receivers and their token hash |
| `nodes` | Underground sensor nodes |
| `readings` | Measured soil samples |
| `predictions` | AI forecasts (stretch goal) |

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
| Signed in | none | none |
| Admin | none | read |
| Backend | full | full |

Public signup is off. Accounts get created from the Supabase dashboard, then made admin with:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
where email = 'someone@example.com';
```

The role only shows up after that user signs in again.

## Design
- Relational model, normalized (3NF).
- Foreign keys keep links valid.
- Row Level Security for least-privilege access.
- Migrations keep the schema versioned.
