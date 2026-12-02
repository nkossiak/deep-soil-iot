# Frontend

Vite + React + TypeScript dashboard. It lives at the repo root next to `supabase/`.

## Run locally
```
npm install
npm run dev
```

Opens on http://localhost:5173.

## Build
```
npm run build
npm run preview
```

`build` type checks with `tsc` and writes the static site to `dist/`.

## Files
- `index.html` page that loads `src/main.tsx`
- `public/logo.svg` plant logo, also the favicon
- `src/App.tsx` app state (open tab, selected node, °C/°F) and the page shell
- `src/layout.tsx` icon rail, node sidebar, top bar
- `src/tabs.tsx` Overview, Field map and Troubleshooting panels
- `src/nodes.ts` node type, status helpers and sample nodes
- `src/styles.css` colors, fonts and layout from the approved mockup

## Notes
- Nodes in the sidebar are sample data for now. Readings and panels are empty until they get wired to Supabase.
- Temperatures are stored in Celsius. The °C/°F switch only changes what's shown.
- On screens at least 1101×720 the layout fits without page scrolling. Smaller screens scroll normally.
