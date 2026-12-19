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

## 5. Final status — complete locally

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

### Submission checklist

1. Use Code0 for 3–5 real tasks. Record its help, your own checks and actual outcomes in the blank README table. Rerun tests for any changes.
2. Screenshots are already added. To refresh after UI changes in PowerShell, run `$env:CAPTURE="1"; pnpm e2e`.
3. Review your changes and commit your Code0 notes and any refreshed screenshots. Stage any intentional source edits separately.
4. GitHub CLI was unavailable, so there is no remote or public repository link yet. To install it on Windows run `winget install --id GitHub.cli -e`. Reopen PowerShell and run the following commands after completing the table.

```powershell
Set-Location E:\Frigga
git add README.md docs/dashboard.png docs/mobile.png
git commit -m "Record Code0 experience and review screenshots"
gh auth login
gh repo create internship-application-tracker-mern --public --source=. --remote=origin --push
gh repo view --json url --jq .url
```

5. Verify the public README and images, then submit the URL printed by the last command.
