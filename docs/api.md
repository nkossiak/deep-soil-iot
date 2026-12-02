# Upload API

How the gateway sends readings to the backend. Code: `supabase/functions/upload-readings/`.

## Request

Hosted: `https://msrlpsdaeflspoadzjdf.supabase.co/functions/v1/upload-readings`
Local: `http://127.0.0.1:54321/functions/v1/upload-readings`

```
POST /functions/v1/upload-readings
x-gateway-token: <gateway token>
content-type: application/json
```

```json
{
  "readings": [
    {
      "node_id": "soil-001",
      "measured_at": "2026-12-02T18:00:00Z",
      "moisture_pct": 23.4,
      "temperature_c": 12.1,
      "ec_us_cm": 410,
      "ph": 6.8,
      "n_mg_kg": 21,
      "p_mg_kg": 14,
      "k_mg_kg": 180
    }
  ]
}
```

- Send one reading or a whole backlog in one batch.
- `measured_at` looks like `2026-12-02T18:00:00Z` (real date, seconds, and a timezone).
- Leave out a value (or send `null`) when the sensor didn't give one.

| Field | Range |
|---|---|
| `moisture_pct` | 0 to 100 |
| `temperature_c` | -50 to 100 |
| `ph` | 0 to 14 |
| `ec_us_cm`, `n_mg_kg`, `p_mg_kg`, `k_mg_kg` | whole numbers, 0 to 65535 |

## Response

```json
{ "saved": 15, "duplicates": 1, "rejected": [{ "index": 3, "error": "ph should be 0 to 14" }] }
```

| Status | Meaning |
|---|---|
| 200 | Batch handled. Good readings saved, bad ones listed in `rejected` |
| 400 | Body has no `readings` array |
| 401 | Missing or wrong token |
| 405 | Wrong method (POST only) |
| 500 | Server problem, safe to retry |

Resending a batch is safe. Readings already saved count as `duplicates`.

## Flow

```
check token -> find gateway + its nodes -> check each reading -> save new ones
```
