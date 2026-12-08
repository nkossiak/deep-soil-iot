# Frontend

Vite + React + TypeScript dashboard. It lives at the repo root next to `supabase/`.

## Run locally
Start the local Supabase stack first (see [setup](setup.md)), then make `.env.local`:
```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_KEY=<PUBLISHABLE_KEY from npx supabase status -o env>
```

`.env.example` has the same shape. `.env.local` is gitignored.

```
npm install
npm run dev
```

Opens on http://localhost:5173. Sign in with one of the local test accounts from [setup](setup.md).

## Build
```
npm run build
npm run preview
```

`build` type checks with `tsc` and writes the static site to `dist/`.

## Sign in
- Every visit lands on the sign-in page until there's a session.
- Supabase keeps the session in localStorage, so reloads and new tabs stay signed in.
- The initials circle in the top bar opens a menu with the account email and Sign out.
- "New here? Create an account" flips the same form into sign-up. Locally the new account is signed in right away.
- With email confirmation on (the hosted default) sign-up shows a "check your email" note and the link brings them back to the site.
- New accounts see no nodes until an admin adds rows to `node_access`.

## Deploy (Cloudflare)
The site is plain static files from `dist/`, served by Cloudflare Workers using `wrangler.jsonc`.

1. Make `.env.production.local` (gitignored) with the hosted values. The key is the publishable one from Supabase, Project Settings > API Keys.
```
VITE_SUPABASE_URL=https://msrlpsdaeflspoadzjdf.supabase.co
VITE_SUPABASE_KEY=<hosted publishable key>
```
2. Sign wrangler in once with `npx wrangler login`.
3. Build and upload:
```
npm run deploy:web
```
4. In Supabase, Authentication > URL Configuration, set Site URL to the `workers.dev` address wrangler prints, so confirmation emails link back to the dashboard.

## Files
- `index.html` page that loads `src/main.tsx`
- `public/logo.svg` plant logo, also the favicon
- `wrangler.jsonc` Cloudflare config
- `src/App.tsx` sign-in gate, app state (open tab, selected node, °C/°F) and the page shell
- `src/supabase.ts` the Supabase client
- `src/auth.tsx` session hook, initials helper, sign-in page
- `src/data.ts` row types, queries, data hooks, node status and CSV export
- `src/layout.tsx` icon rail, horizontal node menu, top bar with the account menu
- `src/overview.tsx` Overview tab and the history chart
- `src/troubleshooting.tsx` Troubleshooting tab with the raw readings table
- `src/fieldmap.tsx` Leaflet field view embedded in Overview
- `src/styles.css` colors, fonts and layout from the approved mockup

## Overview data
- The field panel sits beside the readings and aligns with the bottom of Nutrients. The compact history chart spans the full width below both columns. Overview and Troubleshooting are the two navigation tabs.
- Readings and N/P/K are grouped in the left column. Moisture and temperature each show a separate prediction value and target time; there are no standalone sensor-status or prediction cards.
- The sidebar lists whatever nodes RLS lets the user read, each with its latest reading. It reloads every minute.
- Status comes from the age of the latest reading: online under 2 hours, delayed under a day, then check sensor.
- Cards, nutrients and status use the latest reading. The "vs 24h" change compares it to the newest reading a day older.
- History loads the week before the latest reading in pages of 1000, so busy nodes don't lose their newest rows. 24h and 7d just trim that on screen. The line breaks over gaps longer than 3 hours.
- The prediction card shows the furthest prediction in the next 24 hours, tagged with its `model_version`. It reloads every minute on its own and hides once its time has passed.
- History and predictions load separately. If one fails, the other still shows and the failed one gets a Retry link.
- CSV export is available in Troubleshooting.

## Field view
- Leaflet 1.9.4 uses OpenStreetMap tiles with a dark filter and visible attribution. The tile background needs internet and follows the provider's usage policy: https://operations.osmfoundation.org/policies/tiles/.
- Only authorized nodes returned by the existing node query are shown. Nodes with missing coordinates stay in the menu and are counted in the field summary.
- Click a marker or press Enter/Space to select its node. The top node menu, readings and chart share that selection.
- Filters choose moisture or temperature and sensor depth. The field summary reports the selected node even when its depth is outside the current map filter.
- Fit field frames the filtered nodes. A single node zooms to its location. ResizeObserver updates map sizing after tab changes and responsive layout changes.
- The toggleable 50 m grid uses approximate ground spacing near the first mapped node and hides at distant zoom levels to keep the map clear. It is a visual guide, not a surveyed boundary.
- Local seed coordinates are illustrative. Apply the coordinate migration before setting real positions; see [database](database.md).
- This map displays measurements. The estimated heatmap and AI prediction layers are separate later work.

## Troubleshooting data
- Loads the newest 1000 readings for the selected node, or for every node the user can see. It reloads each time the tab opens.
- Search matches the node ID or the UTC time text, so `soil-004` or `2026-11-30` both work.
- The table draws the first 100 matches. Export filtered CSV saves every match.
- Missing values show as — in the table and stay blank in the CSV. Times are UTC and temperatures stay in Celsius here.

## Notes
- Temperatures are stored in Celsius. The °C/°F switch only changes what's shown.
- Desktop layouts from 1101×720 fit the panels in the viewport. Smaller screens stack and scroll normally; the top node menu scrolls horizontally.
- Temperature and account controls sit beside the app title. The breadcrumb row and Overview export button are removed.
