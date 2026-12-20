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

## 4. Integration checks
- All 4 API tests passed. Running the seed script twice inserted 5 then 0, confirming persistence. Updated Mongoose's returnDocument option and reran API tests.
- Chromium passed the full add/edit/delete flow with validation, reload persistence, search, filters, sorting and count changes. Captured desktop and mobile screenshots under docs/.
- Reproduce with `pnpm exec playwright install chromium --only-shell` then `pnpm e2e`. Next verify clean install and finish README.

## 5. Application verification

Verified a clean Git clone with a frozen install, 4 passing API tests, production build, 1 passing Chromium workflow and seed insertion. The local development command served the frontend and proxied health, stats and filtered requests. A separate empty database received exactly five records on API startup. Desktop and mobile screenshots are in docs/ and linked from README.md.

### Run and verify

From the repository root with Node 24 and pnpm 11.25.0

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm exec playwright install chromium --only-shell
pnpm e2e
pnpm build
pnpm dev
```

Open http://127.0.0.1:5173 after the API is ready. Use `pnpm server` and `pnpm client` in separate terminals if preferred. The default MongoDB binary is cached after the first download. Stop the dev server before running `pnpm seed` to repopulate an empty database.

## 6. Published and connected

- Public repository — [SAIROOPESH1/internship-application-tracker-mern](https://github.com/SAIROOPESH1/internship-application-tracker-mern)
- Published main through VS Code and confirmed it tracks origin/main. CodeZero reported 29 indexed items at 1d32c6f. OpenRouter is connected with Auto (free) selected.
- Installation and indexing are separate from assessment work. The five Code0 rows remain empty until you use Code0 and verify the results.

### Submission checklist

1. Use Code0 in VS Code for 3–5 tasks. Record what it did, what you checked independently and the actual results in README.md.
2. Run `pnpm test`, `pnpm e2e` and `pnpm build` after changes. Screenshots are already linked. Refresh them after UI changes with `$env:CAPTURE="1"; pnpm e2e` in PowerShell.
3. Review and commit any source changes separately. Then publish your notes and any refreshed images.

```powershell
Set-Location E:\Frigga
git add README.md docs/dashboard.png docs/mobile.png
git commit -m "Record Code0 experience and review screenshots"
git push origin main
```

4. Review the public README and screenshots, then submit the repository link above.

## 7. CodeZero review and API checks
- CodeZero reviewed the five tasks in VS Code. Codex inspected the create path and observed POST 201 followed by list and stats requests. Four original tests passed. New tests first reproduced acceptance of future dates on POST and PUT.
- Added a shared UTC date check, read-back assertions and stats transition tests. All eight API tests passed with `pnpm test`.
- Next verify deadline indicators and request counts in Chromium, update screenshots and document attribution.

## 8. Dashboard and verification
- Added UTC deadline labels with closed-stage exclusions and separate list/summary fetches. For initial load, sorting, filtering and search, the number of summary requests fell from four to one.
- Verified with `pnpm test` (9 passed), `pnpm e2e` (3 passed) and `pnpm build`. Reviewed desktop and mobile screenshots including dark mode. The browser tests also exercised a summary failure and a delayed search.
- Next publish the README evidence and verify GitHub main.
