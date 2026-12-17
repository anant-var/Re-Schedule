# Re-Schedule • Editable diagrams

[Design decisions](README.md) · [Exact table definitions](schema.sql) · [Printable diagrams](Re-Schedule-Architecture.pdf)

## Deployment and dependencies

```mermaid
flowchart LR
  Pages[Cloudflare Pages] -->|static PWA| App
  subgraph Client
    App[Expo phone or web app] --- Local[Per-account cache and command queue]
  end
  App -->|sign in| OIDC[Supabase Auth with Google]
  App -->|HTTPS /v1| API
  subgraph Service
    API[Supabase Edge API] --> Domain[Shared application services]
    Cron[Supabase Cron] --> Worker[Bounded Edge jobs] --> Domain
    Domain --> DB[(Supabase PostgreSQL)]
    Worker -->|claim jobs| DB
    Worker --> Vault[Secret store]
    API --> Vault
  end
  API -->|verify token| OIDC
  Worker -->|read only| Providers[Google Calendar and Notion]
  Worker -->|city center only| MET[MET Norway]
  Cron -->|settle in SQL| DB
  Worker --> Push[Push provider]
  Push --> App
  DB --> Restore[Daily encrypted exports]
```

## UML class diagram

```mermaid
classDiagram
  class Account {
    +UUID id
    +Date scoringFrom
    +long syncVersion
    +resolveDay(instant)
  }
  class Habit {
    +UUID id
    +String kind
    +revise(effectiveDate)
    +archive(date)
  }
  class Rule {
    +Date effectiveFrom
    +String cadence
    +int target
    +isDue(date)
  }
  class Size {
    +String tier
    +String description
    +int minutes
  }
  class HabitDay {
    +Date day
    +Instant opensAt
    +Instant closesAt
    +setRest(flag)
    +settle()
  }
  class Occurrence {
    +String window
    +int revision
    +moveToday()
    +recordOutcome()
  }
  class CheckIn {
    +UUID actionId
    +String result
    +undo()
  }
  class WeekResult {
    +int target
    +int available
    +int completed
    +shortfall()
  }
  class PointEntry {
    +String reason
    +int delta
    +long balanceAfter
  }
  class Garden {
    +settleCare()
    +recordVisit()
  }
  Account "1" *-- "0..*" Habit
  Account "1" *-- "0..*" HabitDay
  Habit "1" *-- "1..*" Rule
  Rule "1" *-- "0..3" Size
  Rule "1" --> "0..*" Occurrence : defines
  HabitDay "1" *-- "0..*" Occurrence
  Occurrence "1" *-- "0..*" CheckIn : at most one live
  Habit "1" --> "0..*" WeekResult
  CheckIn "0..1" --> "0..2" PointEntry : credit and reversal
  WeekResult "0..1" --> "0..1" PointEntry : shortfall
  Account "1" *-- "0..1" Garden
  Garden ..> CheckIn : credited at close
```

## UML sequence • Replay-safe check-in

```mermaid
sequenceDiagram
  actor User
  participant App as Phone and local queue
  participant API as Edge API
  participant DB as PostgreSQL
  participant W as Worker
  User->>App: Done, Micro
  App->>App: Save intent and operation UUID
  App->>API: POST action with revision
  API->>API: Verify identity and account binding
  API->>DB: Begin, lock account, find receipt
  alt Same key and same digest
    DB-->>API: Prior acknowledgement
    API-->>App: Replay receipt
  else Wrong owner, closed or stale
    API->>DB: Roll back new command
    API-->>App: Error with safe recovery options
    App->>App: Keep intent for review
  else Valid open occurrence
    API->>DB: Insert result, credit if eligible, update revision
    API->>DB: Persist receipt, change batch and jobs, commit
    API-->>App: Action ID, balance and version
    App->>App: Reconcile and acknowledge local operation
    W->>DB: Claim due work in separate transaction
    W->>W: Recheck reminder eligibility
  end
```

## UML state • One scheduled occurrence

```mermaid
stateDiagram-v2
  [*] --> Open : scheduled
  Open --> Open : move or resize
  Open --> Done : confirm eligible result
  Open --> Skipped : skip
  Open --> Exceeded : confirm above limit
  Skipped --> Open : undo
  Exceeded --> Open : undo
  Done --> Open : undo on open day
  Done --> Done : resize or duplicate, no new credit
  Open --> Excused : rest
  Skipped --> Excused : rest
  Exceeded --> Excused : rest
  Done --> Excused : undo during rest
  Excused --> Open : resume if previously open
  Excused --> Skipped : resume previous skip
  Excused --> Exceeded : resume previous excess
  Done --> Frozen : close, keep credit
  Excused --> Frozen : close, zero
  Open --> Settle : close
  Skipped --> Settle : close
  Exceeded --> Settle : close
  Settle --> Frozen : fixed miss or defer to weekly bucket
  Frozen --> [*]
```

A rest toggle overlays an unfinished state. Resuming restores its previous outcome. Undo of a completed item during rest goes straight to excused. At week close, shortfall is charged once even if the worker retries.

## UML sequence • Calendar refresh and disconnect

```mermaid
sequenceDiagram
  participant App
  participant API
  participant DB
  participant Worker
  participant Provider
  App->>API: Refresh selected source
  API->>DB: Check owner and enqueue source revision
  API-->>App: Accepted, last successful timestamp
  Worker->>DB: Claim lease and read grant generation
  loop Each bounded page
    Worker->>Provider: Read with provider credential
    Provider-->>Worker: Items and next cursor
  end
  opt Disconnect while fetching
    App->>API: Delete connection
    API->>DB: Revoke, bump generation, purge and queue cleanup
  end
  Worker->>DB: Lock account, connection and source
  alt Complete snapshot and matching lease, generation and revision
    Worker->>DB: Replace cached span, publish cursor and commit
  else Stale or incomplete
    Worker->>Worker: Discard staging, retry only if authorized
  end
```

## UML sequence • Clover proposes a change

```mermaid
sequenceDiagram
  actor Person
  participant Today
  participant Edge
  participant DB as Supabase PostgreSQL
  Person->>Today: Low energy, opted into outdoor planning
  Today->>Edge: Request today's preview
  Edge->>DB: Read permissions, open slots, cached weather and garden
  Edge->>Edge: Rank eligible sizes and times, ignore stale weather
  Edge->>DB: Save a pending proposal with revisions
  Edge-->>Today: Reason, proposed time, expiry and options
  alt Keep plan
    Today->>Edge: Dismiss and silence this prompt
  else Accept
    Today->>Edge: Accept with operation key
    Edge->>DB: Lock, recheck and change this occurrence only
    DB-->>Edge: Receipt or stale preview
    Edge-->>Today: Show the verified outcome
  end
```

## Physical ER diagram

The following diagrams name the physical tables and every foreign key. Shared account roots repeat for readability. Each line reads from parent to child. A circle indicates optional participation, a bar indicates one and a crow's foot indicates many. The SQL contract carries the composite key columns, partial uniqueness and value checks.

<!-- generated from schema.sql -->

### Accounts and operation delivery

```mermaid
erDiagram
    account {
        uuid id PK
        text issuer
        text subject
        text state
        date scoring_from
        timestamptz next_close_at
        bigint sync_version
        timestamptz created_at
    }
    day_policy {
        uuid account_id PK, FK
        date effective_from PK
        text zone
        smallint boundary_minutes
    }
    device {
        uuid account_id PK, FK
        uuid id PK
        text platform
        text push_secret_ref
        timestamptz revoked_at
    }
    operation {
        uuid account_id PK, FK
        uuid id PK
        text request_digest
        text kind
        jsonb receipt
        timestamptz committed_at
    }
    change_batch {
        uuid account_id PK, FK
        bigint version PK
        jsonb changes
        timestamptz committed_at
    }
    job {
        uuid account_id PK, FK
        uuid id PK
        text kind
        text dedupe_key
        jsonb args
        timestamptz run_at
        text state
        timestamptz lease_until
        uuid lease_id
        integer attempts
        text last_error_code
    }
    legacy_import {
        uuid account_id PK, FK
        text digest
        integer revision
        jsonb id_map
        jsonb pause_intervals
        timestamptz imported_at
    }
    account ||--o{ day_policy : "account_id"
    account ||--o{ device : "account_id"
    account ||--o{ operation : "account_id"
    account ||--o{ change_batch : "account_id"
    account ||--o{ job : "account_id"
    account ||--o| legacy_import : "account_id"
```

### Scheduling and points

```mermaid
erDiagram
    habit {
        uuid account_id PK, FK
        uuid id PK
        text kind
        date starts_on
        date archived_on
        bigint revision
        text last_size
    }
    habit_rule {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        date effective_from PK
        text name
        text category
        text cadence
        smallint iso_mask
        smallint weekly_target
        text preferred_window
        time preferred_time
        integer limit_max
        text unit
    }
    habit_size {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        date effective_from PK, FK
        text size PK
        text description
        smallint minutes
    }
    habit_day {
        uuid account_id PK, FK
        date day PK
        text zone
        smallint boundary_minutes
        timestamptz opens_at
        timestamptz closes_at
        timestamptz settled_at
        boolean resting
        text energy
        bigint revision
    }
    occurrence {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        date day PK, FK
        date rule_from FK
        text chosen_size FK
        text day_window
        timestamptz planned_at
        boolean focus
        integer tally
        bigint revision
    }
    checkin {
        uuid account_id PK, FK
        uuid habit_id FK
        date day FK
        uuid action_id PK
        text result
        text source
        text source_key
        text reason
        timestamptz logged_at
        timestamptz undone_at
        jsonb detail
    }
    week_result {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        date monday PK
        smallint target
        smallint available
        smallint completed
        smallint shortfall
        timestamptz settled_at
    }
    point_entry {
        uuid account_id PK, FK
        bigint seq PK
        date day FK
        uuid habit_id FK
        uuid action_id FK
        date monday FK
        text reason
        integer delta
        bigint balance_after
        timestamptz posted_at
    }
    task {
        uuid account_id PK, FK
        uuid id PK
        text name
        text category
        date due_on
        text day_window
        timestamptz planned_at
        timestamptz remind_at
        smallint minutes
        timestamptz done_at
        bigint revision
    }
    account ||--o{ habit : "account_id"
    habit ||--o{ habit_rule : "account_id, habit_id"
    habit_rule ||--o{ habit_size : "account_id, habit_id, effective_from"
    account ||--o{ habit_day : "account_id"
    habit_day ||--o{ occurrence : "account_id, day"
    habit_rule ||--o{ occurrence : "account_id, habit_id, rule_from"
    habit_size |o--o{ occurrence : "account_id, habit_id, rule_from, chosen_size"
    occurrence ||--o{ checkin : "account_id, habit_id, day"
    habit ||--o{ week_result : "account_id, habit_id"
    account ||--o{ point_entry : "account_id"
    habit |o--o{ point_entry : "account_id, habit_id"
    checkin |o--o{ point_entry : "account_id, action_id, habit_id, day"
    week_result |o--o| point_entry : "account_id, habit_id, monday"
    account ||--o{ task : "account_id"
```

### Reminders, health and sharing

```mermaid
erDiagram
    reminder {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        boolean enabled
        time preferred_time
        boolean adaptive
        uuid after_habit_id FK
        bigint revision
    }
    health_link {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        text provider PK
        timestamptz granted_at
        timestamptz revoked_at
    }
    suggestion {
        uuid account_id PK, FK
        uuid habit_id FK
        uuid id PK
        date monday
        text kind
        jsonb proposal
        jsonb evidence
        bigint habit_revision
        text state
    }
    share_grant {
        uuid account_id PK, FK
        uuid id PK
        uuid habit_id FK
        uuid viewer_id FK
        text state
        timestamptz expires_at
        bigint revision
    }
    encouragement {
        uuid account_id PK, FK
        uuid grant_id FK
        uuid id PK
        text phrase
        timestamptz sent_at
    }
    habit ||--o| reminder : "account_id, habit_id"
    habit |o--o{ reminder : "account_id, after_habit_id"
    habit ||--o{ health_link : "account_id, habit_id"
    habit ||--o{ suggestion : "account_id, habit_id"
    account ||--o{ share_grant : "viewer_id"
    habit ||--o{ share_grant : "account_id, habit_id"
    share_grant ||--o{ encouragement : "account_id, grant_id"
```

### External calendars

```mermaid
erDiagram
    connection {
        uuid account_id PK, FK
        uuid id PK
        text provider
        text external_account
        text secret_ref
        text state
        bigint generation
    }
    calendar_source {
        uuid account_id PK, FK
        uuid id PK
        uuid connection_id FK
        text external_key
        text name
        text date_property
        boolean visible
        timestamptz synced_at
        date covered_from
        date covered_until
        bigint revision
    }
    calendar_item {
        uuid account_id PK, FK
        uuid source_id PK, FK
        text external_key PK
        text title
        timestamptz starts_at
        timestamptz ends_at
        date start_date
        date end_date
        boolean busy
        text url
        jsonb metadata
    }
    account ||--o{ connection : "account_id"
    connection ||--o{ calendar_source : "account_id, connection_id"
    calendar_source ||--o{ calendar_item : "account_id, source_id"
```

### Willowbrook

```mermaid
erDiagram
    garden {
        uuid account_id PK, FK
        text name
        boolean gentle
        boolean wildlife
        boolean protected
        smallint barrel
        smallint dry_days
        boolean loss_since_visit
        date last_visit
        integer active_weeks
        bigint revision
    }
    plot {
        uuid account_id PK, FK
        smallint slot PK
        text species
        text stage
        text condition
        date advanced_on
        boolean fenced
    }
    inventory {
        uuid account_id PK, FK
        text item PK
        integer quantity
    }
    visitor {
        uuid account_id PK, FK
        text species PK
        text nickname
        integer visits
        date fed_until
    }
    garden_event {
        uuid account_id PK, FK
        text event_key PK
        text kind
        date day
        uuid action_id FK
        jsonb payload
        boolean memorable
        timestamptz created_at
    }
    account ||--o| garden : "account_id"
    garden ||--o{ plot : "account_id"
    garden ||--o{ inventory : "account_id"
    garden ||--o{ visitor : "account_id"
    garden ||--o{ garden_event : "account_id"
    checkin |o--o{ garden_event : "account_id, action_id"
```

### Companion and weather

```mermaid
erDiagram
    companion {
        uuid account_id PK, FK
        text nickname
        boolean enabled
        boolean nudges
        smallint daily_cap
        time quiet_start
        time quiet_end
        boolean weather_opt_in
        text city_key
        bigint revision
    }
    habit_context {
        uuid account_id PK, FK
        uuid habit_id PK, FK
        boolean allow_suggestions
        boolean outdoor
        bigint revision
    }
    forecast_cache {
        text city_key PK
        timestamptz fetched_at
        timestamptz expires_at
        text last_modified
        jsonb hours
    }
    daily_proposal {
        uuid account_id PK, FK
        uuid id PK
        uuid habit_id FK
        date day FK
        bigint occurrence_revision
        text inputs_digest
        timestamptz suggested_at
        text size
        jsonb reasons
        timestamptz expires_at
        timestamptz nudged_at
        text state
    }
    account ||--o| companion : "account_id"
    habit ||--o| habit_context : "account_id, habit_id"
    companion ||--o{ daily_proposal : "account_id"
    occurrence ||--o{ daily_proposal : "account_id, habit_id, day"
```
