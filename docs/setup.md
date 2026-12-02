# Setup

## Needs
- Node 22+
- Docker Desktop (running)

## Run locally
```
npm install
npm run db:start
npx supabase db reset
```

`db reset` rebuilds the database from `supabase/migrations/` and loads `supabase/seed.sql`.

## Local links
- Studio (view tables): http://127.0.0.1:54323
- API: http://127.0.0.1:54321

## Stop
```
npm run db:stop
```
