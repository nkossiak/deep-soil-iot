# Upload API

How the gateway sends readings to the database.

## Send
```
POST https://msrlpsdaeflspoadzjdf.supabase.co/functions/v1/upload-readings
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

One reading or many at once both work. Leave out any value the sensor didn't give.

## Get back
```json
{ "saved": 15, "duplicates": 1, "rejected": [] }
```

- **200:** done (bad readings are listed in `rejected`)
- **401:** wrong token
- **500:** server problem, try again

Sending the same batch twice is fine, nothing gets saved twice.
