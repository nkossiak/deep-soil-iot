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
- There's no sign-up page yet, that comes with the deploy task.

## Files
- `index.html` page that loads `src/main.tsx`
- `public/logo.svg` plant logo, also the favicon
- `src/App.tsx` sign-in gate, app state (open tab, selected node, °C/°F) and the page shell
- `src/supabase.ts` the Supabase client
- `src/auth.tsx` session hook, initials helper, sign-in page
- `src/data.ts` row types, queries, data hooks, node status and CSV export
- `src/layout.tsx` icon rail, node sidebar, top bar with the account menu
- `src/overview.tsx` Overview tab and the history chart
- `src/tabs.tsx` Field map and Troubleshooting placeholders
- `src/styles.css` colors, fonts and layout from the approved mockup

## Overview data
- The sidebar lists whatever nodes RLS lets the user read, each with its latest reading. It reloads every minute.
- Status comes from the age of the latest reading: online under 2 hours, delayed under a day, then check sensor.
- Cards, nutrients and status use the latest reading. The "vs 24h" change compares it to the newest reading a day older.
- History loads the week before the latest reading. 24h and 7d just trim that on screen. The line breaks over gaps longer than 3 hours.
- The prediction card shows the furthest prediction in the next 24 hours, tagged with its `model_version`.
- Export CSV saves the readings in the chart's current period.

## Notes
- Temperatures are stored in Celsius. The °C/°F switch only changes what's shown.
- On screens at least 1101×720 the layout fits without page scrolling. Smaller screens scroll normally.
