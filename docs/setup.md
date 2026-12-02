# Setup

## Needs
- Node 22+
- Docker Desktop (running)

## Run locally
```
npm install
npm run db:start
npm run db:reset
npm run functions:serve
```

`db:reset` rebuilds the database from `supabase/migrations/` and loads `supabase/seed.sql`.
The seed has a week of hourly readings and example predictions counted back from the moment it runs, so reset again to get "fresh" sample data.
`functions:serve` keeps running, so use a second terminal for the rest.

## Try it
```
npm run fake-gateway
npm test
```

`fake-gateway` uploads an hour of made-up readings. Run it twice to see the duplicates get skipped.

## Test accounts (local only)
Password for all of them: `local-test-password`

| Email | Sees |
|---|---|
| `admin@example.com` | every node (admin) |
| `farmer@example.com` | soil-001, soil-002, soil-003 |
| `newbie@example.com` | nothing yet |

They come from `supabase/seed.sql` and reset with `npm run db:reset`.

## Local links
- Studio (view tables): http://127.0.0.1:54323
- API: http://127.0.0.1:54321

## Stop
```
npm run db:stop
```

## Deploy
```
npm run deploy:db
npm run deploy:functions
```

Pushes new migrations and the upload function to the hosted project. Seed data stays local.

## Add a gateway (hosted)
1. Make a random token and keep it somewhere private (never in the repo).
2. Store only its SHA-256 hash in `gateways.token_hash`, then add its rows to `nodes`.
