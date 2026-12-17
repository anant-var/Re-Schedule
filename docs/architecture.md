# Architecture and data contracts

For the 38-screen connected design, see [Backend architecture, UML, API and database](backend/README.md). This page describes the current local implementation and earlier design direction.

## Current local scheduler

```mermaid
flowchart LR
  A[Calendar, Today, Habits, Progress, Settings] --> B[Shared TypeScript habit rules]
  A --> C[Same-origin local API]
  C --> D[Docker PostgreSQL and persistent volume]
  A --> E[IndexedDB in browser-only mode]
```

Expo Router serves the calendar at the root. Section links carry a view query parameter and a selected civil date can be opened as a daily schedule. Native HTML controls and table headers provide keyboard and screen reader structure. Domain rules live in `src/shared/domain.ts` and have no UI or database dependencies. Daily calendar cells show scheduled habits from their start date through archive, and retain existing check-ins.

Each entry uses a composite key of local date and habit ID. A completion or skip captures its tier, action ID, description, window, and UTC timestamp. The local export includes version 1, habit definitions, entries, energy, and pauses. Undo applies only while its action is still stored.

The localhost API exposes `GET /api/journal` and `PUT /api/journal`. It stores a single schedule in PostgreSQL JSONB and checks a revision on writes. Concurrent stale writes return 409 so the UI refreshes and asks the user to retry. The single schedule is deliberately scoped to local use. It can later be split into indexed tables when account ownership and cross-device history need database queries. A Docker named volume preserves the data across container restarts.

The browser-only preview uses IndexedDB transactions. A missing API enables browser-only mode. A PostgreSQL outage displays an error because writing to an independent browser copy would split the schedule. An initial database with revision zero can copy a prior IndexedDB journal on the same origin if one exists. Clearing the database later increments its revision and does not reimport the old copy.

## Connected design

```mermaid
flowchart LR
  W[Web IndexedDB] --> S[Authenticated sync operations]
  M[Mobile SQLite] --> S
  S --> P[Managed database]
  P --> J[Reminders and suggestions]
```

Expo remains the shared shell. Build native screens with the same domain rules and a device storage adapter. Add sign-in, ownership, and per-account data before a shared deployment. Docker PostgreSQL is the local implementation. A hosted PostgreSQL option can be assessed when cross-device sync and deployment are in scope.

| Concept | Contract |
| --- | --- |
| User preferences | Server-verified owner, timezone, reminder settings, and individual consent flags. |
| Habit | Stable ID and owner, tier descriptions, configured windows, effective dates, revision, archive marker. |
| Occurrence | Stable ID, parent habit, scheduled date and IANA timezone, original configuration snapshot. At most one score per occurrence. |
| Check-in | Occurrence ID, unique operation ID, expected revision, type, selected tier or reason, UTC time. |
| Energy and pause | Per-date energy, pause intervals and frozen score behavior. Rules reuse the shared TypeScript implementation or shared fixtures. |
| Suggestions | Reason, presented change, source window, requested revision, and accept or dismiss state. Phase 2. |

Provide authenticated operations for plan reads, habit mutations, check-in and undo, energy, pause, sync, export, and deletion. Process each mutation transactionally. A repeat of an operation returns its prior acknowledgement. A revision conflict returns current data and preserves local pending work so the user can reconcile. A deleted account rejects sync and cannot be recreated by a stale device.

Cache only the web shell in the service worker. Store account-specific cached plans and pending operations in the local journal, separate from static caches. Sync at startup, on focus, and on reconnect while the app is open. Use least-privilege database access and two-account authorization tests. Keep service keys and integration credentials server-side. Store UTC event time plus original local day and timezone to preserve history during travel.

See [Expo Router](https://docs.expo.dev/router/introduction/), [Expo PWA guidance](https://docs.expo.dev/guides/progressive-web-apps/), and [Docker Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/).
