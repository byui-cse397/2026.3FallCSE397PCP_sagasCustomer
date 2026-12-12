# Software Design Description

## Sagas — Experience Layer

| Document control | Value                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                                  |
| Version          | 0.6 — draft for team review                                                                                         |
| Prepared         | 2026-12-02; updated 2026-12-11                                                                                      |
| Design baseline  | Fork `main` at `655e66c` (11 December 2026; course version 5.0, the code of release 2), contract 2.9.0, Next.js 16  |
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
    app[sagas-app-preview Worker<br/>test.sagasproject.org]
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
- The fork's deployment is the preview. From P12, `Civum/sagas` runs the same
  workflows and publishes the public site as the Worker `sagas-app` at
  `app.sagasproject.org` (§11).

## 4. Composition view

### 4.1 Packages and apps

| Part                  | Responsibility                                                                                                                                                                    | Runs as                                      |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `apps/web`            | The full app: map and list, a page per place, the content layer's screens at `/contribute`, terms page, `/dev` sandbox, read API routes, mock routes                              | Next.js 16 server; a Worker through OpenNext |
| `apps/landing`        | The landing page: copy in `src/content.ts` rendered by a build script into one HTML and one CSS file; no JavaScript                                                               | Static assets on the `sagas-landing` Worker  |
| `apps/ui-api`         | The read API's future home, the local database (`docker-compose.yml`, port 5435) and its init SQL                                                                                 | Local Docker; API not yet built              |
| `apps/db-warmer`      | A scheduled read-only query that keeps the free Supabase project from pausing                                                                                                     | Worker `sagas-db-warmer`, Cron Trigger       |
| `packages/read-model` | Every read of this layer's data: `listSites()`, `getSiteState()`; public discovery (`discovery.ts`) and the Boise boundaries with a per-state cache (`boise.ts`); the seed script | Library imported by `apps/web`               |
| `packages/terms`      | Renders the contributor terms (`docs/TERMS.md`) safely, for the app and the landing page                                                                                          | Library                                      |

Consumed, not owned: `packages/contracts` (types, `pointsAt()`),
`packages/fixtures` (t0–t3 states, acceptance cases, neighbourhood shapes),
`packages/mock-apis` (the other layers' stand-ins), `packages/brand` (logo,
palette, type), and `apps/capture-web`'s `App` and `GuestAuthProvider`, which
`/contribute` shows (P9). Their screens use Tailwind, so the site's Tailwind
configuration scans `../capture-web/src` as well as its own files (#112).

### 4.2 Inside `apps/web/src`

| Folder                 | Holds                                                                                                                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`                 | Routes. `page.tsx` (`/`), `sites/[slug]` (a place's page), `contribute/[[...path]]` (the content layer's screens), `dev/` (sandbox), `terms/`, `api/sites`, `api/sites/[slug]`, `api/mock/[layer]/[[...path]]`, `api/test-worker/connection` (temporary) |
| `features/map/`        | `MapView`, `MapDiscovery`, `MapCanvas` (Mapbox GL, neighbourhood layers), `MapSearch` (address search), `MapUnavailable` (the list), `BackToMap` and `discoveryHistory` (the saved map view), `siteDiscovery` (filtering), `SiteIcon` (engraved icons)   |
| `features/article/`    | `ArticleView`, `ClaimView`, `PhraseClaims`, `ConfidenceIndicator`, `TranslationPanel`, `SourcePanel` (raw source type, no date yet); unfinished: `DetailDisputes` (placeholder text), `VersionTimeline` (unused)                                         |
| `features/site/`       | `IntegrityBadge`, `SiteHeader` (name, neighbourhood, band), `sitePresentation` (hides an address in text)                                                                                                                                                |
| `features/contribute/` | `ContributeScreens` (their `App` inside the site), `captureCalls` (sends their requests to `SAGAS_CAPTURE_API`), `contribute.css` (their styles, kept inside their screens)                                                                              |
| `components/ui/`       | Generic pieces that know nothing about Sagas                                                                                                                                                                                                             |
| `lib/`                 | `queries.ts` (re-exports the read model), `layer-apis.ts`, `layer-addresses.ts` and `mocks.ts` (other layers), `dev-sandbox.ts` (the `/dev` switch)                                                                                                      |
| `cloudflare/`          | The Worker entry (`worker.ts`), `database-env.ts` (Hyperdrive's connection string as `DATABASE_URL`) and `search-engines.ts` (`X-Robots-Tag: noindex`)                                                                                                   |

The fixtures' media files are copied into `public/fixture-media` each time
Next.js starts (`fixture-media.mjs`, not committed), so the content mock's
photos and recordings load on Workers too (P9).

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
  rm --> disc[read-model discovery<br/>public names, neighbourhoods, positions]
  pages --> disc
  apiroutes[app/api/* route handlers] --> disc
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
   `filterSites`, `displayPositions`), separate from markup, so it can be
   tested without rendering.
7. **Only public place data leaves the server.** Pages and API routes give the
   browser discovery entries and the public narrative (§6.4), never a `Site`,
   its address or a record's location (SRS EXP-CON-07, EXP-CON-12).

## 6. Information view

### 6.1 Shared model

The types come from `packages/contracts/src/model.ts` (contract 2.9.0). The
ones this layer reads most:

| Type                             | What the layer uses it for                                                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Site`                           | Names and other names (`name`, `aka`); `coordinates` only on the server, to find the neighbourhood; optional `type` (2.9.0), not used yet (§14, K-03)                       |
| `GraphState`                     | Everything known about a site as of a time (`asOf`): claims, records, contributors, sections                                                                                |
| Claim                            | Text, `relation` (`extension` or `dispute`), `target` with `details`, source and evidence records                                                                           |
| `Section`, `Composition`, `Span` | The narrative passages and the phrases that lead back to claims                                                                                                             |
| Passover                         | `{ id, claimId, contributorId, kind, createdAt, sessionId, step, undoneAt? }` (2.9.0), about a whole claim; only counts appear in a claim's state, and they are never shown |

Both `site.address` and `site.coordinates` are in the contract. The server
uses the coordinates only to find a place's neighbourhood; nothing sent to the
browser carries either one (§6.4; SRS EXP-CON-07, EXP-CON-12).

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
24 November the same seed loaded the hosted database (24 rows in `public`),
and on 7 December it was reloaded after the 2.9.0 sync.

The read model reads every row once, when the server process starts, and keeps
them in memory, so its functions stay synchronous. Consequences:
the server and `next build` need the database; a re-seed needs a restart (and
a rebuild for pages rendered at build time). The six place pages are built
ahead of time, so a place added after a deploy appears only after the next
deploy.

### 6.3 Data the layer does not hold yet

| Data                     | Planned design                                                                                                                                       | Story     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Passovers                | A first migration in `apps/ui-api` creates a `passovers` table with the 2.9.0 fields (`session_id`, `step`, `undone_at`), and two routes write to it | Da8, Da10 |
| Contributions with times | Replace per-state rows with contributions; `getSiteState(slug, asOf)` folds them with `reduceToState`                                                | Da11      |
| Uploaded files           | Only the file's key is stored; links are made fresh each time                                                                                        | P13       |

### 6.4 Public place data

`packages/read-model/src/discovery.ts` turns the read model's sites into what
the browser may see. `cachedBoiseDiscovery()` (`boise.ts`) computes it once per
loaded state and freezes it.

| Field                | Where it comes from                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `slug`, `name` | The place's public identity: the fixtures' own, except the Hays places (`shoe-repair`, Hays Shoe Repair; `bakery`, Hays Bakery); equal names get (1), (2) |
| `aka`                | The place's other names                                                                                                                                   |
| `neighbourhood`      | The Boise neighbourhood whose shape contains the place's coordinates (`packages/fixtures/geo/`)                                                           |
| `displayCoordinates` | A spot inside that shape from `displayPositions()`: spread out from the places in it, the same on every load, never the place's own coordinates           |

`publicNarrativeState(state, name)` gives a page or `/api/sites/[slug]` the
narrative with only the place's public name, without each record's
`capturedLocation`, and with the place's address masked wherever it appears in
the text.

## 7. Interface view

### 7.1 Routes the app serves

| Route                                      | Kind                    | What it does                                                                                                                                           |
| ------------------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                                        | Page, prerendered       | The map with its list (all six places) and the corner shop's article at t3                                                                             |
| `/sites/[slug]`                            | Page, prerendered (six) | A place's page at t3, with its neighbourhood and "Back to map"; any other slug is a 404                                                                |
| `/contribute/[[...path]]`                  | Page, per request       | The content layer's screens; their router takes the rest of the path; `SAGAS_CAPTURE_API` is read per request; 404 unless `SAGAS_CONTRIBUTE` allows it |
| `/dev`                                     | Page, dynamic           | All components against t0–t3, with acceptance criteria; 404 unless `SAGAS_DEV_SANDBOX` allows it                                                       |
| `/terms`                                   | Page, prerendered       | The contributor terms from `docs/TERMS.md`                                                                                                             |
| `/api/sites`, `/api/sites/[slug]`          | JSON, GET               | The read API for the browser: discovery entries, and a place's public narrative (§6.4)                                                                 |
| `/api/mock/capture/*`, `/api/mock/graph/*` | JSON                    | The shared mocks of the other two layers                                                                                                               |
| `/fixture-media/*`                         | Static files            | The fixtures' photos and recordings, for the content mock's links                                                                                      |
| `/api/test-worker/connection`              | JSON, temporary         | The P4 test Worker's database check; removed with the test Worker's clean-up                                                                           |

Pins and list entries open `/sites/<slug>`; "Back to map" and the browser's
Back return to the saved map view.

### 7.2 Settings

| Setting                                                                       | Read by                            | Purpose                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                | `packages/read-model`              | Postgres to read. Local default `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read`; on a Worker, Hyperdrive's string                                                                                      |
| `NEXT_PUBLIC_MAPBOX_TOKEN`                                                    | Map components (browser)           | A public `pk.` token. Without it, the map area shows the list                                                                                                                                               |
| `SAGAS_CAPTURE_API`, `SAGAS_GRAPH_API`                                        | `lib/layer-apis.ts`                | The other layers' API addresses; unset means the mounted mock                                                                                                                                               |
| `SAGAS_DEV_SANDBOX`                                                           | `lib/dev-sandbox.ts`               | `/dev` on or off; off in production builds unless set to `on`                                                                                                                                               |
| `SAGAS_CONTRIBUTE`                                                            | `lib/contribute-setting.ts`        | `/contribute` and the footer's "Contribute" link on or off; off in production builds unless set to `on`. Prebuilt pages read it during the build, so "Deploy app" gives the build the Wrangler file's value |
| `SAGAS_SEARCH_ENGINES`                                                        | `cloudflare/search-engines.ts`     | `index` lets search engines index a deployment; anything else, or unset, sends `noindex`                                                                                                                    |
| `SAGAS_CONNECTION_CHECK`, `SAGAS_DIRECT_DATABASE_URL`, `SAGAS_DATABASE_ROUTE` | Test Worker route and Worker entry | P4 test only; removed with the test Worker's clean-up                                                                                                                                                       |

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

Prerendered pages (`/`, `/terms` and the six place pages) are served from
OpenNext's cache, with cache interception on (`open-next.config.ts`), and do
not query the database per request. `worker.ts` adds `X-Robots-Tag: noindex`
to every response unless `SAGAS_SEARCH_ENGINES` is `index`.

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

### 8.4 From the map to a place and back

The reader chooses a pin or a list entry → `discoveryHistory` saves the map's
camera, the place chosen, the search text and the area filter in this tab's
session storage → the browser opens `/sites/<slug>` → "Back to map" (a link to
`/#places`) or the browser's Back returns to `/`, which restores the saved
view and puts focus back on the place.

### 8.5 A phrase opens its claims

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
| Saved map view       | None → saved when a place is opened from the map or list → restored on return to `/`; kept in the tab's session storage                                                                                          |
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
| `filterSites`, viewport filter | `features/map/siteDiscovery.ts`, `MapUnavailable.tsx` | Case-insensitive match on name and other names, never the address or city, and the visible-area filter, including wrapped longitudes                              |
| `displayPositions`             | `packages/read-model/src/discovery.ts`                | Spots inside a neighbourhood's shape for the places in it: the first nearest the middle, each next one as far as possible from the others, the same on every load |
| `publicSiteIdentity`           | `packages/read-model/src/discovery.ts`                | The public name and slug of a place; equal names numbered                                                                                                         |
| Phrase ordering                | `features/article/PhraseClaims.tsx`                   | Claims by supplied weight; extension chains nested once each; the weight itself never shown                                                                       |
| Detail highlighting            | `features/article/ClaimView.tsx`                      | Highlights a detail at its own position; merges nested or overlapping details; tells repeated words apart                                                         |
| `copyHash`                     | `apps/landing/src/approval.ts`                        | Fingerprint of every visible word on the landing page, for approval                                                                                               |
| `hyperdriveVars`               | `cloudflare/database-env.ts`                          | Turns a Hyperdrive binding into `DATABASE_URL`; nothing when there is no usable binding                                                                           |
| `WarmError.from`               | `apps/db-warmer/src/warm.ts`                          | Sorts a failed run into a kind a reader can act on                                                                                                                |

## 11. Deployment and resource view

| Deployed part     | Worker              | Address                                                              | Deployed by                                                        | Status                                      |
| ----------------- | ------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------- |
| Landing page      | `sagas-landing`     | `sagasproject.org` (`www` redirects)                                 | `deploy-landing.yml`, after CI, every merge                        | Live since 19 Oct                           |
| Database warmer   | `sagas-db-warmer`   | none (no `workers.dev`, no route)                                    | `db-warmer.yml`, manual                                            | Running since 21 Nov                        |
| Full app, preview | `sagas-app-preview` | `test.sagasproject.org`; `sagas-app-preview.stanton-5e3.workers.dev` | `deploy-app.yml`, after CI, every merge (`wrangler.preview.jsonc`) | Live since 7 Dec                            |
| Full app, public  | `sagas-app`         | `app.sagasproject.org`                                               | `deploy-app.yml` run in `Civum/sagas` (`wrangler.public.jsonc`)    | Workflows ready (#107); week of 14 Dec      |
| P4 test Worker    | `sagas-app-test`    | `workers.dev` only                                                   | `p4-test-worker.yml`, manual (`test` / `delete`)                   | Deleted after the last run; files to remove |

"Deploy app" builds against a throwaway database, publishes, then checks the
site: HTTP 200 and `noindex` on each address, `/dev` and `/contribute` as the
settings say, and the deployment's 25 read-model responses against the commit's fixtures
(`.github/deploy-app/snapshot.mjs`). Each run's summary names its commit and
Cloudflare version, for rollback.

Resources:

- **Plan:** Workers Free. The CPU limit is 10 ms per request. With cache
  interception and the place pages built ahead of time, a place's page uses
  about 2 ms of CPU, the home page 9 ms (median) and `/dev`, which renders
  every site, 26 ms; no request has been cut off (#34, 10 Dec). The sponsor
  chose to stay on Free, sized for a handful of visitors (SRS EXP-QUA-05).
- **Database:** Supabase Free, one project shared by three layers (500 MB),
  PostGIS in `extensions`, SSL enforced. A Worker cannot connect directly,
  because the certificate chains to Supabase's own CA; Hyperdrive connects to
  the Direct connection host with SSL mode Require, caching off.
- **Secrets:** `CLOUDFLARE_API_TOKEN` (Workers only; expires at the end of the
  semester), `NEXT_PUBLIC_MAPBOX_TOKEN` (a public token, for the preview's
  build) and `SUPABASE_DATABASE_URL` (the test Worker only) as repository
  secrets. The app's Workers and the warmer have no database secret: they use
  the Hyperdrive binding. The Cloudflare `account_id` in the Wrangler files is
  not a secret.

## 12. Design decisions

| Decision                                                                    | Status                                                                                                          | Record                                                                         |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Landing page is static HTML in its own app, no JavaScript                   | Decided by the team, 14 Oct                                                                                     | [0001](../apps/web/docs/decisions/0001-landing-page-as-static-html.md)         |
| The full app opens on the map and its list                                  | Proposed, 3 Nov; team review pending                                                                            | [0002](../apps/web/docs/decisions/0002-full-app-home.md)                       |
| Move to Next.js 16 before publishing the app                                | Approved by the sponsor (6 and 8 Nov); merged #62                                                               | [0003](../apps/web/docs/decisions/0003-move-to-nextjs-16.md)                   |
| Mapbox Search Box for address search                                        | Approved by the sponsor on #67 (20 Nov): free tier, own tokens, no stored results; the record says so since #90 | [0004](../apps/web/docs/decisions/0004-address-search.md)                      |
| Landing page on Cloudflare Workers Free, owned by the sponsor               | Approved 9 Oct (the proposal's header still says draft)                                                         | [P2 proposal](../apps/web/docs/proposals/P2-hosting-and-domain-proposal.md)    |
| Full app on Cloudflare Workers; Render as fallback                          | Approved 8 Nov                                                                                                  | [P4 proposal](../apps/web/docs/proposals/P4-full-app-hosting-proposal.md); #11 |
| Reach Postgres through Hyperdrive, not directly                             | Forced by Supabase's CA (14 and 21 Nov)                                                                         | #34; #11, 20 Nov                                                               |
| Read model as JSON snapshots per fixture state, loaded at start             | Delivered in Da1; events versus snapshots still to be written up                                                | #20; #26                                                                       |
| Warmer on a Cloudflare Cron Trigger, read-only, every six hours             | Delivered in P8                                                                                                 | #74; `apps/db-warmer/README.md`                                                |
| Other layers behind settings with mounted mocks, no automatic fallback      | Delivered in Da12                                                                                               | #81; `apps/web/README.md`                                                      |
| Places shown by neighbourhood, never by address or coordinates              | Sponsor's rule (M2, M8, #67); delivered in #89, #90; public names for the Hays places (#11, 4 Dec; #101)        | `AGENTS.md`; #90; #101                                                         |
| The fork's deployment is the preview; the public site deploys from upstream | Sponsor, 22 Nov; delivered in P7 (#93) and P12's workflows (#107)                                               | #92; `apps/web/README.md`                                                      |
| Cache interception and prebuilt place pages instead of an R2 or tag cache   | Measured on #34; enough while the site shows fixture data (#11, 10 Dec)                                         | #94; #101; #34                                                                 |

## 13. Planned designs

What the backlog asks for and how it is expected to fit this design. None of
it is built at the baseline. M4, M6–M8, P6, P7 and P9, planned here in v0.4,
are built (§4, §6.4, §7, §11).

| Story | Design notes                                                                                                                                                                     | Undecided                               |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Da8   | A first migration in `apps/ui-api`; a `passovers` table in the experience layer's own schema; the list of what else needs saving (open as #96)                                   | Migration tool                          |
| Da10  | The 2.9.0 passover: `POST /passovers` and `POST /passovers/:id/undo`; undoing sets `undone_at`; only the reader who left a passover can undo it (rewritten, #97)                 | Stretch goal                            |
| Da11  | Store contributions with times; `getSiteState(slug, asOf)` folds them with `reduceToState`                                                                                       | Whether to keep the in-memory load      |
| D2    | Explore mode from a site's page: moving on leaves a passover, going back undoes it, leaving records nothing (rewritten for 2.9.0, #97)                                           | Stretch goal                            |
| M3    | Pick each icon from the optional `site.type`, reading a missing type as `other` (K-03)                                                                                           | —                                       |
| P12   | The deploy workflows went up with release 2 (Civum/sagas#15, 11 Dec); after it merges, the sponsor turns the switches on, and the first deploy from `Civum/sagas` follows (#106) | When the fork's landing switch goes off |
| P13   | Upload and read links against `sagas-media-test` from S3 settings; store only keys                                                                                               | `S3_FORCE_PATH_STYLE` for R2            |

## 14. Known design issues

| ID   | Issue                                                                                                                                                                                                                                              | Effect                                                                          |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| D-01 | Search matched and the list showed a place's address. **Fixed in 4.0** (#89, #90): search uses names and other names only                                                                                                                          | Release 1 upstream keeps it until release 2 merges                              |
| D-02 | Full `Site` objects, and records' `capturedLocation`, reached the browser. **Fixed in 4.0** (#90, #101, #105): only §6.4's public data leaves the server                                                                                           | Closed: STP TC-MAP-09 passed on the preview (11 Dec)                            |
| I-02 | The read model loads every row at start-up                                                                                                                                                                                                         | Restart after a seed; `next build` needs a database; whole-site memory          |
| I-03 | `/dev` renders every site at once                                                                                                                                                                                                                  | About 26 ms CPU on Workers Free (#34); only the preview serves it               |
| I-04 | `DetailDisputes` still renders C2's placeholder ("TODO: … contested detail(s)…") under every claim with a disputed detail that `ClaimView` shows; `SourcePanel` shows the source type's raw value and no date; `VersionTimeline` is an unused stub | Visible on the freight depot's page; EXP-NAR-05, EXP-REF-01 not fully met       |
| I-05 | The P4 test Worker's files are still in the fork                                                                                                                                                                                                   | Unused route and settings                                                       |
| I-06 | A mock keeps what it is sent in memory, and pages and route handlers get separate copies                                                                                                                                                           | A write through one is not visible through the other                            |
| I-07 | Place pages and the discovery cache are built per deploy                                                                                                                                                                                           | A place added to the database after a deploy appears only after the next deploy |
| K-03 | Icons are chosen per place (`siteIllustration(slug)`), not from `site.type` (2.9.0)                                                                                                                                                                | A new place gets no icon of its own kind                                        |

## 15. Traceability

| Design element                                                                                      | SRS requirements                                                                   |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `features/map/*`                                                                                    | EXP-MAP-01 to -05, EXP-MAP-08 to -13, EXP-QUA-01, EXP-CON-07, EXP-CON-12           |
| `features/article/*`                                                                                | EXP-NAR-01 to -12, EXP-REF-01 to -07, EXP-CON-01                                   |
| `packages/read-model` discovery, `boise.ts`                                                         | EXP-MAP-03, EXP-MAP-10, EXP-MAP-12, EXP-CON-07, EXP-CON-12, EXP-QUA-05             |
| `app/sites/[slug]`, `features/map/BackToMap`                                                        | EXP-MAP-08, EXP-MAP-13, EXP-NAR-01                                                 |
| `app/contribute`, `features/contribute/*`, `lib/contribute-setting.ts`, `fixture-media.mjs`         | EXP-UI-07, EXP-INT-01                                                              |
| `features/site/IntegrityBadge`                                                                      | EXP-MAP-04, EXP-NAR-06                                                             |
| `packages/read-model`, seed                                                                         | EXP-DAT-01 to -04, EXP-DAT-10, EXP-QUA-04                                          |
| `lib/layer-apis.ts`, `lib/mocks.ts`, mock route                                                     | EXP-INT-01, EXP-CON-08                                                             |
| `lib/dev-sandbox.ts`                                                                                | EXP-NAR-07, EXP-CON-10                                                             |
| `cloudflare/worker.ts`, `database-env.ts`, `search-engines.ts`                                      | EXP-DAT-10, EXP-QUA-05, EXP-CON-09, EXP-DEL-11                                     |
| `apps/landing`                                                                                      | EXP-DEL-03, EXP-CON-04, EXP-UI-01, EXP-UI-03, EXP-UI-04                            |
| `apps/db-warmer`                                                                                    | EXP-DEL-12, EXP-CON-11                                                             |
| `packages/terms`, `app/terms`, layout footer                                                        | EXP-UI-01                                                                          |
| Workflows (`ci.yml`, `deploy-landing.yml`, `deploy-app.yml`, `db-warmer.yml`, `p4-test-worker.yml`) | EXP-DEL-01, EXP-DEL-03, EXP-DEL-10, EXP-DEL-11, EXP-DEL-12, EXP-DEL-14, EXP-CON-09 |

## 16. Change record

| Version | Date       | Change                                                                                                                                                                                                                                                                                        | Approval              |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 0.1     | 2026-12-02 | First design description, at `c0cbc4e`                                                                                                                                                                                                                                                        | Pending               |
| 0.2     | 2026-12-02 | After document review: D-02 (place data reaching the browser); `coordinates` field named correctly                                                                                                                                                                                            | Pending               |
| 0.3     | 2026-12-02 | D-02 names the per-site route and record locations                                                                                                                                                                                                                                            | Pending               |
| 0.4     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88)                                                                                                                                                                                                    | Pending               |
| 0.5     | 2026-12-11 | Rebased on `05e6603` (course version 4.0) and contract 2.9.0: place pages, neighbourhoods and public place data (§6.4), `/contribute`, the preview and the public site's deploy (§11), the map-to-place interaction; D-01 and D-02 fixed; planned designs and known issues brought up to date | Michael, #88 (11 Dec) |
| 0.6     | 2026-12-11 | Rebased on `655e66c` (course version 5.0, the code of release 2): `/contribute` behind `SAGAS_CONTRIBUTE` (§7.1, §7.2, §11); the site's Tailwind configuration scans the content layer's files (§4.1); P12's status (§13)                                                                     | Pending               |
