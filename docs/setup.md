# Setup

Only needed to run the project on your own computer. Otherwise just use the [live website](https://deep-soil-iot.deep-soil-iot.workers.dev/).

## 1. Install
- [Node 22+](https://nodejs.org)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (keep it open)

## 2. Start the backend
```
npm install
npm run db:start
npm run db:reset
npm run functions:serve
```

Leave the last one running and open a second terminal.

## 3. Start the website
Copy `.env.example` to `.env.local` and paste the `Publishable` key from `npm run db:status` after `VITE_SUPABASE_KEY=`. Then:
```
npm run dev
```

Open http://localhost:5173

## 4. Sign in
Password for all of them: `local-test-password`

- **Admin:** `admin@example.com`
- **Farmer:** `farmer@example.com`
- **New user:** `newbie@example.com`

## Stop
```
npm run db:stop
```
