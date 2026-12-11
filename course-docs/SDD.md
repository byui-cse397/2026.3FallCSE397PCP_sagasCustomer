# Software Design Description

## Sagas — Experience Layer

| Document control | Value                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                                  |
| Version          | 0.4 — draft for team review                                                                                         |
| Prepared         | 2026-12-02                                                                                                          |
| Design baseline  | Fork `main` at `c0cbc4e` (1 December 2026), contract 2.8.0, Next.js 16                                              |
| Standard         | IEEE 1016-2009, Software Design Descriptions (design viewpoints; adapted, see §1.2)                                 |
| Related          | [SRS](./Sagas-Experience-SRS-draft.md) · [STP](./STP.md) · [SIP](./SIP.md) · [SDG](./SDG.md) · [Index](./README.md) |

## Contents

1. [Introduction](#1-introduction)
2. [Stakeholders and design concerns](#2-stakeholders-and-design-concerns)
3. [Context view](#3-context-view)
4. [Composition view](#4-composition-view)
5. [Dependency and logical view](#5-dependency-and-logical-view)
6. [Information view](#6-information-view)
7. [Interface view](#7-interface-view)
8. [Interaction view](#8-interaction-view)
9. [State dynamics view](#9-state-dynamics-view)
10. [Algorithm view](#10-algorithm-view)
11. [Deployment and resource view](#11-deployment-and-resource-view)
12. [Design decisions](#12-design-decisions)
13. [Planned designs](#13-planned-designs)
14. [Known design issues](#14-known-design-issues)
15. [Traceability](#15-traceability)
16. [Change record](#16-change-record)

## 1. Introduction

### 1.1 Purpose

This document describes how the experience layer is built: its parts, how they
depend on each other, the data they hold, the interfaces they offer and use,
and where they run. It describes the design as it is at the baseline commit,
and, separately in §13, the designs the backlog asks for that are not built
yet. The SRS says what the layer must do; this says how.

### 1.2 Standards approach

IEEE 1016-2009 organizes a design description as views, each following a
viewpoint chosen for a stakeholder concern. IEEE lists the standard as
inactive-reserved, but it is still the usual outline for an SDD. This document
uses the 1016 viewpoints that fit (context, composition, dependency, logical,
information, interface, interaction, state dynamics, algorithm) and adds one of
its own, deployment and resource, because hosting is a large part of this
layer's design. It is an adapted description, not a claim of conformance.

### 1.3 Scope

The experience layer's folders: `apps/web`, `apps/landing`, `apps/ui-api`,
`apps/db-warmer`, `packages/read-model` and `packages/terms`, plus the fork's
GitHub Actions workflows. The content and intelligence layers, and the shared
packages the sponsor owns (`packages/contracts`, `packages/fixtures`,
`packages/mock-apis`, `packages/brand`), appear only as things this layer
depends on.

### 1.4 Terms

Domain terms (site, record, claim, detail, passover, rendering, section,
composition, span) are defined in [SRS §1.4](./Sagas-Experience-SRS-draft.md#14-terminology-and-conventions)
and, authoritatively, in `packages/contracts/src/model.ts`. Design terms used
here:

| Term       | Meaning                                                                          |
| ---------- | -------------------------------------------------------------------------------- |
| Worker     | A Cloudflare Workers script. Each deployed part of this layer is one Worker.     |
| OpenNext   | `@opennextjs/cloudflare`, the adapter that runs the Next.js app inside a Worker. |
| Hyperdrive | Cloudflare's database connection service; the Workers reach Postgres through it. |
| Read model | This layer's own copy of the data, shaped for reading (`packages/read-model`).   |
| Mock       | A stand-in for another layer's API (`packages/mock-apis`), mounted by the site.  |

## 2. Stakeholders and design concerns

| Stakeholder                    | Concern                                                                    | Views      |
| ------------------------------ | -------------------------------------------------------------------------- | ---------- |
| Developers (now and next team) | Where code goes; what may import what; how data reaches a page             | 4, 5, 6, 8 |
| Sponsor                        | Cost; where it runs; that only the pipeline publishes; secrets kept safe   | 11, 12     |
| Other layers' teams            | Which APIs the site calls and how it switches from mocks to real APIs      | 7, 8       |
| Readers                        | Accessible, honest display: no scores, no addresses, thin is not failed    | 9, 10, 14  |
| Testers                        | Which functions hold the judgment, so they can be tested without rendering | 10, 15     |

## 3. Context view

Sagas has three layers built by three university teams. The sponsor owns the
shared model, the fixtures, and every hosted service. This layer reads the
shared model, hosts the site that brings the layers together, and calls the
other two layers' APIs.

```mermaid
flowchart LR
  reader([Reader's browser])
  subgraph cf[Cloudflare, sponsor's]
    landing[sagas-landing Worker<br/>sagasproject.org]
    app[Full app Worker<br/>test.sagasproject.org, planned P7]
    warmer[sagas-db-warmer Worker<br/>cron every 6 h]
    hd[(Hyperdrive<br/>sagas-supabase)]
  end
  supa[(Supabase sagas-project<br/>Postgres + PostGIS)]
  mapbox[Mapbox GL and Search Box]
  gh[GitHub Actions in the fork]
  content[Content layer API<br/>mock until its release merges]
  intel[Intelligence layer API<br/>mock until its release merges]
  reader --> landing
  reader --> app
  reader --> mapbox
  app --> hd --> supa
  warmer --> hd
  app -. SAGAS_CAPTURE_API .-> content
  app -. SAGAS_GRAPH_API .-> intel
  gh -- deploys --> landing
  gh -- deploys --> warmer
  gh -- deploys --> app
```

Boundaries that shape the design:

- The shared model is the sponsor's. A change to it is an upstream pull request
  decided at a specification meeting; this layer never edits
  `packages/contracts` or `packages/fixtures` (SRS EXP-CON-06).
- All hosted services are the sponsor's; the team deploys with a token limited to
  Workers (SRS EXP-CON-05, EXP-CON-09).
- Until the sponsor merges another layer's release, the site calls that
  layer's mock (SRS EXP-INT-01).

## 4. Composition view

### 4.1 Packages and apps

| Part                  | Responsibility                                                                                                      | Runs as                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `apps/web`            | The full app: map and list, narrative pages, terms page, `/dev` sandbox, read API routes, mock routes               | Next.js 16 server; a Worker through OpenNext |
| `apps/landing`        | The landing page: copy in `src/content.ts` rendered by a build script into one HTML and one CSS file; no JavaScript | Static assets on the `sagas-landing` Worker  |
| `apps/ui-api`         | The read API's future home, the local database (`docker-compose.yml`, port 5435) and its init SQL                   | Local Docker; API not yet built              |
| `apps/db-warmer`      | A scheduled read-only query that keeps the free Supabase project from pausing                                       | Worker `sagas-db-warmer`, Cron Trigger       |
| `packages/read-model` | Every read of this layer's data: `listSites()`, `getSiteState()`; the seed script                                   | Library imported by `apps/web`               |
| `packages/terms`      | Renders the contributor terms (`docs/TERMS.md`) safely, for the app and the landing page                            | Library                                      |

Consumed, not owned: `packages/contracts` (types, `pointsAt()`),
`packages/fixtures` (t0–t3 states, acceptance cases, neighbourhood shapes),
`packages/mock-apis` (the other layers' stand-ins), `packages/brand` (logo,
palette, type).

### 4.2 Inside `apps/web/src`

| Folder              | Holds                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`              | Routes. `page.tsx` (`/`), `dev/` (sandbox), `terms/`, `api/sites` (read API), `api/mock/[layer]/[[...path]]`, `api/test-worker/connection` (temporary)          |
| `features/map/`     | `MapView`, `MapDiscovery`, `MapCanvas` (Mapbox GL), `MapSearch` (address search), `MapUnavailable` (the list), `siteDiscovery` (filtering), `SiteIcon`          |
| `features/article/` | `ArticleView`, `ClaimView`, `PhraseClaims`, `ConfidenceIndicator`; stubs still to build: `SourcePanel`, `TranslationPanel`, `VersionTimeline`, `DetailDisputes` |
| `features/site/`    | `IntegrityBadge`; `SiteHeader` (stub)                                                                                                                           |
| `components/ui/`    | Generic pieces that know nothing about Sagas                                                                                                                    |
| `lib/`              | `queries.ts` (re-exports the read model), `layer-apis.ts` and `mocks.ts` (other layers), `dev-sandbox.ts` (the `/dev` switch)                                   |
| `cloudflare/`       | The Worker entry (`worker.ts`) and `database-env.ts`, which give the app Hyperdrive's connection string                                                         |

## 5. Dependency and logical view

```mermaid
flowchart TD
  pages[app/ routes<br/>server components] --> rm[packages/read-model]
  pages --> feat[features/*<br/>take props, never fetch]
  feat --> ui[components/ui<br/>no Sagas types]
  feat --> contracts[packages/contracts]
  rm --> contracts
  rm --> pg[(Postgres via DATABASE_URL)]
  pages --> la[lib/layer-apis<br/>callLayerApi]
  la --> mocks[lib/mocks → packages/mock-apis]
  la -. setting names a real API .-> real[Other layer's API]
  apiroutes[app/api/* route handlers] --> rm
  browser[Client components in the browser] --> apiroutes
```

Rules the design depends on (from `AGENTS.md` and `apps/web/README.md`):

1. **Pages read; components take props.** A route calls the read model and
   passes data down. This is what lets the same components render all four
   fixture states on `/dev` and, later, a database without change.
2. **Server components import `@sagas/read-model` directly.** They never fetch
   the site's own API. The API routes are for the browser.
3. **`components/ui` never imports `@sagas/contracts`.** Anything that knows
   what a claim is belongs in `features/`.
4. **Every read of this layer's data goes through `packages/read-model`.**
5. **Other layers are settings.** Server code calls `callLayerApi(layer, path)`;
   browser code receives `captureApi()` or `graphApi()` from a server component.
   No page writes a mock's path, and nothing falls back to a mock when a real
   call fails.
6. **The judgment lives in pure functions** (`bandFor`, `supportSummary`,
   `filterSites`), separate from markup, so it can be tested without rendering.

## 6. Information view

### 6.1 Shared model

The types come from `packages/contracts/src/model.ts` (contract 2.8.0). The
ones this layer reads most:

| Type                             | What the layer uses it for                                                                           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Site`                           | Map pins, the list, search (`name`, `aka`), pin position from `coordinates`, `[longitude, latitude]` |
| `GraphState`                     | Everything known about a site as of a time (`asOf`): claims, records, contributors, sections         |
| Claim                            | Text, `relation` (`extension` or `dispute`), `target` with `details`, source and evidence records    |
| `Section`, `Composition`, `Span` | The narrative passages and the phrases that lead back to claims                                      |
| Passover                         | `{ id, claimId, contributorId, kind, createdAt }`; only counts appear in a claim's state             |

Both `site.address` and `site.coordinates` are in the contract. The design
must never show or search the address (§14, D-01), and, before real place data,
must not send either one to the browser (§14, D-02; proposed SRS EXP-CON-12).

### 6.2 The read model's storage

Local and hosted, the read model is one table, created by
`apps/ui-api/docker/init/02-read-model.sql` and by the seed:

```sql
CREATE TABLE IF NOT EXISTS experience_read_model (
  slug        text NOT NULL,
  state_id    text NOT NULL,
  position    integer NOT NULL DEFAULT 0,
  site        jsonb NOT NULL,
  graph_state jsonb NOT NULL,
  PRIMARY KEY (slug, state_id)
);
```

One row per site per fixture state: six sites times four states. The seed
(`packages/read-model/scripts/seed.ts`, run by `pnpm --filter @sagas/ui-api db:seed`)
empties and reloads the table in one transaction, using `DATABASE_URL`. On
24 November the same seed loaded the hosted database (24 rows in `public`).

The read model reads every row once, when the server process starts, and keeps
them in memory, so its functions stay synchronous. Consequences:
the server and `next build` need the database; a re-seed needs a restart (and
a rebuild for pages rendered at build time).

### 6.3 Data the layer does not hold yet

| Data                     | Planned design                                                                                        | Story |
| ------------------------ | ----------------------------------------------------------------------------------------------------- | ----- |
| Passovers                | A first migration in `apps/ui-api` creates a passovers table in the experience layer's own schema     | Da8   |
| Contributions with times | Replace per-state rows with contributions; `getSiteState(slug, asOf)` folds them with `reduceToState` | Da11  |
| Neighbourhoods per site  | Read model returns each site's containing neighbourhood from `packages/fixtures/geo/`                 | Da9   |
| Uploaded files           | Only the file's key is stored; links are made fresh each time                                         | P13   |

## 7. Interface view

### 7.1 Routes the app serves

| Route                                      | Kind              | What it does                                                                                                                           |
| ------------------------------------------ | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                        | Page, prerendered | The map with its list (all six sites) and the corner shop's article at t3                                                              |
| `/dev`                                     | Page, dynamic     | All components against t0–t3, with acceptance criteria; 404 unless `SAGAS_DEV_SANDBOX` allows it                                       |
| `/terms`                                   | Page, prerendered | The contributor terms from `docs/TERMS.md`                                                                                             |
| `/api/sites`, `/api/sites/[slug]`          | JSON, GET         | The read API for the browser, over the same read-model functions; returns full `Site` objects, address and coordinates included (D-02) |
| `/api/mock/capture/*`, `/api/mock/graph/*` | JSON              | The shared mocks of the other two layers                                                                                               |
| `/api/test-worker/connection`              | JSON, temporary   | The P4 test Worker's database check; removed with the test Worker's clean-up                                                           |

Pins and list entries link to `/sites/<slug>`, which does not exist yet (M4).

### 7.2 Settings

| Setting                                                                       | Read by                            | Purpose                                                                                                                |
| ----------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                | `packages/read-model`              | Postgres to read. Local default `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read`; on a Worker, Hyperdrive's string |
| `NEXT_PUBLIC_MAPBOX_TOKEN`                                                    | Map components (browser)           | A public `pk.` token. Without it, the map area shows the list                                                          |
| `SAGAS_CAPTURE_API`, `SAGAS_GRAPH_API`                                        | `lib/layer-apis.ts`                | The other layers' API addresses; unset means the mounted mock                                                          |
| `SAGAS_DEV_SANDBOX`                                                           | `lib/dev-sandbox.ts`               | `/dev` on or off; off in production builds unless set to `on`                                                          |
| `SAGAS_CONNECTION_CHECK`, `SAGAS_DIRECT_DATABASE_URL`, `SAGAS_DATABASE_ROUTE` | Test Worker route and Worker entry | P4 test only; removed with the test Worker's clean-up                                                                  |

### 7.3 External interfaces

| Interface                     | Use                                                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mapbox GL                     | Draws the map and pins (`MapCanvas`)                                                                                                                                                                         |
| Mapbox Search Box API         | `/suggest` and `/retrieve`, grouped by a UUID session token that renews after 120 s without activity, after 50 suggests, or on a retrieve, a clear or a token change (`MapSearch`); results are never stored |
| Cloudflare Hyperdrive binding | `HYPERDRIVE` in the Wrangler configuration; `worker.ts` copies its connection string into `DATABASE_URL`                                                                                                     |
| Other layers                  | HTTP through `callLayerApi()`; the mocks' routes are listed in `packages/mock-apis/README.md`                                                                                                                |

## 8. Interaction view

### 8.1 A page request on a Worker

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as worker.ts
  participant O as OpenNext / Next.js
  participant R as read-model
  participant H as Hyperdrive
  participant P as Supabase Postgres
  B->>W: GET /dev
  W->>W: hyperdriveVars(env) → DATABASE_URL
  W->>O: fetch(request, env + vars)
  O->>R: first import loads the module
  R->>H: SELECT all rows (one connection, closed in the request)
  H->>P: query
  P-->>R: rows, kept in memory
  O-->>B: HTML rendered from props
```

Prerendered pages (`/`, `/terms`) are served from OpenNext's static-assets
cache and do not query the database per request.

### 8.2 Landing page publication

A merge to `main` → `ci.yml` passes → `deploy-landing.yml` starts (workflow
run) → it stops if the commit is no longer the newest on `main` → while
`LANDING_DEPLOY_ENABLED` is not `true` it runs `wrangler deploy --dry-run`;
when it is, `build --release` refuses unapproved or changed copy, then
`wrangler deploy` publishes `dist/` to `sagas-landing`.

### 8.3 The warmer's run

Cron `17 */6 * * *` (UTC) → the Worker's scheduled handler → one query,
`SELECT now() AS at, count(*)::int AS tables …`, inside a read-only transaction,
through Hyperdrive → one `warmed` log line with the database's own time, or a
`warm-failed` line with a kind and a hint, never the connection string.

### 8.4 A phrase opens its claims

The reader selects an underlined phrase (a native button) → `PhraseClaims`
lists the claims behind its span, ordered by supplied weight, with extensions
nested under the claim they add to, and the span's detail words highlighted
(`ClaimView`) → closing it, or a change of fixture state, returns focus to the
phrase.

## 9. State dynamics view

| Thing                | States and transitions                                                                                                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing copy         | `draft` (draft banner, `noindex`, release build refused) → `approved` with a link, a date and a copy fingerprint; any visible wording change after approval invalidates the fingerprint and needs a new approval |
| Landing deploys      | Off (dry run on every merge) ↔ on (`LANDING_DEPLOY_ENABLED=true`)                                                                                                                                                |
| Map search session   | New token → suggests (up to 50, with less than 120 s between them) → retrieve, clear or token change → new token                                                                                                 |
| List area filter     | Anywhere on the map ↔ visible map area ("Filter to map area" / "Show all places"); the text filter is kept across both                                                                                           |
| Phrase panel         | Closed ↔ open; closing returns focus to the phrase                                                                                                                                                               |
| `/dev` fixture state | t0 → t1 → t2 → t3, the selected one marked; the article re-renders, including t0 without sections                                                                                                                |
| Hosted database      | Active ↔ paused (after about a week without activity; only the sponsor resumes it); the warmer keeps it active                                                                                                   |
| Other layer's API    | Mock (setting unset) ↔ real (setting names it); changed only by a person                                                                                                                                         |

## 10. Algorithm view

| Function                       | Where                                                 | What it decides                                                                                                                                                   |
| ------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bandFor`                      | `features/site/IntegrityBadge.tsx`                    | A place's documentation band (Thin, Growing, Well documented, Richly documented) and an invitation, never a failure word, never decreasing as the record improves |
| `supportSummary`               | `features/article/ConfidenceIndicator.tsx`            | Describes support by independent records, never by agreement; silence is not doubt                                                                                |
| `filterSites`, viewport filter | `features/map/siteDiscovery.ts`, `MapUnavailable.tsx` | Case-insensitive text match and the visible-area filter, including wrapped longitudes. **Defect:** matches `site.address` (D-01)                                  |
| Phrase ordering                | `features/article/PhraseClaims.tsx`                   | Claims by supplied weight; extension chains nested once each; the weight itself never shown                                                                       |
| Detail highlighting            | `features/article/ClaimView.tsx`                      | Highlights a detail at its own position; merges nested or overlapping details; tells repeated words apart                                                         |
| `copyHash`                     | `apps/landing/src/approval.ts`                        | Fingerprint of every visible word on the landing page, for approval                                                                                               |
| `hyperdriveVars`               | `cloudflare/database-env.ts`                          | Turns a Hyperdrive binding into `DATABASE_URL`; nothing when there is no usable binding                                                                           |
| `WarmError.from`               | `apps/db-warmer/src/warm.ts`                          | Sorts a failed run into a kind a reader can act on                                                                                                                |

## 11. Deployment and resource view

| Deployed part     | Worker            | Address                              | Deployed by                                      | Status                              |
| ----------------- | ----------------- | ------------------------------------ | ------------------------------------------------ | ----------------------------------- |
| Landing page      | `sagas-landing`   | `sagasproject.org` (`www` redirects) | `deploy-landing.yml`, after CI, every merge      | Live since 19 Oct                   |
| Database warmer   | `sagas-db-warmer` | none (no `workers.dev`, no route)    | `db-warmer.yml`, manual                          | Running since 21 Nov                |
| P4 test Worker    | `sagas-app-test`  | `workers.dev` only                   | `p4-test-worker.yml`, manual (`test` / `delete`) | Tested and deleted; files to remove |
| Full app, preview | planned           | `test.sagasproject.org`              | a P7 workflow                                    | Planned for 7 Dec                   |
| Full app, public  | planned           | `app.sagasproject.org`               | upstream workflows (P12)                         | Week of 14 Dec                      |

Resources:

- **Plan:** Workers Free. The CPU limit is 10 ms per request. The P4 test
  measured about 7 ms median for `/` and about 14 ms for `/dev`, which renders
  every site at once (#11, 25 and 27 Nov). The sponsor chose to stay on Free and
  size for a handful of visitors; OpenNext's cache interception is the next
  thing to try (SRS EXP-QUA-05).
- **Database:** Supabase Free, one project shared by three layers (500 MB),
  PostGIS in `extensions`, SSL enforced. A Worker cannot connect directly,
  because the certificate chains to Supabase's own CA; Hyperdrive connects to
  the Direct connection host with SSL mode Require, caching off.
- **Secrets:** `CLOUDFLARE_API_TOKEN` (Workers only; expires at the end of the
  semester) and `SUPABASE_DATABASE_URL` as repository secrets. The warmer has
  no secret: it uses the Hyperdrive binding. The Cloudflare `account_id` in the Wrangler
  files is not a secret.

## 12. Design decisions

| Decision                                                               | Status                                                                                                                     | Record                                                                         |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Landing page is static HTML in its own app, no JavaScript              | Decided by the team, 14 Oct                                                                                                | [0001](../apps/web/docs/decisions/0001-landing-page-as-static-html.md)         |
| The full app opens on the map and its list                             | Proposed, 3 Nov; team review pending                                                                                       | [0002](../apps/web/docs/decisions/0002-full-app-home.md)                       |
| Move to Next.js 16 before publishing the app                           | Approved by the sponsor (6 and 8 Nov); merged #62                                                                          | [0003](../apps/web/docs/decisions/0003-move-to-nextjs-16.md)                   |
| Mapbox Search Box for address search                                   | The record says "sponsor decision pending"; the sponsor answered on #67 (20 Nov): free tier, own tokens, no stored results | [0004](../apps/web/docs/decisions/0004-address-search.md)                      |
| Landing page on Cloudflare Workers Free, owned by the sponsor          | Approved 9 Oct (the proposal's header still says draft)                                                                    | [P2 proposal](../apps/web/docs/proposals/P2-hosting-and-domain-proposal.md)    |
| Full app on Cloudflare Workers; Render as fallback                     | Approved 8 Nov                                                                                                             | [P4 proposal](../apps/web/docs/proposals/P4-full-app-hosting-proposal.md); #11 |
| Reach Postgres through Hyperdrive, not directly                        | Forced by Supabase's CA (14 and 21 Nov)                                                                                    | #34; #11, 20 Nov                                                               |
| Read model as JSON snapshots per fixture state, loaded at start        | Delivered in Da1; events versus snapshots still to be written up                                                           | #20; #26                                                                       |
| Warmer on a Cloudflare Cron Trigger, read-only, every six hours        | Delivered in P8                                                                                                            | #74; `apps/db-warmer/README.md`                                                |
| Other layers behind settings with mounted mocks, no automatic fallback | Delivered in Da12                                                                                                          | #81; `apps/web/README.md`                                                      |

## 13. Planned designs

What the backlog asks for and how it is expected to fit this design. None of
it is built at the baseline.

| Story   | Design notes                                                                                                                                                                       | Undecided                                                  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| M4      | A page route `app/sites/[slug]/page.tsx` that calls `getSiteState(slug, …)`; the pins and list already link there                                                                  | Which state a public page shows                            |
| M8      | Place each pin at a deterministic spot inside its neighbourhood, computed from the shape and the places in it, never from the site's coordinates; the list names the neighbourhood | Spacing rule; places outside every shape go to the sponsor |
| M6, Da9 | Draw shapes from `packages/fixtures/geo/` with source and licence credited on the map; the read model returns each site's neighbourhood                                            | —                                                          |
| Da8     | A first migration in `apps/ui-api`; a passovers table in the experience layer's own schema; the list of what else needs saving                                                     | Migration tool; write route                                |
| Da11    | Store contributions with times; `getSiteState(slug, asOf)` folds them with `reduceToState`                                                                                         | Whether to keep the in-memory load                         |
| D2      | Explore mode from a site's page; passovers held for the visit until Da8                                                                                                            | Interaction design for extend and dispute                  |
| P7, P6  | A deploy workflow like the landing page's for the full app, using `worker.ts` and the Hyperdrive binding, with the sponsor attaching `test.sagasproject.org`                       | Cache interception; which team member's Mapbox token       |
| P12     | Move the deploy workflows upstream in release 2, secrets listed by name                                                                                                            | —                                                          |
| P13     | Upload and read links against `sagas-media-test` from S3 settings; store only keys                                                                                                 | `S3_FORCE_PATH_STYLE` for R2                               |
| P9      | Bring the content layer's screens under `/contribute`, calling `SAGAS_CAPTURE_API`                                                                                                 | Waits for the content layer's `App` export                 |

## 14. Known design issues

| ID   | Issue                                                                                                                                                                                                                                                                                                                 | Effect                                                                                                  | Fix                                                                                                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| D-01 | `siteDiscovery.ts` includes `site.address` in the searchable text, and `MapUnavailable.tsx` shows it and says "Search by name, alternate name, or address"                                                                                                                                                            | Against SRS EXP-MAP-03 and EXP-CON-07; went upstream in release 1                                       | Match on `name` and `aka` only; show the city, not the address (#67, 20 Nov)                                                              |
| D-02 | `MapView.tsx` hands each full `Site` to the client component `MapDiscovery`, so its `address` and `coordinates` are serialized into the page; `/api/sites` returns them too, and `/api/sites/[slug]` returns the whole state with each record's `capturedLocation`; `MapCanvas.tsx` places pins at `site.coordinates` | Proposed SRS EXP-CON-12 and EXP-MAP-12 not met; harmless with invented fixtures, blocks real place data | Pass the browser only what it shows (name, other names, neighbourhood, a neighbourhood-based position) and trim the API to match, with M8 |
| I-02 | The read model loads every row at start-up                                                                                                                                                                                                                                                                            | Restart after a seed; `next build` needs a database; whole-site memory                                  | Da11 and a bounding-box query (B4)                                                                                                        |
| I-03 | `/dev` renders every site at once                                                                                                                                                                                                                                                                                     | About 14 ms CPU on Workers Free                                                                         | Measure a single site page once M4 exists; keep `/dev` off the public site                                                                |
| I-04 | `SourcePanel`, `TranslationPanel`, `VersionTimeline`, `DetailDisputes` and `SiteHeader` are still stubs                                                                                                                                                                                                               | Attribution and translation requirements not met                                                        | C3, C4, N7 and the page work                                                                                                              |
| I-05 | The P4 test Worker's files are still in the fork                                                                                                                                                                                                                                                                      | Unused route and settings                                                                               | The clean-up pull request listed at the top of `p4-test-worker.yml`                                                                       |
| I-06 | A mock keeps what it is sent in memory, and pages and route handlers get separate copies                                                                                                                                                                                                                              | A write through one is not visible through the other                                                    | Build on the fixture data; treat a write's response as its only answer (`lib/mocks.ts`)                                                   |

## 15. Traceability

| Design element                                                                    | SRS requirements                                           |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `features/map/*`                                                                  | EXP-MAP-01 to -05, EXP-QUA-01, EXP-CON-07, EXP-CON-12      |
| `features/article/*`                                                              | EXP-NAR-01 to -08, EXP-REF-01 to -07, EXP-CON-01           |
| `features/site/IntegrityBadge`                                                    | EXP-MAP-04, EXP-NAR-06                                     |
| `packages/read-model`, seed                                                       | EXP-DAT-01 to -04, EXP-DAT-10, EXP-QUA-04                  |
| `lib/layer-apis.ts`, `lib/mocks.ts`, mock route                                   | EXP-INT-01, EXP-CON-08                                     |
| `lib/dev-sandbox.ts`                                                              | EXP-NAR-07, EXP-CON-10                                     |
| `cloudflare/worker.ts`, `database-env.ts`                                         | EXP-DAT-10, EXP-QUA-05, EXP-CON-09                         |
| `apps/landing`                                                                    | EXP-DEL-03, EXP-CON-04, EXP-UI-01, EXP-UI-03, EXP-UI-04    |
| `apps/db-warmer`                                                                  | EXP-DEL-12, EXP-CON-11                                     |
| `packages/terms`, `app/terms`, layout footer                                      | EXP-UI-01                                                  |
| Workflows (`ci.yml`, `deploy-landing.yml`, `db-warmer.yml`, `p4-test-worker.yml`) | EXP-DEL-01, EXP-DEL-03, EXP-DEL-10, EXP-DEL-12, EXP-CON-09 |

## 16. Change record

| Version | Date       | Change                                                                                             | Approval |
| ------- | ---------- | -------------------------------------------------------------------------------------------------- | -------- |
| 0.1     | 2026-12-02 | First design description, at `c0cbc4e`                                                             | Pending  |
| 0.2     | 2026-12-02 | After document review: D-02 (place data reaching the browser); `coordinates` field named correctly | Pending  |
| 0.3     | 2026-12-02 | D-02 names the per-site route and record locations                                                 | Pending  |
| 0.4     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88)         | Pending  |
