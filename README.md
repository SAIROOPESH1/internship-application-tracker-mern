# Internship Application Tracker

A MERN dashboard for students managing internship applications. Keep the job link, deadline, assessment stage and interview notes together so you can decide what needs attention next.

![Desktop dashboard with five sample applications](docs/dashboard.png)

## Features

- Add, view, edit and delete applications. Click a company or its pencil to review all fields. Deletion requires confirmation.
- Track **Saved**, **Applied**, **Assessment**, **Interview**, **Offer** and **Rejected**. Choose any stage when adding or editing.
- Search by company or role, combine with a status filter and sort deadlines in either direction.
- See overdue and upcoming labels next to the original deadline. Closed applications keep the date without urgency labels.
- Check total applications, upcoming deadlines, pending assessments and interviews. The cards cover all records. The number beside Applications counts filtered results.
- Use the desktop table or mobile cards, switch themes and open job links in a new tab.
- Get field-level validation, loading feedback, empty states and a retry button for failed requests.

## Quick start

Use **Node.js 24** and **pnpm 11.25.0**. If you have Node and npm but no pnpm, run `npm install --global pnpm@11.25.0`. Clone the repository or extract its ZIP and open a terminal in the folder containing `package.json`. All commands below run from this root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Wait for **API ready**, then open [the tracker](http://127.0.0.1:5173). Check [API health](http://127.0.0.1:4000/api/health) for `{"status":"ok"}`. If you opened Vite before the API finished starting, click **Retry**. Stop both processes with Ctrl+C.

**No MongoDB installation or environment file is required.** The default uses the core package of mongodb-memory-server to download and run a real local MongoDB process. The first start or test needs internet access and can take several minutes (about 782 MB on the tested Windows machine). Later starts reuse the cached binary. Development records persist in the ignored `.data/mongodb` directory using WiredTiger. Tests use separate temporary databases.

A new applications collection starts with five fictional examples and dates relative to the first run. The companies are illustrative and the listings and stipends are sample data. Deleting all entries leaves the collection empty on restart.

### Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Express and Vite together |
| `pnpm server` | Run the API on 127.0.0.1 port 4000 |
| `pnpm client` | Run Vite on port 5173 in a second terminal |
| `pnpm seed` | Insert five examples only if the collection is empty. Stop the API first to release the local database directory |
| `pnpm test` | Run the Supertest API suite and UTC deadline label tests with Node's test runner |
| `pnpm exec playwright install chromium --only-shell` | Download the test browser once |
| `pnpm e2e` | Launch isolated Express, MongoDB and Vite instances and run the Chromium workflow |
| `pnpm build` | Build the web client into `client/dist` |

### Optional configuration

Copy `server/.env.example` to `server/.env` to set overrides. For an existing local MongoDB, start its service and uncomment `MONGODB_URI=mongodb://127.0.0.1:27017/internship_tracker`. Use a dedicated database. Set `AUTO_SEED=false` before first startup to skip automatic samples. The explicit seed command still works.

If port 4000 is busy, set `PORT=4001` in `server/.env` and `API_TARGET=http://127.0.0.1:4001` in `client/.env` using the client example. Restart both processes. If 5173 is busy, use the URL printed by Vite. Keep database credentials exclusively in server configuration.

## Technologies and architecture

React and Vite serve the browser interface. The client uses Inter, Lucide and Simple Icons. Vite proxies relative `/api` requests to Express on Node.js. Express validates JSON with Zod, delegates to controllers and uses Mongoose to read and write MongoDB. The API returns JSON. After each mutation, React fetches the list and global statistics again.

```text
client/
  vite.config.js            Development proxy
  src/
    main.jsx                React entry point
    pages/Dashboard.jsx     Query state, counts, loading and errors
    components/             Applications table and Editor dialog
    services/api.js         HTTP requests and error messages
shared/application.js       Status choices, validation and UTC date helper
server/
  index.js, database.js     Startup, MongoDB connection and shutdown
  app.js                    Express middleware and route registration
  routes/                   HTTP paths
  controllers/              Queries, writes and statistics
  models/                   Mongoose Application model
  middleware/               Error and 404 handlers
  samples.js, seed.js       Example data and seed command
  tests/                    MongoDB integration and deadline helper tests
e2e/                        Playwright browser test
docs/                       Screenshots
```

## REST API

Base URL is `http://127.0.0.1:4000`. Send `Content-Type: application/json` for POST and PUT. Replace `:id` with the returned MongoDB `_id`.

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/health` | 200 when connected, 503 when unavailable |
| GET | `/api/applications` | 200 array. Optional `search`, `status` and `sort=asc` or `sort=desc` |
| POST | `/api/applications` | 201 created document |
| PUT | `/api/applications/:id` | 200 updated document. Send all editable fields to preserve optional values |
| DELETE | `/api/applications/:id` | 204 with no body |
| GET | `/api/applications/stats` | 200 counts for `total`, `upcoming`, `assessments` and `interviews` |

Example request body for adding or updating an application

```json
{
  "company": "Atlas",
  "role": "Frontend Intern",
  "location": "Remote",
  "stipend": "₹25,000/mo",
  "appliedDate": "2026-12-15",
  "deadline": "2027-01-05",
  "status": "Assessment",
  "link": "https://example.org/internships",
  "notes": "Submit the accessibility review."
}
```

Company, role, deadline and status are required. Dates use `YYYY-MM-DD`. The optional link must use HTTP or HTTPS. Unknown fields are rejected. Bad input returns 400 with a message and field errors where available. Missing documents or routes return 404. Unexpected failures return 500.

Example query — `GET /api/applications?search=engineer&status=Applied&sort=desc`. Search is literal and case-insensitive. The default order is earliest deadline first.

**Date rules.** Applied date can be blank, today or earlier in UTC. Deadlines may be past or future. Upcoming counts today and the following six UTC calendar dates. Offer and Rejected are treated as closed. Each Assessment or Interview counts toward its stage regardless of deadline. Dates are stored as validated ISO date strings so chronological order matches string order and the displayed day stays stable across time zones.

## Verification and screenshots

The API suite covers CRUD, failed updates, validation, missing records and routes, seeding, search, filtering, ordering and stage counts. A separate unit test checks deadline labels across UTC midnight and year-end. Chromium exercises the mobile workflow, counts network requests, simulates an unavailable summary and delays an earlier search until a newer result is visible.

[Desktop screenshot](docs/dashboard.png) · [Mobile screenshot](docs/mobile.png)

To refresh both images after changing the UI, install the test browser and run `$env:CAPTURE="1"; pnpm e2e` in PowerShell or `CAPTURE=1 pnpm e2e` in a POSIX shell.

## Known limitations

- Single-user local assessment with no authentication. Keep the API on a trusted machine.
- Search and listing load all matches. Larger datasets would need pagination and indexed search.
- Deadlines are date-only. There are no notifications or background refreshes at midnight.
- Stipend is descriptive text to support different currencies and payment periods.
- The static build needs a separately running API and a reverse proxy for `/api` when deployed.

## How to explain this project

Start with a short demo. Search for Stripe, edit its stage from Assessment to Interview and point out the two changed counts. Open the browser network tab to show the PUT followed by the list and stats requests.

| Interview question | Brief answer |
| --- | --- |
| Where does a new record go? | Editor validates the form, Dashboard calls the API service, Express routes POST to the create controller, and the Application model persists the document in MongoDB. |
| Why validate twice? | The browser gives immediate feedback. The server enforces the same shared schema even when a caller bypasses the form. |
| Why separate the app and server? | Supertest imports the Express app directly. Only the startup module opens the normal database and network listener. |
| How does search avoid stale results? | Dashboard delays requests briefly and ignores old responses when the query changes. The controller escapes special characters before searching company and role. |
| Why are totals independent of filters? | The stats endpoint counts the whole collection, while the list endpoint applies the user's search and filter. |
| How are tests isolated? | Each suite starts a temporary MongoDB instance. API tests clear that test collection between cases. |

## AI Development Experience — Code0

I used the Code0 VS Code extension during development and review.

| Task | How Code0 helped | What I independently verified | Outcome |
| --- | --- | --- | --- |
| Understand stats endpoint | Explained how total/upcoming/assessment/interview counts are calculated | I added an application in Assessment stage and checked the dashboard counts changed | Counts updated correctly |
| Review date validation | Pointed out future applied dates should be rejected | I tried tomorrow's date in the form and ran `pnpm test` | Form shows an error; tests pass |
| Find missing test case | Suggested testing update with invalid data | I ran the API test suite and checked the 400 response case | Invalid updates are rejected |

| Task | How Code0 helped | What I independently verified | Outcome |
| --- | --- | --- | --- |
| Trace a new application | Traced the form, API request, Express controller and Mongoose write. | Codex checked the intermediate `Dashboard.save` callback, observed POST 201 and both refresh requests, then checked saved notes after reload. | The create path and dashboard refresh were confirmed. |
| Validate applied dates | Suggested comparing a nonempty ISO date with the UTC date from `dayOffset`. | New POST and PUT tests reproduced the bug before the fix. Chromium checked that tomorrow's date produces an inline error before any write. | The shared schema rejects future applied dates. Blank, omitted, current and past dates remain valid. |
| Show deadline urgency | Suggested a label helper and excluding Offer and Rejected. | Codex replaced elapsed-time rounding with UTC midnight comparisons and tested year-end, days 0, 1, 2, 6 and 7, overdue and closed records. Mobile screenshots were checked in both themes. | Open records show urgency alongside the date without relying on color alone. |
| Reduce dashboard requests | Identified the coupled fetches and suggested separate effects. | Codex retained the mutation trigger on both effects, counted stats requests and tested retry and out-of-order responses in Chromium. | Initial load followed by sort, filter and search dropped from 4 stats requests to 1. Each successful write still refreshes totals. |
| Extend API coverage | Compared existing CRUD tests with missing update and statistics cases. | Supertest read records back after rejected and valid updates, checked optional fields and followed Assessment → Interview → deletion. | API coverage grew from 4 to 8 passing tests. The deadline unit test and 3 browser tests also passed. |
