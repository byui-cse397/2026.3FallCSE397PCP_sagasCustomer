# apps/web — the experience layer

This is yours. It ships close to empty on purpose.

The component library, the map, the narrative page, the suggestion interface
and references are your scope, in the order `apps/web/BACKLOG.md` sets.
Heritage trails come later. Contributor milestones and any dashboard built on a
score are cut this semester. There are no design tokens and no component
library in here, because building them is the work.

Worth knowing: `IntegrityBadge` is about a *place*, and how well documented it
is. Contributor progression, which an earlier scope document called "badges",
is a different thing, and this repository calls it "milestones" so that one
word does not mean both.

What you get instead: a working Next + TypeScript + Tailwind setup, the fixture
data, a place for every read to go through, and a list of situations your
interface has to survive.

## Run it

```bash
pnpm install
cp .env.example .env      # add your own Mapbox token, or don't. See below.
pnpm --filter @sagas/ui-api db:up      # needs Docker Desktop running
pnpm --filter @sagas/ui-api db:seed    # again after every upstream sync
pnpm dev:web                           # restart it after every seed
```

The web app reads from the Experience Postgres database during startup, so the
database must be running and seeded before `pnpm dev:web`.

Two routes exist:

- `/` — a map and one article, wired end to end and looking like nothing.
- `/dev` — the same components rendered against all four fixture states, with
  the acceptance criteria for each state listed underneath.

Use `/dev` while you build. A component that looks right against `t3` and falls
apart against `t0` is the normal failure, and `t0` is the state most real places
sit in for a long time.

`/dev` is a development tool, so `SAGAS_DEV_SANDBOX` decides where it runs: on
under `pnpm dev` and in tests, off in a production build unless a deployment
sets it to `on`: the fixture preview (P7) does, in `wrangler.preview.jsonc`,
and the public site won't. See `src/lib/dev-sandbox.ts`.

`/contribute`, the content layer's screens (P9), has a setting of its own,
`SAGAS_CONTRIBUTE`, with the same rules. It also decides the footer's link to
it. The preview turns it on. The public site leaves it off until the sponsor
has reread the contributor terms (#11, 11 December), and turning it on there is
one line in `wrangler.public.jsonc`, without opening `/dev`. See
`src/lib/contribute-setting.ts`.

**The other two layers' APIs are settings.** `SAGAS_CAPTURE_API` is the content
layer's API and `SAGAS_GRAPH_API` the intelligence layer's. Unset, they point at
the shared mocks (`packages/mock-apis`), which the site mounts at
`/api/mock/capture` and `/api/mock/graph`. Moving a layer to its real API, or
back to the mock, is a change to its setting that someone makes on purpose.
Nothing switches on its own when a call fails. Server code calls another layer
with `callLayerApi()`; browser code gets the address from a server component.
See `src/lib/layer-apis.ts`.

**The content layer's screens are at `/contribute`** (P9). The page shows their
app (`@sagas/capture-web`, from `apps/capture-web`) and their own router takes
the rest of the path, like `/contribute/sites/…`. Their API calls go to
`SAGAS_CAPTURE_API` (`src/features/contribute/captureCalls.ts`), their
stylesheets apply only inside their screens (`postcss-scope-contribute.cjs`),
and their `VITE_…` settings become the site's `NEXT_PUBLIC_…` ones
(`vite-env-loader.cjs`). `next.config.mjs` points `@sagas/capture-web` at
their folder instead of listing it as a dependency, so the site's checks don't
run their Vite build and `pnpm dev:web` doesn't start their dev server. The
site's type-check reads `src/features/contribute/capture-web.d.ts`, and their
own package checks their code against their own mapbox-gl. The capture mock's
photos come from the site's own copy of `packages/fixtures/media/records`, made
each time Next.js starts (`fixture-media.mjs`). While `SAGAS_CAPTURE_API`
points at the mock, two things don't work: adding a record stops at the guest
profile, because the mock has no guest routes (`/users/guests`), and their map
has no pins, because the mock gives a place's neighbourhood, not its exact
coordinates.

**You do not need a Mapbox token to work on this.** With no token, the map area
renders a list of the same places instead. That list is also how the map's
information reaches someone using a screen reader, so it ships either way and
it needs to be good. See `src/features/map/MapUnavailable.tsx`.

## Where the data comes from

Every read goes through `@sagas/read-model` (`packages/read-model`). `src/lib/queries.ts` re-exports it so older imports keep working:

```ts
import { getSiteState, listSites } from '@/lib/queries';

const sites = listSites();                        // every place, for the map
const state = getSiteState(sites[0].slug, 't3');  // 't0' | 't1' | 't2' | 't3'
```

Those functions read the experience read model from Postgres, so the database
has to be up and seeded before `pnpm dev:web` shows anything (see "Run it"
above). Restart `pnpm dev:web` after every seed. How the data is loaded is in
`packages/read-model/README.md`.

The database work that remains belongs to whoever holds the back end and
database roles: a schema shaped for reading, spatial indexing so "everything
within 2km of here" is fast enough to drive a map, and working out what is held
in memory versus fetched per request. `packages/read-model/README.md` has the
details.

It stays local. Nothing here talks to a server anyone else runs, and nothing
deploys until you decide to.

`src/app/api/sites/` holds HTTP routes over the same functions. That is your read
API and it is the seam a client-side map fetches through. Server components can
call `queries.ts` directly and mostly should.

There is no synthesis API this semester. The intelligence layer builds that
later, and a derived graph state is enough for every view in your scope. If you
find yourself wanting to fetch narrative state from a service that does not
exist, stop and bring it to a check-in. It means the contract is missing
something, which is worth knowing early.

## How the files are organized

```
src/app/          routes. Pages read data and hand it down.
src/features/     components that know what Sagas is.
src/components/ui/ generic pieces. Nothing in here knows what Sagas is.
src/lib/          data access and helpers.
```

Two rules hold this together:

**Components take props. They do not fetch.** A page or route handler calls
`queries.ts` and passes the result down. This is what lets the same components
render against four different states on `/dev`.

**`components/ui` stays generic.** A button, a dialog, a tooltip. If a file in
there imports from `@sagas/contracts`, it belongs in `features` instead. This is
the shadcn convention, and this project expects you to keep it, because it is
what keeps the component library reusable beyond one page.

## Start here: one worked example, then the stubs

**Three components and one page are finished.** They go from data to rendered
pixels and are commented as examples rather than specifications.
`IntegrityBadge` and `ConfidenceIndicator` have tests.

- `src/app/page.tsx` — how data gets from `@sagas/read-model` to the screen
- `src/features/site/IntegrityBadge.tsx` — and its test
- `src/features/article/ConfidenceIndicator.tsx` — and its test
- `src/features/map/MapUnavailable.tsx`

**Everything else under `src/features` is one line and a TODO.** Each carries a
comment saying what it has to become and what is easy to get wrong, and several
name the acceptance criterion they are worried about.

Read the finished ones. `apps/web/BACKLOG.md` has the work that comes next.

Two things to copy from the examples, and one not to.

**Copy the split.** The judgment lives in a pure function, `bandFor` or
`supportSummary`, separate from the markup, so it can be tested without
rendering anything. A test that a div has a class fails every time somebody
improves the design. A test that a sparse record is never described as failing
is worth keeping.

**Copy the data flow.** The page reads, components take props. That is what lets
the same components render against four fixture states on `/dev`.

**Do not copy the styling.** Gray text and system fonts are a placeholder. The
design system is your deliverable, and nothing in there is a suggestion.

The idea this project cares most about is in `ConfidenceIndicator`: agreement
is not corroboration. A claim can have five people agreeing and no
independent support, because agreeing does not bring a record. So the page
never shows how many people agree. It shows where the claim stands after
scoring, and how many independent records back it.

## When something is behaving strangely

[`docs/DEBUGGING.md`](../../docs/DEBUGGING.md) covers the failures that do not
announce themselves: Turbo replaying a cached pass, an environment variable that
needs a restart, `params` being a Promise in Next 15, and the server-versus-client
component error that confuses everyone once.

## Before you call a view done

Read `packages/fixtures/README.md` for what the four graph states are and what
each one is designed to break.

Then read its section "What your interface has to handle". Each case is a
situation the record can be in and what your interface has to do about it. They are the
awkward ones on purpose.

The file also lists situations no fixture covers yet. If you hit one, say so.
Adding fixture coverage for a gap is a useful pull request.

## Deploying it

This is yours to own. The landing page's hosting is decided, and the full app's
is a later proposal. `STATEMENT-OF-WORK.md` has the details, and the short
version is below.

- **Build on the checks that exist.** `.github/workflows/ci.yml` already runs
  typecheck, lint and tests on every pull request. Add a deploy on merge. The
  landing page is the first thing deployed, so the pipeline works before there
  is anything interesting to show.
- **The landing page runs on Cloudflare Workers, on the free plan,** as static
  assets. The sponsor owns the Cloudflare account and is its only dashboard
  user. GitHub Actions deploys with a token that can only edit Workers.
  Cloudflare can also publish straight from a GitHub repository by itself. That
  stays switched off, so only the pipeline decides what goes live. The sponsor connects `sagasproject.org` in the dashboard.
- **Deploys stay switched off until the public copy is approved** by the
  sponsor. Post the copy in the questions issue when it's ready.
- **Where the full app runs is a later proposal, with costs.** The sponsor
  signs up for whatever is approved, so nobody on the team needs a payment
  method.
- **A preview for each pull request comes later,** if a proposal makes the case
  for it.
- **Size hosting for the traffic Sagas expects, a handful of visitors,**
  rather than the scale case. We'll tune for scale when real traffic shows up.

Keep the app portable. Nothing load-bearing should depend on one host's
special behavior, which is why putting the web app and the API in containers is
on the backlog.

Spatial queries are the expensive part of this layer, which is one of
the reasons `apps/ui-api` is a separate app.

Nothing about the local setup changes for any of this. `pnpm dev:web` is the
same either way.

**How the landing page deploy works,** step by step, including how to switch it
on once the copy is approved: "Deploying" in `apps/landing/README.md`.

**How the full app's preview deploys,** and how to roll it back: "Deploying
the preview" below.

**How the public site and the landing page deploy from `Civum/sagas`:**
"Deploying from upstream" below.

## Deploying the preview

The full app is published as the Worker `sagas-app-preview`, on the sponsor's
Cloudflare account, on Workers Free, with fixture data only (P7). It answers at
`https://sagas-app-preview.stanton-5e3.workers.dev`, and at
`https://test.sagasproject.org` once the sponsor attaches that address (P6).
Search engines are told to skip it. The public site, `app.sagasproject.org`,
deploys from upstream as a Worker of its own (P12, "Deploying from upstream"
below), so the two never replace each other.

| Piece                 | Where                                     | Notes                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The Worker            | `wrangler.preview.jsonc`                  | Name, account, Hyperdrive and settings. No routes: the sponsor attaches the address in the dashboard, so the token only ever edits Workers.                                                           |
| Its entry             | `src/cloudflare/worker.ts`                | Gives the app Hyperdrive's string as `DATABASE_URL`, and adds `X-Robots-Tag: noindex` to every response unless `SAGAS_SEARCH_ENGINES` is `index` (`search-engines.ts`).                              |
| The pipeline          | `.github/workflows/deploy-app.yml`        | Starts after CI passes on `main`, for every merge, and can be run by hand. Publishes only the newest commit on `main`.                                                                                 |
| The database          | Hyperdrive configuration `sagas-supabase` | The sponsor's, shared with the warmer. It holds the hosted connection string, so the Worker has no secret. The build uses a throwaway database of its own.                                            |
| The deploy token      | Repository secret `CLOUDFLARE_API_TOKEN`  | The same token as the landing page and the warmer. It lives nowhere else.                                                                                                                              |
| The map token         | Repository secret `NEXT_PUBLIC_MAPBOX_TOKEN` | A public Mapbox token from one of the team, with no secret scopes. Next.js writes it into the page, so anyone can read it. The preview's has no URL restrictions ("Switching it on", step 2). Never committed. |
| The on/off switch     | Repository variable `APP_DEPLOY_ENABLED`  | Unset means off: dry runs only.                                                                                                                                                                       |

What the preview serves differs from the public site in three settings, all in
`wrangler.preview.jsonc`: `SAGAS_DEV_SANDBOX` is `on`, so `/dev` is there to
show the article to the sponsor; `SAGAS_CONTRIBUTE` is `on`, so `/contribute`
is there with a link in the footer; and `SAGAS_SEARCH_ENGINES` is `skip`. Pages
built ahead of time render the footer during the build, so the deploy workflow
gives the build the same `SAGAS_CONTRIBUTE` as the Wrangler file.
`SAGAS_CAPTURE_API` and `SAGAS_GRAPH_API` are unset, so the other layers' APIs
are the shared mocks until a person switches them.

### While the switch is off

Every merge to `main` builds the app and runs Wrangler's dry run, which checks
`wrangler.preview.jsonc` and the bundle without contacting Cloudflare. It needs
no token, so it doesn't prove that the token works; the first real deploy does.
Each run is in the Actions tab, under "Deploy app".

### Switching it on

1. **The hosted database holds this commit's fixtures.** If `packages/fixtures`
   changed since it was last loaded (an upstream sync can do that), reload it
   first. It's a deliberate step a person takes from their own machine, never an
   agent (`AGENTS.md`, "The hosted database"). Use the same Session pooler
   string as the first load (24 November), typed at a prompt so it never lands
   in a file or your shell history:

   ```sh
   read -rsp 'Hosted connection string: ' url && echo && \
     DATABASE_URL="$url" pnpm --filter @sagas/ui-api db:seed; unset url
   ```

   `db:seed` deletes the read model's rows before reloading them.
2. **The map token.** Save a public Mapbox token, with no secret scopes, as
   the repository secret `NEXT_PUBLIC_MAPBOX_TOKEN` (Settings → Secrets and
   variables → Actions). A real deploy stops if it's missing. The preview uses
   Ema's demo-trial token, which has no URL restrictions: Mapbox asked for a
   payment method to create a new token with them. P7 asks for the limit only
   if Mapbox allows it. The public site uses the sponsor's own token (P12),
   which he can restrict. If a restricted token becomes possible here, allow
   `https://sagas-app-preview.stanton-5e3.workers.dev` and
   `https://test.sagasproject.org`, and keep it separate from the token in your
   own `.env`, so local work isn't blocked by the restriction.
3. **The switch.** Set the repository variable `APP_DEPLOY_ENABLED` to `true`
   (same page, Variables tab; write access is enough).
4. **Publish.** Actions → "Deploy app" → Run workflow, on `main`. From
   then on every merge publishes.
5. **The address.** Once the run is green on `workers.dev`, tag the sponsor in
   the questions issue to attach `test.sagasproject.org` (P6).
6. **P7's acceptance check, after he attaches it.** Run the workflow by hand
   once more. Its summary's `test.sagasproject.org` line must say the address
   answers with the same preview: HTTP 200, `noindex`, and all read-model
   responses matching this commit's fixtures. Open the address in a browser
   too, then post the run on #92 and #35, which close with it.

### Checking a deploy

1. **The run's summary.** The last step, "Check the site", lists the
   address, the commit, the Cloudflare version and a table of requests:
   `/`, `/terms`, `/api/sites` (which reads the hosted database through
   Hyperdrive), `/dev`, and the P4 test Worker's check, which must answer `404`.
   It also checks:
   - `X-Robots-Tag: noindex` on `/`;
   - **the hosted data:** every read-model response (`/api/sites`, and each
     place at t0 to t3) must equal what the same build served from this
     commit's fixtures, run locally in the step "What this commit's fixtures
     serve". If they differ, the run fails: reload the hosted database (step 1
     above), then run the workflow by hand. Matching errors never pass: every
     one of those responses must be HTTP 200 in both copies;
   - **the address:** whether `test.sagasproject.org` answers with the same
     preview, compared the same way. Anything else fails the run: no answer,
     the wrong Worker, the wrong data, no `/dev`, or no `noindex`.

   If the step "Is this still the newest commit on main?" printed a notice, a
   newer merge published instead.
2. **A browser.** The map shows its pins, a place opens from the map, and Back
   to map returns to the same spot. `/dev` shows the article against t0 to t3.
   `/contribute` shows the content layer's screens, and a place's records there
   (`/contribute/sites/corner-shop`) show real photos, not grey placeholders.
3. **A phone.** The layout fits, and the text is readable without zooming.
4. **The logs.** Workers Logs, in the dashboard under `sagas-app-preview`, show
   each request's outcome and CPU time.

### When the hosted data changes

`/` and each place's page (`/sites/…`) are built ahead of time from the build's
own database, seeded with the commit's fixtures, so a place that wasn't in it
has no page until the next deploy. `/dev`, `/api/sites` and `/api/sites/…` read
the hosted database when they're requested. `/terms` is built ahead of time
from `@sagas/terms` and reads no database, and `/api/mock/…` answers from the
shared mocks. After reloading the hosted database ("Switching it on", step 1),
run the workflow by hand, so the pages built ahead of time and the rest come
from the same fixtures. Each run compares the hosted data with the commit's
fixtures (see "Checking a deploy"), so a skipped or stale reload shows up as a
failed run, not as a quietly different site.

The preview and the public site read the same hosted database. A reload changes
both, so reload it once both repositories have the new fixtures. Until then, the
one that doesn't match fails its check.

### Rolling back

- **Normal way: revert and merge.** On the pull request that caused the
  problem, click **Revert**. One teammate approves the revert, you merge, and
  the pipeline publishes the previous version. Everything stays in the history.
- **Faster, in the dashboard.** Cloudflare keeps the 100 most recent versions.
  Anyone with Workers access to the sponsor's account (the sponsor, and Ema
  this semester) can go to Workers & Pages → `sagas-app-preview` → Deployments
  → the version's ⋯ menu → Rollback. Each run's summary names its version, so
  you can tell which one to go back to. Follow up with a revert on GitHub
  anyway, or the next merge publishes the problem again.
- **To stop further deploys** while you sort it out, unset
  `APP_DEPLOY_ENABLED`. That doesn't take down what's already live.
- **A rollback doesn't touch the database.** Every version reads the same
  hosted data. If a reload was the problem, reload again.

### What it costs

Nothing, on the sponsor's Free plans, sized for a handful of visitors (sponsor,
#11, 25 November). The account's Free allowances are 100,000 Worker requests
and 100,000 Hyperdrive queries a day, and 10 ms of CPU per request. On 25
November the P4 test (#34) measured `/dev` at about 14 ms of CPU per request
and the other routes at 4 to 7 ms; none was cut off. #34 has the latest
measurements, including OpenNext's cache interception before and after. If
requests start failing for CPU, the other options on #34 are prebuilding more
pages or Workers Paid, which is the sponsor's decision.

## Deploying from upstream

`Civum/sagas` publishes the public site and the landing page (P12). It runs the
same workflow files as the BYU-Idaho fork. For the app
(`.github/workflows/deploy-app.yml`), the repository decides which site it is:

|                | `Civum/sagas`: the public site                                     | The fork: the preview    |
| -------------- | ------------------------------------------------------------------ | ------------------------ |
| Address        | `app.sagasproject.org`                                             | `test.sagasproject.org`  |
| Worker         | `sagas-app`                                                        | `sagas-app-preview`      |
| Its settings   | `wrangler.public.jsonc`                                            | `wrangler.preview.jsonc` |
| `/dev`         | Off                                                                | On                       |
| `/contribute`  | Off, until the sponsor sets `SAGAS_CONTRIBUTE` to `on`             | On, linked in the footer |
| Search engines | Skip, until the sponsor changes `SAGAS_SEARCH_ENGINES` to `index`  | Skip                     |

The landing page is one Worker, `sagas-landing`, that both repositories can
publish. **Only one of them may have `LANDING_DEPLOY_ENABLED` on**, or a merge
in the other replaces the public page.

### What `Civum/sagas` needs

Settings → Secrets and variables → Actions, in `Civum/sagas`. Names only: the
values go nowhere else.

| Name                       | Kind     | What it is                                                                                                                                                                                                      |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`     | Secret   | The production deploy key: a new Cloudflare token with the same permissions as the fork's, which ends with the semester. It edits Workers, with no domain or DNS permission. The first deploy creates `sagas-app`, so if the token can only edit Workers that exist, make an empty `sagas-app` in the dashboard first. |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Secret   | The sponsor's public Mapbox token (it starts with `pk.`), with no secret scopes. If it's limited by address, allow `https://app.sagasproject.org` and `https://sagas-app.stanton-5e3.workers.dev`.               |
| `APP_DEPLOY_ENABLED`       | Variable | `true` publishes the app. Unset means dry runs only.                                                                                                                                                            |
| `LANDING_DEPLOY_ENABLED`   | Variable | `true` publishes the landing page. Unset means dry runs only.                                                                                                                                                   |
| `APP_DOMAIN_ATTACHED`      | Variable | `true` once `app.sagasproject.org` is attached, so a run fails if the address doesn't answer. Unset, that's only a note.                                                                                        |

There is no database secret. The Worker reads the hosted database through the
Hyperdrive configuration `sagas-supabase`, already in the sponsor's account. The
warmer's workflow (`.github/workflows/db-warmer.yml`) uses the same
`CLOUDFLARE_API_TOKEN`, and nothing needs redeploying for the warmer to keep
running.

### The first deploy

1. **The dry runs.** After the release is merged and CI passes on `main`,
   Actions shows "Deploy landing" and "Deploy app" green. They published nothing.
   CI's own tests check that the landing page's copy is approved and unchanged.
2. **The hosted database holds `main`'s fixtures.** Check this first, because a
   deploy only finds a mismatch once it's live. In a clone of the fork:

   ```sh
   git fetch origin && git fetch upstream
   git diff --stat upstream/main origin/main -- packages/fixtures
   ```

   It should print nothing. Then run the fork's "Deploy app" by hand. Its
   summary must name the commit you just compared
   (`git rev-parse --short origin/main`) and say `(ok)` on the "Hosted data"
   line. Green alone isn't enough: a run that skipped because a newer commit
   landed, or that ran with deploys off, is green without checking the data. If
   it doesn't match, sync the fork or reload the database ("Switching it on",
   step 1 above).
3. **The secrets.** The sponsor adds both.
4. **The fork's landing switch goes off, for good.** In the fork, set
   `LANDING_DEPLOY_ENABLED` to `false`, and wait until no "Deploy landing" run
   there is queued or running. The fork's `APP_DEPLOY_ENABLED` stays on, so the
   preview keeps deploying.
5. **The switches go on.** In `Civum/sagas`, set `LANDING_DEPLOY_ENABLED` and
   `APP_DEPLOY_ENABLED` to `true`.
6. **Publish.** Actions → CI → the newest run on `main` → **Re-run all jobs**.
   When it passes, both deploys start. From then on every merge publishes.
7. **Check it.** "Deploy app" ends with a summary: every line should say `ok`,
   and `app.sagasproject.org` says it doesn't answer yet. `sagasproject.org` still
   shows the approved page ("Checking a deploy" in `apps/landing/README.md`).
8. **The address.** Tag the sponsor on the release pull request. He attaches
   `app.sagasproject.org` to `sagas-app` (Workers & Pages → `sagas-app` →
   Settings → Domains & Routes).
9. **The last check.** In `Civum/sagas`, set `APP_DOMAIN_ATTACHED` to `true`,
   then Actions → "Deploy app" → Run workflow, on `main`. The run must be green,
   with the `app.sagasproject.org` line saying it answers with the same site.

### Rolling back the public site

- **Normal way: revert and merge,** in `Civum/sagas`. CI passes, and both
  deploys publish the previous version.
- **Faster, in the dashboard.** Workers & Pages → `sagas-app` (or
  `sagas-landing`) → Deployments → the version's ⋯ menu → Rollback. Revert on
  GitHub too, or the next merge publishes the problem again.
- **If `packages/fixtures` changed since the app version you go back to,** reload
  the hosted database first, from that version's commit (each run's summary
  names it). Each running copy of the app reads the database once, when it
  starts, so the reload comes before the rollback. The preview reads the same
  data, so its runs fail until the fork has those fixtures too. The landing page
  doesn't use the database.
- **To stop further deploys,** unset `APP_DEPLOY_ENABLED` or
  `LANDING_DEPLOY_ENABLED` in `Civum/sagas`. What's live stays up.

## Things you might add

None of these are required, and whether to add them is your call.

- **Storybook.** `/dev` is a rough version of what it does. If you want the real
  thing, add it. Keep the acceptance criteria visible next to the components,
  because that pairing is the point of the page.
- **Rendering tests.** Vitest is wired up and there are tests for the pure
  functions, but nothing renders a component. Testing Library is one option
  if you want that, and it is worth having before the design starts
  moving.
- **Automated accessibility checks.** The target is WCAG 2.1 AA. Nothing
  currently enforces it.
