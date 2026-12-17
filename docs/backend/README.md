# Re-Schedule • Connected backend

**Final pilot stack** — Expo SDK 58, React Native, TypeScript and Expo Router. Cloudflare Pages serves the static web app. Supabase Auth, Edge Functions, PostgreSQL and Cron run the connected pilot. Node remains the local preview and test runtime. Target ten invited users on free plans. Hosting decisions are final for the pilot. Deployment and live provider tests remain ahead.

[Clover, energy and weather](companion.md) · [Visual architecture and UML](Re-Schedule-Architecture.pdf) · [Screen and API contracts](functions.md) · [Editable diagrams](diagrams.md) · [Calendar contracts](calendar.md) · [Database DDL](schema.sql) · [Database tests](verify.sql)

This is a target design and testable database baseline. No connected endpoints, identity provider, live calendars or push services have been deployed. The local application remains usable.

## Starting point and scope

The [current architecture](../architecture.md), [domain](../../src/shared/domain.ts) and [store](../../server/store.mjs) describe a single local calendar. A localhost HTTP server guards one JSONB journal with an integer revision. The browser-only version stores a journal in IndexedDB. Its local India holiday feed is read-only. Keep this mode isolated. Do not expose the existing snapshot PUT to signed-in accounts.

For the target use the [product concept](../product/Re-Schedule-Concept.md), [screen designs](../../design/DESIGN.md) and [garden notes](../../design/garden/Design-notes.md) in that order, with the newer garden mechanics superseding the pot. Keep the original percentage and scoring labels in legacy history only. The pilot starts at 100, credits each eligible completion equally, settles fixed days and flexible weeks separately, and preserves points already earned on rest days.

## System boundaries

| Runtime | Owns | Never owns |
| --- | --- | --- |
| Expo client and web client | One local cache and durable pending-command queue per account, draft forms, timer, calendar layout and sprites. Use SQLite on mobile and IndexedDB on web. | Final score, provider credentials or irreversible garden decisions |
| Supabase Auth | Google sign-in with PKCE and session renewal. Require an invited account before provisioning. | Granting calendar access or planning permissions |
| Supabase Edge Functions | Authenticate, authorize, validate, call one transaction per command and serve projections. Verify caller scopes separately for jobs and users. | Reserving persistent connections or polling in the read path |
| Supabase Cron and bounded jobs | Scheduled SQL closes days and leases due jobs. Short Edge handlers dispatch prompts and fetch calendar and city forecasts. | Duplicate domain rules or unlimited execution time |
| Supabase PostgreSQL | Ownership, revisions, schedule history, check-ins, points, garden state, jobs and sync cursors | Raw sleep or workout streams, OAuth bearer tokens, artwork or timer ticks |
| Secret store and integrations | Credential encryption and rotation, external calendar reads and push delivery. Serve exports as authenticated streams initially. | Decisions about points, rest, eligibility or account ownership |

Use a private planner schema, restricted pooled connections, TLS and server-only SQL access. Disable the Data API when unused. In this guide “worker” means a bounded scheduled invocation. Use one shared due-work schedule with an indexed scan and per-account catch-up on use. Separate migration, API and worker credentials. Keep staging and production secrets, queues and databases distinct. One database transaction can post an action, points, a sync version and follow-up work. That consistency is the main reason to keep the initial service together. Revisit a separate job broker only if indexed jobs lag despite batching, bounded concurrency and isolated worker pools.

### Suggested module boundaries

Keep the localhost server isolated. Place the pilot HTTP and job adapters under `supabase/functions/`, migrations under `supabase/migrations/` and portable TypeScript policies outside the Expo route tree. The static app uses the authenticated function URL for logical /v1 routes. Never fall back from connected mode to the local journal. Keep sprites and timer ticks on the device. Consider a persistent Node consumer only if measured queue lag or runtime limits require it.

| Module | Principal functions | Durable ownership |
| --- | --- | --- |
| Identity and sync | requireAccount, registerDevice, rotateSession, executeOnce, publishChanges, importJournal, eraseAccount | account, device, operation, change_batch, legacy_import |
| Planner | previewSchedule, reviseHabit, materializeDay, moveToday, deferTask, setFocus, applyEnergy, setRest | habit, habit_rule, habit_size, day_policy, habit_day, occurrence, task |
| Check-ins and progress | recordOutcome, undoAction, closeThrough, settleWeek, appendPoints, summarize, exportHistory | checkin, week_result, point_entry |
| Calendar | authorize, selectSource, refreshSnapshot, projectRange, findGaps, disconnect | connection, calendar_source, calendar_item |
| Coaching | configureReminder, choosePromptTime, suggestTiming, acceptSuggestion, matchWorkout | reminder, suggestion, health_link |
| Sharing | invite, respond, authorizeViewer, readSharedProgress, cheer, revoke | share_grant, encouragement |
| Willowbrook | previewWater, settleCare, recordVisit, plant, harvest, spendWater, listMemories | garden, plot, inventory, visitor, garden_event |
| Companion | propose, accept, dismiss, canNudge, refreshCity, gardenMessage | companion, habit_context, forecast_cache, daily_proposal |
| Infrastructure | enqueue, claim, extendLease, retry, reconcile | job, service metrics and secret references |

## Data model and time

- Resolve a verified issuer and subject to an opaque account UUID. Scope queries, cache keys, methods and composite foreign keys by that UUID. A UUID alone never grants access. The friend projection explicitly crosses the owner boundary after checking the grant. Foreign keys guard links. Authorize reads and writes independently in the service layer.
- A habit survives edits. Pick the latest rule whose effective date is at or before the selected day. Choose an inclusive start and exclusive archive. The low seven bits of `iso_mask` represent Monday through Sunday, with Monday at bit zero. Once means the rule's first scheduled date only. Enforce valid Full text for a habit, paired limit and unit for a daily limit, and no cycles in stacking at the service boundary. Store exact clock times only when supplied. Null estimates remain unknown.
- Open one habit day at a time, materializing eligible occurrences even if the user did not open the app. The worker scans `account.next_close_at`. A read or write arriving after the boundary calls the same catch-up routine under the account lock. Advance chronologically, in bounded batches after a long absence. Return a retryable catch-up response until current. Project future days from rules without creating obligations.
- A habit day is a half-open UTC interval labeled by its local start date. Store both instants, the named IANA zone and boundary minute. Default to local midnight. At 04:00, Tuesday 01:00 still belongs to Monday. Resolve nonexistent local times at the first valid instant afterward and repeated times at the earlier occurrence. Compute the next civil boundary, never add 24 hours to an instant. Use the fixed account zone when traveling unless the user explicitly changes it.
- Day-policy edits first apply after the current interval. Start the next interval at the preceding stored close. End it at the new policy's boundary for the following date. If travel would make the interval nonpositive, defer the change and prompt for a valid effective day. Reject overlapping slices. Existing snapshots never drift. A calendar grid still uses midnight in its display zone and labels the underlying habit day when different.
- The first active rule creates the plan. Reject retroactive schedule edits after activation. Size, title, window and duration changes are prospective. Changes to or from flexible cadence or weekly target begin on the next Monday. Archive excludes future days and caps the final partial week. A one-day move changes the same open occurrence. A task may move between dates. Closed check-ins remain attached to their original day.

## Transaction contract

1. Validate identity and bind the account in the request context. Begin one SQL transaction on a single checked-out pooled connection or call one transactional database function. Lock the account row `FOR UPDATE`. For cross-account writes, lock both accounts in ascending UUID order, then the specific grant. Check active state before replaying a receipt.
2. For commands, look up `(account_id, operation_id)` before checking revisions. Compute a digest of verb, resource, normalized payload and precondition. Same digest returns the original minimal acknowledgement. A reused ID with different input is a conflict. Keep revoked and deleted identities from seeing old responses.
3. Settle due work through server time before accepting a fresh command. Commit due settlements independently if a subsequent command is rejected. Reacquire the lock and recheck receipts, close instant and revisions inside the command transaction. Logically identical actions on different devices converge on the active result. A contrary outcome requires an explicit undo. A stale undo must reference the exact still-active action.
4. Apply the command, append any points, cancel obsolete prompts, enqueue follow-up jobs, increment `account.sync_version` and write one complete `change_batch` plus the operation receipt. Every changed account receives its own filtered batch. Commit before acknowledging. A server crash before commit leaves nothing to replay. After commit, the receipt covers a lost response. Never make network calls under these locks.
5. Use a consistent read transaction for bootstrap and its version. Pull committed batches in owner-version order. Return tombstones for deletion and revocation. Retain 30 days of deltas as an initial policy. Older cursors require a fresh snapshot while preserving pending commands. Keep minimal command receipts for account lifetime for the pilot. Share reads are online only and never enter a friend's general offline cache.

The pilot uses server receipt time to decide whether a day is open. Keep unresolved offline actions visible across reconnects. A previously accepted operation remains replayable after close. A new late action gets **DAY_CLOSED** and the original draft stays available for review. Never silently move it to today. This conservative choice avoids reopening settled weeks or granting resources twice. Allowing a grace period would require a separate policy for reconciliations.

## Points and reversals

| Situation | Rule |
| --- | --- |
| Cutover | Exactly one opening row of +100 per account. Never convert a historic percentage to points. |
| Fixed habit | Full, Mini and Micro earn +2 immediately on completion. A size change after completion updates the selected size and audit details only. Skip is pending until close. Unfinished fixed or failed limit costs 1 at close. |
| Flexible habit | Offer on available days Monday through Sunday. The first target number of distinct completed dates earn +2 each. Extra dates have history only. Each completed date stays eligible even if rest is selected later. |
| Limits and tasks | An unconfirmed zero tally proves nothing. Confirm at or below the limit to earn credit. An exceeded tally cannot be confirmed successful. Undo before changing a confirmed tally. Tasks, external events and holidays have zero score effects. |
| Undo and rest | Same open day only. Mark the action undone and append −2 only when the original action earned +2. Redo has a new action ID. A rest date excuses open entries, retains completed entries and suppresses prompts. Undo during rest leaves the entry excused. |
| Week close | For each flexible habit, count eligible scheduled dates after start, archive and rest exclusions. Compute `max(0, min(target, available) − completed)`. Post one deduction for the shortfall, dated Sunday, even if the habit was archived midweek. |
| Balance | Each row stores the actual applied delta and running total. Serialize by account. Apply fixed misses in habit UUID order and then weekly shortfalls in the same order. Clip at zero. Record zero when the floor absorbs a loss. No upper ceiling. |

Use the latest `point_entry.seq` for the account to find the prior balance. Under the lock, insert a posting only once using the business key. Settlement and `settled_at` commit together. Verify periodically that the running sum equals each stored balance. Use the last confirmed plan for history, with the original completion instant and selected tier. The calendar shows a flexible shortfall only at week level.

**Fixtures** — two completions and one unfinished fixed entry move 100 → 104 → 103. Two walks toward a three-day target also yield 103 at week close. Starting Saturday caps that target at two. Undoing a credited walk before close removes its +2. A rest date after one completion keeps 102. A miss at zero leaves zero.

## Garden rules

The [garden commands](functions.md#willowbrook-commands) specify creation, stock changes and recovery. Only settle care after the user starts a garden. Skip dryness if stored water tended the garden that day or protection is enabled.

Display instant provisional feedback on check-in. Settle durable water when the day closes so undo cannot mint supplies. Only active credited completions qualify for the pilot. Tasks, flexible extras and imports already matched to a manual check-in yield no duplicate water. One event key per credited action. The first water advances every bed by at most one stage that date, with `plot.advanced_on` as guard. Extra water fills the barrel up to three. A manual barrel use consumes one unit under the same guard.

A fixed obligation day with no qualifying water increments dryness once. Rest and unscheduled dates freeze it. A flexible shortfall is never assigned to an arbitrary dry day. Dry at two misses, wilt at three and lose at most one plant at four. Stop further losses until return. Gentle mode caps at wilt. Provide compost and a free seed, preserve orchard trees and memories, and never combine this loss with a wildlife loss on the return visit.

Use stable event keys such as `care/2026-12-16`, `ring/2026-12-14` and `visit/pip/2026-12-16`. One plot slot represents one plant. A visit locks garden state, checks protection, feeder and remaining ripe carrots, saves its outcome before showing it, and can consume at most one carrot while leaving at least one. Refreshing the view never rerolls the visit. On the first settled completion of an active week, award one permanent ring. Tree milestones occur at weeks 1, 4 and 8. Render sprites, animation and reduced motion locally from the stable result. See [garden design notes](../../design/garden/Design-notes.md).

## Worker and delivery

- Use an indexed due-account scan and a PostgreSQL job table as the durable outbox. Claim a bounded batch of due rows using `FOR UPDATE SKIP LOCKED`. Assign a fresh lease ID and expiry, then commit before contacting providers. Reclaim expired leases, reject old lease completions and record a coarse error code. Honor provider backoff, retry with jitter and park exhausted jobs for review. No delivery guarantee beyond at least once. Use stable dedupe keys and make recipients idempotent where possible.
- Use a different dedupe key per scheduled reminder, device and reminder revision. For habit stacking, use one logical target per day regardless of trigger. Before dispatch check current revision, permissions, account, device, time, active result, rest and archive status. A snooze replaces the previous schedule within the open interval. Notification actions pass through normal command validation. Disable stale device tokens. Push permission and health consent are independent.
- An adaptive reminder needs explicit consent. Use preferred time until five relevant completions, then suggest the median local minute of the last seven relevant completions. Detect repeated alternate windows from stored local times. Propose a revision-bound change after at least three matching alternates in seven completions. Only explicit acceptance edits future rules. Store evidence counts, suppress duplicates and invalidate stale proposals.
- See [calendar worker specifications](calendar.md) for source reconciliation. Jobs contain identifiers and revisions only. The team should be able to pause connector jobs independently while scheduling remains available.

## Authorization and operations

Use an authorization code flow with PKCE and validated redirects. Verify access token signature, expiry, issuer and API audience. Bind the issuer and subject to the account only after verification. For the static web pilot keep short-lived bearer credentials in memory, require reauthentication after session loss and restrict allowed origins. Keep pending edits account-scoped through sign-in. Never cache authenticated HTTP responses in the public web shell. Use OS-protected credential storage on mobile. Never accept an owner from request JSON. Use parameterized queries and an explicit per-route allowlist. Do not grant a mobile client direct database access. Rate-limit login, invitations, imports, reminders and exports by principal. Validate all property lengths, identifiers, zones, date spans and page sizes.

Grant the database service roles only the privileges their modules need. The migration user owns tables. Restrict updates and deletes on the ledger to maintenance operations. Add two-principal integration tests for every read, mutation, cache and queue worker. The schema itself creates no service roles or row policies. A missing owner filter is a release blocker.

Only a current accepted grant exposes one habit name and counts for the selected week. Exclude reasons, energy, points, exact times, other plans, provider payloads and contact details. Restrict encouragement to preset phrases. Recheck on every read and send. Revoke immediately and invalidate outstanding work. A provider disconnect removes cached content. A health disconnect stops new matches and preserves prior results. Store a keyed digest of the provider workout ID with the provider and stable origin, never the raw workout.

Require recent authentication for erasure. Mark deleting first, revoke access, cancel jobs, invalidate shares, remove external grants and secrets, then hard-delete the owner and dependent data. Retry external cleanup before removing its references. Keep stale devices from implicitly provisioning accounts. Separate explicit enrollment from sync, require a fresh identity session and issue a new account UUID after re-enrollment. Bind each queued request to the original account. Wipe device caches on sign-out after resolving pending changes. Keep a minimal erasure record outside restored data so recovery can reapply deletions before reopening traffic.

Track API errors and latency, age of unsettled days, oldest ready job, expired leases, sync conflicts, stale sources and ledger reconciliation failures. Use opaque trace IDs. Never log calendar names, tokens, notes, health IDs or habit text. Alarm on any cross-owner result or ledger mismatch. Pilot targets are cached p95 below 500 ms and closure within five minutes. Require daily encrypted off-site exports and isolated restoration tests, including identity mapping. Disclose up to one day of potential data loss with successful daily backups. A 15-minute recovery point and four-hour restore are future targets requiring separately verified infrastructure. Stop workers during restore, replay erasures, reconcile jobs and ledger, then resume.

## Migration and implementation order

1. **Prove the first vertical slice.** Add the authenticated Edge entry, migrations, identity binding and two-account fixtures. Start with account, policy, habits, sizes, day, occurrences, check-ins, points, receipts, batches and jobs. Deliver a weekday habit → Today → Done → offline replay → undo → day close. Verify concurrent requests with separate database clients.
2. **Release the planner.** Add all calendar projections, task deferral, weekly targets, preference changes, limits, rest, energy, workload, reminder stacking, adaptive timing, history and export. Ship client outboxes, sign-out, deletion, observability and backup restoration before onboarding real users.
Introduce Clover with manual energy, optional city forecasts and local schedule coverage before the ten-person pilot. After connectors launch, include their coverage in the same policy.

3. **Connect external calendars.** Build Google read-only first, then Notion with a selected date property. Roll out per source after duplicate, stale, pagination, revocation and conflict tests. No two-way writes in this release.
4. **Extend the experience.** Add timing review, health matching, single-habit sharing and garden settlement behind independent flags. Require consent, replay and recovery tests for each.

Before switching a real journal, export the legacy snapshot and pin its revision. The signed-in owner must explicitly select the journal. Perform a dry run and show counts and rejected records. Import transactionally using a digest and one import manifest per account. Persist a map from legacy opaque IDs to UUIDs. Map Evening to Night, use starts or created as the daily rule start, keep exclusive archived dates, map date-keyed energy and pauses, and retain tier-only selections without marking them done. Map each action once and preserve original text, times and action IDs in legacy detail. Preserve original data for exceptions such as future edits or orphaned entries in the read-only backup until resolved. Resolve invalid rows before cutover. Treat a still-active pause as ongoing rest until the user resumes.

Prefer the next local boundary for cutover. Mark imported historic dates settled without triggering penalties or watering. Show the opening date and +100 explicitly. Count only dates on or after cutover for the first partial scoring week. Re-read the source revision before final commit, check totals and compare a sample export. Switch readers per account after reconciliation. Retain the old source read-only through acceptance. Before new writes rollback can return to the snapshot. After new writes freeze and reconcile a forward repair or restore the connected backup. Never overwrite newer changes with the old snapshot.

## Verification and limits

Open the PDF for the review and the Mermaid blocks in [diagrams.md](diagrams.md) for editing. From this directory, run `python erd.py` after SQL changes to refresh the six physical ER views. It checks table and foreign key coverage for this DDL format. Review cardinalities when constraints change. The PDF is a curated overview with selected columns. Edit `render.py` and run `python render.py` to rebuild it on Windows with ReportLab, Segoe UI, Georgia and Consolas.

The [rollback-only SQL suite](verify.sql) runs in a **new disposable database** with `psql -X -v ON_ERROR_STOP=1 -d <test-db> -f docs/backend/verify.sql`. It creates a private schema inside a transaction, exercises constraints and rolls back. It was run locally with PostgreSQL 18. The project's Docker target is PostgreSQL 17. Run the same suite on that image in CI. The SQL checks enforce storage invariants. They do not implement authorization, scoring, providers or scheduling.

Design references for implementation include [PostgreSQL constraints](https://www.postgresql.org/docs/17/ddl-constraints.html), [row locks](https://www.postgresql.org/docs/17/explicit-locking.html), [queue locking](https://www.postgresql.org/docs/17/sql-select.html), [OpenID Connect](https://openid.net/specs/openid-connect-core-1_0.html), [OAuth security best practice](https://datatracker.ietf.org/doc/html/rfc9700) and [OWASP object authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/).

