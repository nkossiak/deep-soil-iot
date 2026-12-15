# Frontend

The website. React + TypeScript, hosted on Cloudflare.

Live: https://deep-soil-iot.deep-soil-iot.workers.dev/

## Run locally
See [setup](setup.md).

## Pages
- **Overview:** latest readings, field map and history chart
- **Troubleshooting:** every reading in a table, with CSV export

## Main files
- `src/App.tsx`: page layout
- `src/auth.tsx`: sign in and sign up
- `src/data.ts`: loading data from the database
- `src/overview.tsx`: Overview page
- `src/fieldmap.tsx`: field map
- `src/troubleshooting.tsx`: Troubleshooting page
- `src/styles.css`: colors and layout

## Deploy
Needs a `.env.production.local` with the hosted Supabase URL and publishable key, and `npx wrangler login` once. Then:
```
npm run deploy:web
```
