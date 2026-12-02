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
- There's no sign-up page. Accounts get made by an admin.

## Files
- `index.html` page that loads `src/main.tsx`
- `public/logo.svg` plant logo, also the favicon
- `src/App.tsx` sign-in gate, app state (open tab, selected node, °C/°F) and the page shell
- `src/supabase.ts` the Supabase client
- `src/auth.tsx` session hook, initials helper, sign-in page
- `src/layout.tsx` icon rail, node sidebar, top bar with the account menu
- `src/tabs.tsx` Overview, Field map and Troubleshooting panels
- `src/nodes.ts` node type, status helpers and sample nodes
- `src/styles.css` colors, fonts and layout from the approved mockup

## Notes
- Nodes in the sidebar are sample data for now. Readings and panels are empty until they get wired to Supabase.
- Temperatures are stored in Celsius. The °C/°F switch only changes what's shown.
- On screens at least 1101×720 the layout fits without page scrolling. Smaller screens scroll normally.
