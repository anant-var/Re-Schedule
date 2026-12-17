# Re-Schedule

Re-Schedule helps people keep up with habits by giving each habit a Full, Mini, and Micro version. Each size earns the same Momentum credit.

## Try the new planner on your laptop

Open this folder in VS Code. In the terminal, run the following commands. You can skip the first one if dependencies are already installed.

```sh
npm ci
npm run web -- --port 8083 --localhost
```

Open [Today](http://localhost:8083/today) in your browser or run **Simple Browser: Show** from the VS Code command palette and paste the same URL. Leave the terminal running. Use Ctrl+C to stop it.

1. Choose **Take a walk**, then **Choose sizes** and **Add habit**.
2. Open the walk, choose **Micro**, and mark it done. The points total increases by two. **Undo** reverses the check-in.
3. Try [Calendar](http://localhost:8083/today?page=calendar), [Progress](http://localhost:8083/today?page=progress), [My garden](http://localhost:8083/today?page=garden) and [More](http://localhost:8083/today?page=more).

The new planner saves on this device in browser storage on web and SQLite on native. Use the same browser profile, host and port to revisit your plan. It runs independently of the earlier calendar at `/` and its PostgreSQL database. Calendar samples are opt-in. Reminders appear inside the app. Health check-ins are manual and private sharing prepares text for you to review.

## Run with Docker PostgreSQL

Start Docker Desktop and use Node.js 22.13 or newer:

```sh
npm ci
npm run db:up
npm run build:web
npm run serve
```

Open [Re-Schedule](http://127.0.0.1:4173/). It opens on the Calendar. Week shows an hourly timeline and an all-day row for flexible habits. Click an hour to add a habit with that date and time, or switch to Month for the whole month at a glance. Open today's schedule for the energy check-in and habit actions.

The app and database listen on localhost only. PostgreSQL uses port 55432 and keeps data in a Docker volume when stopped. The Node server serves both the exported app and its API. Run `npm run db:stop` to stop the database. If needed, set `POSTGRES_PORT` for both commands and `PORT` for the web server.

The calendar uses India Standard Time (`Asia/Kolkata`). The local server reads Google's public Holidays in India feed and shows it without a Google sign-in. Holiday dates are all-day dates and do not count toward habit progress.

On first use with an empty database, the app copies its prior browser journal from the same browser profile and URL, if present. Settings shows which storage is in use and lets you export or clear the current schedule.

For a browser-only preview, run `npm run web`. This mode stores data in IndexedDB and can record check-ins while the page is already open offline. PostgreSQL mode saves directly to the local database and requires that local connection. Accounts, cross-device sync, and mobile releases are later milestones.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run test:api
npm run build:web
```

After the web build, use `npm run test:browser` for an automated Chromium walkthrough.
On Windows the check can use a standard Chrome or Edge installation. Elsewhere set
`BROWSER_EXECUTABLE` to the Chromium-family browser executable, or install Playwright Chromium.
Set `APP_URL` to test a running app instead of the local export.
Point browser write tests only at a disposable preview. With Docker running, `npm run test:db` exercises PostgreSQL in a temporary schema.

## Project documents

- [Phase 0 kickoff](docs/phase-0/README.md) collects the active decisions, walkthroughs and test data. [Clover](docs/backend/companion.md) covers energy-aware planning, weather and garden reminders.
- [Hosting for the first ten users](docs/planning/pilot-hosting.md) covers the free pilot, deployment order, account isolation, backups and upgrade decisions.
- [Phase-by-phase development plan](docs/planning/development-plan.md) and [sprint backlog](docs/planning/delivery-backlog.md) cover the connected mobile app, responsive web, 38 Figma screens and release checks.
- [Interaction design references](docs/interaction-references.md) maps six design reels to calendar, check-in and garden behavior with acceptance checks.
- [Plain-English guide](docs/product/plain-english-guide.md) for anyone trying or reviewing the product.
- [Product requirements and habit rules](docs/product/product-and-rules.md) for behavior and acceptance criteria.
- [Architecture and data contracts](docs/architecture.md) for the current browser build and connected MVP design.
- [Original roadmap and release checks](docs/planning/roadmap.md) for the local preview and earlier milestones.
