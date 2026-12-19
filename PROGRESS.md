# Progress

## 1. Project setup
- Initialized main, chose a single pnpm lockfile and configured scripts and environment examples. Node 24 and pnpm 11 available. Local MongoDB and gh absent.
- Run from root with Node 24 and pnpm 11.25.0. Install with `pnpm install`.
- Next implement the API, automatic sample data and tests, then the React dashboard, browser checks and README.

## 2. REST API
- Added CRUD, stats, status/search/sort queries, shared Zod rules, error responses and persistent local MongoDB. Allowed esbuild's installer for Vite.
- Run `pnpm server` for the API or `pnpm seed` with the server stopped to populate an empty database. Initial MongoDB download in progress.
- Next verify API tests with `pnpm test` and finish the dashboard.

## 3. Dashboard
- Added dashboard counts, CRUD dialogs, status and search controls, deadline sorting, light/dark themes and responsive layouts. Production build passes after correcting the Inter font import.
- Use `pnpm dev` and open http://127.0.0.1:5173 when the API is ready. Build with `pnpm build`.
- Next finish live MongoDB and browser checks, screenshots, clean install and documentation.
