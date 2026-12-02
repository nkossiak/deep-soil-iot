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
`functions:serve` keeps running, so use a second terminal for the rest.

## Try it
```
npm run fake-gateway
npm test
```

`fake-gateway` uploads an hour of made-up readings. Run it twice to see the duplicates get skipped.

## Local links
- Studio (view tables): http://127.0.0.1:54323
- API: http://127.0.0.1:54321

## Stop
```
npm run db:stop
```
