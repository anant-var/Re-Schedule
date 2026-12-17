# Re-Schedule hosting for the first ten users

**Approved stack for a private pilot, 16 December 2026.** Budget ₹0/month for hosting with a free subdomain, ten invited testers, light use and an operator who can keep encrypted backups. Start with an installable mobile website. Keep building the Expo app for Android and iOS. Native distribution, a custom domain and stronger recovery guarantees have separate costs. This is the selected architecture. No cloud resources have been created.

## Two useful releases

| Release | What a tester gets | Where the data lives |
| --- | --- | --- |
| Usability demo | A link to a phone-sized planner, with no registration. Use fictional data. | The existing [web adapter](../../src/workbench/journal-access.web.ts) uses browser storage when the local journal API is absent. Clearing site data, losing the device or switching origins can lose access. Export first. |
| Connected pilot | Ten individual accounts, server-confirmed points, queued offline actions and a second device. | Private PostgreSQL tables behind authenticated functions. IndexedDB on web and SQLite on native store account-scoped drafts and pending requests. |

The [local journal server](../../server/index.mjs) serves one shared snapshot. Keep it on localhost. Uploading the static build alone cannot provide multi-user sync. The [native shell](../../src/workbench/workbench.tsx) also needs the planned mobile implementation.

## What runs where

| Layer | Pilot choice | Cost control |
| --- | --- | --- |
| App | Keep TypeScript, React Native, Expo SDK 58 and Expo Router. Add the [PWA manifest, icons and offline shell](https://docs.expo.dev/guides/progressive-web-apps/). | Serve the app and pixel-art sprites as static files. Keep animation and timer ticks on the device. Test upgrades and clear stale caches on sign-out. |
| Hosting | [Cloudflare Pages Free](https://developers.cloudflare.com/pages/functions/pricing/) on a pages.dev address | Static requests are free and unlimited. [Free limits](https://developers.cloudflare.com/pages/platform/limits/) include 500 builds monthly. Keep APIs and secrets out of the static export. |
| Accounts | [Supabase Auth with Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google), assuming all testers can use Google | Enforce an invitation list on the server before account creation or data access. Calendar access is a separate later consent. The [default mailer](https://supabase.com/docs/guides/auth/auth-smtp) is restricted to project team addresses. Use custom SMTP if testers need email login. |
| Database | One [Supabase Free](https://supabase.com/pricing) PostgreSQL project. Choose [Mumbai](https://supabase.com/docs/guides/platform/regions) if the users are mostly in India and the region is available. | Keep development and test fixtures local. Measure database growth including indexes, receipts, job history and calendar cache. |
| API | [Supabase Edge Functions](https://supabase.com/docs/guides/functions) with TypeScript request handlers and short database transactions | Use the [existing API design](../backend/functions.md). A check-in, ledger posting, queue change and replay receipt commit together. Avoid separate network calls per table. |
| Background jobs | [Supabase Cron](https://supabase.com/docs/guides/cron) for due-work scans, using SQL for settlement and short functions for external requests | One shared schedule checks for due work. Keep catch-up on account access. No dedicated always-on worker for ten users. |

### Runtime decision

The [connected architecture](../backend/README.md) replaces the original persistent Node API and worker. For this pilot keep the module boundaries, SQL schema, versioned contracts and job semantics. Use thin Deno-compatible function handlers and portable domain code, with an SQL transaction per operation. The current Node HTTP listener and pool need adapters. Deploying them unchanged to Pages or Edge Functions will not work. Keep Node for local tooling and tests. If jobs grow beyond [function limits](https://supabase.com/docs/guides/functions/limits), move the affected queue consumer to a long-running Node worker first.

Clover uses deterministic local rules and the [MET Norway adapter](../backend/companion.md). Cache once per city and refresh only when due. Reminders use the shared jobs budget. No paid model or continuous location service is required.

## Deployment order

1. **Local demo.** Run `npm run build:web` followed by `npm run test:browser` with `APP_URL` unset. The browser test clears its own disposable schedule. Inspect the generated `dist` folder for accidentally embedded configuration. A static demo should contain no real journals, credentials, source repository or design files.
2. **Publish only the build.** For a one-off demo, use [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) and upload only `dist`. For recurring deployments, choose Git integration from the start with build command `npm run build:web` and output directory `dist`. Direct Upload requires a new project to switch to Git integration. Treat the URL and all static assets as public. Keep the origin stable once testers save data.
3. **Provision the connected environment after approval.** Create the free database project, choose its region and register the exact sign-in return URLs. Turn the [reference DDL](../backend/schema.sql) into versioned migrations. Test on a disposable database before applying to the pilot. Verify the actual database version and role privileges. Do not run the rollback-only test suite against real data.
4. **Enforce isolation.** Keep the planner schema private. Use [server-only database access](https://supabase.com/docs/guides/database/secure-data) and disable the Data API when unused. Restrict grants to the service operations needed. [Verify user tokens](https://supabase.com/docs/guides/functions/auth), resolve the account from identity, rate-limit registration and check ownership on every query. Keep privileged keys, database credentials and third-party tokens server-side. Protect scheduled endpoints separately.
5. **Wire the client.** Select the connected API explicitly and retain a separate local demo mode. A server outage must never switch a connected user into a blank guest journal. Before opening access, test two accounts, stale sessions, a lost response, offline recovery, undo, close, export, deletion and backup restoration.
6. **Release in small groups.** Start with two synthetic accounts, then two invited testers, then all ten. Use the [pilot success criteria](development-plan.md) and record quota use weekly. Fail closed for uninvited users. Treat the first web trial as usability testing. Validate native notifications, background behavior and health access on devices before promising those features.

## Capacity and first spending decision

The [free plan](https://supabase.com/pricing) lists 500 MB of database space, 5 GB of egress and 50,000 monthly active users. [Edge Functions](https://supabase.com/docs/guides/functions/pricing) include 500,000 invocations. The following 30-day illustration assumes 30 app calls per active user per day and one separate shared function every five minutes, even if idle. A SQL-only cron run uses no Edge invocation.

| Daily active users | App calls | Shared calls | Total invocations | App responses at 10 KB each |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 9,000 | 8,640 | 17,640 | 90 MB |
| 100 | 90,000 | 8,640 | 98,640 | 900 MB |
| 500 | 450,000 | 8,640 | 458,640 | 4.5 GB |

These are example loads, not capacity guarantees. Authentication, retries, calendar imports, backups and overhead can add traffic. At five scheduled habits per person per day, ten users add about 18,250 occurrences a year before check-ins, audit rows and indexes. Measure actual bytes per week after the first fortnight. Review usage at 70% of any limit, watch growth and leave room for spikes. Serve only changed records and requested date ranges. Refresh shared calendar snapshots in batches. Prune expired jobs and cache rows under the retention policy while preserving points, active sync and replay safety.

**Recovery is the main compromise.** Free projects may pause after one inactive week. [Supabase recommends off-site exports for free projects](https://supabase.com/docs/guides/platform/backups). Assign an operator to take daily encrypted backups to separate storage and test restoration, including account identity mapping and deletion records. Inform testers that a daily backup may lose up to a day of changes if it succeeds on schedule. If this is unacceptable, stay with synthetic data until stronger recovery is funded. The proposed 15-minute recovery point and four-hour restore time remain unproven. Daily backups alone cannot meet the former.

**Keep costs intentional.** Stay on [Free](https://supabase.com/docs/guides/platform/cost-control) and expect possible restrictions at the limits. Reassess before upgrading. [Pro starts at US$25/month](https://supabase.com/pricing) with seven days of daily backups. Check separately priced point-in-time recovery, extra projects, compute and usage before purchasing. An eleventh user alone does not justify an upgrade.

## Native distribution

- A mobile web link avoids store registration. Keep a native build track for features that require it. [Expo’s free build allowance](https://expo.dev/pricing) is separate from store membership.
- For an eligible personal learning or hobby project, consider [Android limited distribution](https://developer.android.com/developer-verification/guides/limited-distribution) with a [signed test APK](https://docs.expo.dev/build-reference/apk/). Do not assume eligibility for a commercial launch.
- Public Android distribution through Google Play normally costs [US$25 once](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). For [new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) created after 13 November 2023, plan for at least 12 opted-in closed testers for 14 continuous days before applying for production access. A ten-person web trial does not count.
- Standard [Apple Developer Program membership](https://developer.apple.com/help/account/membership/program-enrollment) is US$99 annually, with regional pricing. Defer paid iOS distribution until the pilot validates demand.
