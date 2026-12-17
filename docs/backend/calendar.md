# Read-only calendar connectors

Screens 01–08 and 29–30 share one calendar projection. An authenticated Supabase Edge Function reads private PostgreSQL projections. Supabase Cron dispatches bounded Edge jobs for external reads outside database transactions. A worker here is one invocation. Cap pagination below runtime limits and request a smaller source on overflow. The app can move a local habit around a meeting. Imported records cannot create check-ins, earn points, water plants or edit the provider.

## Account and source ownership

Start authorization with `POST /v1/connections/start`. Bind short-lived, single-use OAuth state to the signed-in account, provider and exact redirect URI. Exchange codes on the server. Keep tokens in a secret store referenced by `connection.secret_ref`. Serialize refreshes per connection and atomically replace rotated credentials. Keep tokens out of client URLs, jobs, analytics and logs.

| Provider | Minimum access and identity | One selected source |
| --- | --- | --- |
| Google | Request `openid` and two [read-only scopes](https://developers.google.com/workspace/calendar/api/auth). Prefix both `calendar.calendarlist.readonly` and `calendar.events.readonly` with `https://www.googleapis.com/auth/`. Request [offline access](https://developers.google.com/identity/protocols/oauth2/web-server) and use the [validated Google subject](https://developers.google.com/identity/openid-connect/openid-connect) as `external_account`. | Use the concrete calendar ID, including when selecting the primary calendar. |
| Notion | Public OAuth connection with Read content only. Identify the grant by workspace and bot ID. Follow [token rotation](https://developers.notion.com/guides/authorization/overview). | Store the shared data source ID and the selected date property's stable ID. Verify both against the [source schema](https://developers.notion.com/reference/retrieve-a-data-source). |

Select via `POST /v1/sources`, edit via `PATCH /v1/sources/{id}` and refresh via `POST /v1/sources/{id}/refresh`. Check ownership on every call. Hiding excludes a source from display and conflict checks while retaining its grant. A property change invalidates the old projection. Increment the revision and refetch. Never fetch arbitrary provider URLs from clients.

## Snapshot algorithm

1. Coalesce refresh requests into one pending `job` per source revision. Capture account, connection ID and generation, source ID and revision, and coverage `[today − 60 days, today + 120 days)` in the account zone. Flag uncovered dates as incomplete so missing data never looks like free time.
2. Stage normalized items in bounded worker memory. Key each by `(account_id, source_id, external_key)`. Limit each run by time, pages and bytes. Reject repeated cursors, missing required fields and incomplete results. Discard failed staging.
3. In one short `pg` transaction, lock account, connection and source in order. Recheck active ownership, grant, generation, revision and job lease. Discard stale runs. Replace that source's cached window with the complete snapshot, removing cancellations, moved-out events and expired coverage. Update `covered_from`, `covered_until`, `synced_at`, source revision and `account.sync_version` together. Invalidate affected client ranges.
4. Schedule regular reconciliation even with push enabled. Optional [Google notifications](https://developers.google.com/workspace/calendar/api/guides/push) require a matching channel, secret token and resource ID plus renewal before expiry. Verify [Notion signatures](https://developers.notion.com/reference/webhooks) against the original body. Both only trigger a refresh.

### Google Calendar

Call [events.list](https://developers.google.com/workspace/calendar/api/v3/reference/events/list) with `singleEvents=true` and RFC 3339 bounds `timeMin` and `timeMax`. Pad for source-zone midnight, then filter locally. Follow `nextPageToken` even on empty pages. Keep the [event ID](https://developers.google.com/workspace/calendar/api/v3/reference/events) as key and retain series ID and original start in metadata to track moved instances. Omit cancelled instances. Transparent events never block time. Google date-only ends are already exclusive. This bounded strategy does not mix time bounds with incremental sync tokens.

### Notion

Pin [Notion-Version](https://developers.notion.com/reference/versioning) to `2026-12-01`. [Query the data source](https://developers.notion.com/reference/query-a-data-source) using `result_type=page` and repeat `filter_properties` for title and the selected property ID. Follow `next_cursor` as `start_cursor` until `has_more=false`. Reject any `request_status.type=incomplete`, including the 10,000-result cap. Require a smaller source for the pilot. Scan dated pages and test overlap locally to retain ranges starting before the window. A missing property is a schema error. An explicitly null date removes an entry. Use page ID as key and import only materialized pages.

Interpret [date values](https://developers.notion.com/reference/page-property-values) using their explicit offset or IANA zone. Preserve the original end in metadata. Treat a date-only range as inclusive in the UI, adding one day to its last date for storage. Give a timed deadline without an end a 15-minute display interval and `busy=false`. Only explicit timed ranges block slots.

## Projection and recovery

- `GET /v1/calendar?from=2026-12-01&until=2027-01-01&zone=Asia%2FKolkata` combines owned local plans and visible sources. Accept at most 62 days in `[from, until)`. Convert both midnights in the query zone to instants for `starts_at < until AND ends_at > from`. Compare date-only spans as dates. Calendar days use midnight even with a 4 am habit boundary. Keep Anytime separate. Merge busy intervals before suggesting gaps. Recheck the chosen local occurrence revision and coverage before moving it.
- Cache only title, time span, busy flag, provider link and essential recurrence identifiers. On timeout, quota or server error, expose the last successful timestamp and Retry. Respect [Google rate-limit reasons](https://developers.google.com/workspace/calendar/api/guides/errors) and [Notion Retry-After](https://developers.notion.com/reference/request-limits), then use bounded backoff with jitter.
- On confirmed permission loss, suppress affected rows immediately and require reauthorization. `DELETE /v1/connections/{id}` sets `revoked`, increments generation, purges items, cancels pending jobs and invalidates device copies on sync. Revoke the grant where supported and erase its secret. A late worker cannot recreate a disconnected source.

## Release tests

Verify an all-day event crossing DST, adjacent meetings, a moved recurring exception, two accounts selecting the same calendar ID, and a renamed Notion date column. Interrupt the last page, return a capped query, then disconnect during a retry. Expect no partial deletion, cross-account reads, stale resurrection or point changes.
