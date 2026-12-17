# Implementation roadmap and release checks

Use the [phase-by-phase plan](development-plan.md) and [screen and sprint backlog](delivery-backlog.md) for the connected app. The milestones below preserve the earlier preview roadmap. Use the P0–P10 numbering in the new plan for current scheduling.

The [expanded product plan](../product/Re-Schedule-Concept.md) specifies the proposed 100-point model, twelve competitor-inspired features, delivery order and acceptance scenarios. The milestones below document the existing implementation path.

| Milestone | Work | Release gate |
| --- | --- | --- |
| 1. Browser preview | Create and size habits, check in, undo, review Momentum, pause, manage browser data. | One real check-in survives reload, scores once, and can be undone. Keyboard and narrow layouts support the main flow. |
| 2. Local scheduler | Add the Calendar, habit start dates, and Docker PostgreSQL storage. | A habit appears from its start date onward, survives a PostgreSQL connection restart, and does not silently overwrite competing edits. |
| 3. Connected web MVP | Add account sign-in, transactional sync, cache the web shell, account export/deletion, staging deploy, and settings. | A cached plan reopens offline. Reconnection creates one canonical result. Wrong-account and deleted-account submissions fail. |
| 4. Mobile MVP and beta | Use iOS and Android dev builds for the same journey, account and device sync, and travel behavior. Test with a small group. | No unresolved data loss or account isolation defects. Routine check-in takes under 30 seconds. |
| 5. Smart adaptation | Add explanations, suggestion approval, time shifting, one-habit restart, weekly review, and native reminder actions. | Notifications respect pause and rest. Permanent changes require approval. Rescheduling preserves occurrence identity. |
| 6. Context and insights | Add calendar availability, opt-in busy protection, optional mobile sleep input, detailed friction views, and broader offline changes. | Revocation, stale data, and missing integrations leave manual tracking usable. |

## Test matrix

- Verify Momentum and calendar boundaries with deterministic domain tests. Include duplicate actions, pause, archiving, travel, and daylight-saving transitions where relevant.
- Verify browser creation, keyboard use, reload, skip and undo, persistence errors, multiple tabs, and narrow viewports. Expand to supported Chrome, Edge, Firefox, Safari, and native device builds before public release.
- For connected releases, test two accounts, account deletion followed by stale sync, browser sign-out with pending work, service worker upgrades, and unauthenticated access denial. Check data export for completeness without exposing secrets.
- Check touch targets, focus, headings and landmarks, contrast, larger text, and screen readers on web and mobile.

## Operations before beta

Use separate development, staging, and production services. Run lint, type checks, domain tests, a browser workflow, and a web export before release. Apply database changes through versioned migrations, test backups by restoring into staging, and keep a rollback copy of the last web build. Monitor error and retry counts without recording habit names, reasons, calendar titles, or sleep records. Keep device permission requests tied to feature use. Review calendar and health access on each platform before release.
