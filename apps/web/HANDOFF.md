# Handoff notes — Sagas experience layer

One section per workstream, each written by the person who owned it on the
BYU-Idaho team that built the experience layer in fall 2026, for whoever picks
up the work next (H1 in [`BACKLOG.md`](./BACKLOG.md)). Each says which stories
were finished, started or left, how to run and deploy that part, and what isn't
written down anywhere else. A section that says "Not written yet" has no note;
its stories' status is in the backlog.

## Design

This note is for the next person or team responsible for design work on Sagas.
It describes the design state at the end of the current team’s work, where the
decisions live, what has been implemented, and what still needs design work.

This is a handoff, not a replacement for the backlog or product
specification. When this note conflicts with the contract, the contract wins.
When it conflicts with `apps/web/STATEMENT-OF-WORK.md`, the statement of work
wins.

### Start here

Read these files in this order:

1. [`STATEMENT-OF-WORK.md`](./STATEMENT-OF-WORK.md) — product boundaries and design constraints.
2. [`PAGE-MODEL.md`](./PAGE-MODEL.md) — the shape of the narrative page.
3. [`DIRECTION.md`](./DIRECTION.md) — what is decided and what is still open.
4. [`DE13-BRAND-DESIGN.md`](./DE13-BRAND-DESIGN.md) — palette, typography, assets, and privacy.
5. [`DE7-COMPONENT-DESIGN.md`](./DE7-COMPONENT-DESIGN.md) — component states and examples.
6. [`DE8-OLDER-READER-REVIEW.md`](./DE8-OLDER-READER-REVIEW.md) — readability and accessibility notes.
7. [`BACKLOG.md`](./BACKLOG.md) — story status and available work.
8. `packages/contracts/src/model.ts` — authoritative field names and types.

Use `/dev` while designing. It renders the map and article against the four
fixture moments (`t0` through `t3`). A design that only works for `t3` is not
complete; `t0`, with one thin record and no claims, is the normal state for
many places.

### Product and design direction

Sagas is a map-based archive of what people know about places. The interface
serves both a person who knows something about a place and may add to it, and a
historian or archivist who needs to follow claims back to records and
contributors.

The visual direction is an editor’s palette: black ink, paper, and a red pencil.
The experience should feel simple, careful, and trustworthy without making any
account look final or authoritative.

The rules that every design must preserve are:

- Never show a score, ranking, winner, vote tally, or agreement count.
- Agreement is not evidence. A `sounds_right` passover is not corroboration.
- A thin record is not a failed record and must not render as an error or warning.
- Disagreements remain visible beside the detail they concern; the rest of the claim stands.
- Every claim remains attributable and traceable to source and evidence records.
- Never show a real address or exact home location. Show the neighbourhood.
- The map always has an equivalent list view for keyboard and screen-reader users.
- The interface must work on a phone and meet WCAG 2.1 AA contrast requirements.

### Current design system

The web app uses the brand values in `apps/web/tailwind.config.ts`:

| Token              | Value     | Intended use                          |
| ------------------ | --------- | ------------------------------------- |
| `brand-ink`        | `#141414` | Primary text and dark surfaces        |
| `brand-paper`      | `#FAF8F3` | Page backgrounds and light surfaces   |
| `brand-red`        | `#B3001B` | Links, accents, and emphasis on paper |
| `brand-red-on-ink` | `#E0303F` | Marks and large text on ink only      |

The red values are not interchangeable. `#B3001B` is not approved for normal
text on ink, and `#E0303F` is not approved for normal text on paper. Red must
not communicate agreement, disagreement, confidence, or score.

Headings use a serif face; body text and controls use a plain sans serif. The
wordmark and icon assets come from `packages/brand/`. Do not redraw them or
create a second hand-maintained copy in `apps/web` or `apps/landing`.

The landing app still has a separate temporary neutral token file at
`apps/landing/src/tokens.css`. Bringing the landing and web tokens together is
unfinished design-system work. Any change should preserve the existing
contrast tests and keep one source of truth for shared values.

### Design artifacts and story status

#### Completed or implemented

- **De7 — component design:** [`DE7-COMPONENT-DESIGN.md`](./DE7-COMPONENT-DESIGN.md)
  defines the map pin, site list item, narrative header, memory/source,
  competing detail versions, and record/contributor states. It includes
  normal, loading, empty, long-name, and disagreement cases.
- **De8 — older-reader review:** [`DE8-OLDER-READER-REVIEW.md`](./DE8-OLDER-READER-REVIEW.md)
  records readability, contrast, touch-target, and labeling review.
- **De9 — landing page to full app:** done by the sponsor on 12 December
  (`74e2d85`). The landing page's "Explore the map" button opens
  `https://app.sagasproject.org`, and its closing section says a first version
  is open. The approved copy is in [`LANDING-PAGE-COPY.md`](./LANDING-PAGE-COPY.md),
  and its approval and fingerprint are in `../landing/src/content.ts`.
  [`DE9-FULL-APP-LINK-DRAFT.md`](./DE9-FULL-APP-LINK-DRAFT.md) was our earlier
  draft.
- **De12 — contributor terms:** the web-app terms page and footer link are
  implemented. Terms are read from `docs/TERMS.md` through `packages/terms`.
- **De13 — brand direction:** [`DE13-BRAND-DESIGN.md`](./DE13-BRAND-DESIGN.md)
  records palette, type, asset rules, engraved map illustration direction,
  and neighbourhood-level privacy. The web app uses matching engraved icons.
- **M3/M5/M6/M7/M8 and B2 surfaces:** map, list, search, phone layout,
  neighbourhood boundaries, matching icons, and neighbourhood display are in
  `src/features/map/`.
- **Narrative-page surfaces:** sections, linked phrases, source records,
  competing detail readings, translations, and freight-depot states are in
  `src/features/article/`.

#### Documented, implemented, or awaiting final review

Confirm these with the product owner before treating them as permanently
settled:

- **De1 — wireframes and tokens:** [`LANDING-PAGE-WIREFRAME.md`](./LANDING-PAGE-WIREFRAME.md)
  and the landing token file exist. The landing tokens are still temporary.
- **De10 — full-app home:** the decision is in
  [`docs/decisions/0002-full-app-home.md`](./docs/decisions/0002-full-app-home.md).
- **De11 — neighbourhood map treatment:** implementation exists, but the
  brand record notes review items around pin overlap, boundary fill, credits,
  explanatory copy, integrity patterns, contrast, and focus.
- **De13 review:** the record says the direction was sponsor-approved in issue
  #75 while also retaining pending review notes. Resolve that stale status in a
  decision or issue before changing the visual direction.

#### Started but not fully finished

- **De4–De6 — landing page passages:** the sponsor approved all three on
  2 November ([#11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6572631996)),
  and they're in `LANDING-PAGE-COPY.md`, but none is on the page yet.
  Publishing them changes the landing page's words, so it needs the sponsor's
  approval and a new fingerprint. The change goes to `Civum/sagas`, which
  deploys the landing page now.
- **D1 — suggestion interface:** the constraints are documented, but the
  design exercise, mockups, and reasoning are not complete. Passover counts must
  remain hidden and passovers must not feel like votes.
- **E1 — claim references:** the interaction direction is in `BACKLOG.md`, but
  the complete reference treatment is not finished. A reference needs more than
  colour: it also needs a label or icon and an accessible name.
- **D2 — explore mode:** the backlog has a detailed screen brief, but the
  explore screen is not complete. It includes claim actions, swipe or carousel
  movement, and three equal passover choices.

#### Not started or deferred

- **D3 — suggestion ordering:** deferred until D2 and passover storage exist.
- **Researcher view:** cross-site search, claim-to-record exploration, and citation/export.
- **Section layout at scale:** grouping a busy site with many claims.
- **Uncertain dates and language:** wording such as “sometime in the fifties, probably.”
- **Graph view:** showing the claim graph beside the narrative.
- **Full accessibility audit:** current work includes targeted checks, not a complete audit.
- **Shared landing/web token source:** deferred after the temporary landing tokens.

Do not rewrite the backlog to make this list look complete. Update this note
and the relevant story when work actually lands.

### Important implementation locations

| Design area                            | Main location                                               |
| -------------------------------------- | ----------------------------------------------------------- |
| Global web styles                      | `src/app/globals.css`                                       |
| Web brand and Tailwind values          | `tailwind.config.ts`                                        |
| Shared footer and metadata             | `src/app/layout.tsx`                                        |
| Map and discovery                      | `src/features/map/`                                         |
| Narrative page                         | `src/features/article/`                                     |
| Site header and integrity presentation | `src/features/site/`                                        |
| Generic UI guidance                    | `src/components/ui/README.md`                               |
| Landing page copy                      | `LANDING-PAGE-COPY.md` and `../landing/src/content.ts`      |
| Landing styles/tokens                  | `../landing/src/styles.css` and `../landing/src/tokens.css` |
| Fixture-state sandbox                  | `src/app/dev/`                                              |

`src/components/ui` is generic and must not import `@sagas/contracts`. A
component that knows what a claim, detail, dispute, or record is belongs under
`src/features/`.

### Run and inspect the design locally

From the repository root:

```sh
pnpm install
cp .env.example .env
pnpm --filter @sagas/ui-api db:up
pnpm --filter @sagas/ui-api db:seed
pnpm dev:web
```

Open `/` for the main experience and `/dev` for the fixture-state sandbox.
The app works without a Mapbox token by showing the accessible place list. A
personal public token may be used locally, but tokens must never be committed.

Useful checks:

```sh
pnpm --filter @sagas/web test
pnpm --filter @sagas/web typecheck
pnpm --filter @sagas/web lint
pnpm test
```

Before a release, run the repository checks in the order required by
`AGENTS.md`:

```sh
pnpm fixtures:build && git diff --exit-code -- packages/fixtures/states
pnpm typecheck
pnpm lint
pnpm acceptance
pnpm test
```

Test behaviour rather than CSS class names. Important design behaviours include
thin records never being described as failures, no address leaking into public
place presentation, keyboard access to map/list controls, and equal treatment
of competing readings.

### Deployment and environments

The public site, `https://app.sagasproject.org`, is its own Worker
(`sagas-app`), deployed from `Civum/sagas` on every merge since 12 December. It
shows the same fixture data, with `/dev` and `/contribute` off, and search
engines skip it.

The preview is a Cloudflare Worker deployed by
`.github/workflows/deploy-app.yml` after CI passes on `main`. It uses fixture
data and is intended for review at `https://test.sagasproject.org` and
`https://sagas-app-preview.stanton-5e3.workers.dev`. It deploys from the
BYU-Idaho fork, so it stops updating when the fork's deploy token ends with the
semester.

The preview has the development sandbox enabled and search engines disabled.
The other two layer APIs point to mocks unless a person deliberately changes
`SAGAS_CAPTURE_API` or `SAGAS_GRAPH_API`. A failed real API call must not fall
back to a mock.

The landing page is a separate static Worker. Deployment and rollback details
are in `apps/landing/README.md` and `apps/web/README.md`. Do not handle
Cloudflare secrets, database connection strings, or Mapbox tokens in this note
or in commits.

### Known design risks

- The map can show overlapping pins at low zoom, especially in Downtown Boise.
  Any solution must retain the six-place list, preserve keyboard operation, and
  show individual pins when zoomed in.
- Neighbourhood geometry and membership can redistribute deterministic display
  positions. Never replace the stable placement with a random offset.
- Some fixture names still resemble street addresses. Do not add new address
  display or search behaviour without resolving the privacy decision with the
  sponsor.
- The full app still contains some neutral utility classes alongside brand
  tokens. Consolidate carefully and re-run contrast checks.
- Capture screens are embedded under `/contribute` with scoped styles. Changes
  to their design must respect the content layer’s ownership and must not leak
  styles into the reading site.

### Recommended first work

1. Run `/dev` through `t0`–`t3` at phone width and with keyboard navigation.
2. Compare the implementation against De7 and De13, then resolve stale
   approval/review notes with the product owner.
3. Close the landing/web token decision before adding visual primitives.
4. Finish D1 as a design exercise before implementing passover or suggestion UI.
5. Record each new visual or interaction decision under
   `apps/web/docs/decisions/` and link it from the relevant backlog story.

The most important handoff principle is to preserve the product’s honesty: the
interface should help a reader explore uncertainty without turning uncertainty,
agreement, or silence into a score.

## Platform

I owned the Platform workstream: the pipeline, hosting, the addresses, the
deploys, the hosted database's data and our two releases to `Civum/sagas`.
Everything below is as of 15 December 2026.

### What runs where

All four Workers are on the sponsor's Cloudflare account, on Workers Free, and
nothing on them is real: the sites show fixture data only.

| Address                 | Worker              | Deployed from                                                                    | Reads                    |
| ----------------------- | ------------------- | -------------------------------------------------------------------------------- | ------------------------ |
| `sagasproject.org`      | `sagas-landing`     | `Civum/sagas`, every merge to `main` (`deploy-landing.yml`)                      | Nothing                  |
| `app.sagasproject.org`  | `sagas-app`         | `Civum/sagas`, every merge to `main` (`deploy-app.yml`, `wrangler.public.jsonc`) | The hosted database      |
| `test.sagasproject.org` | `sagas-app-preview` | The BYU-Idaho fork, every merge to its `main` (`wrangler.preview.jsonc`)         | The same hosted database |
| None                    | `sagas-db-warmer`   | By hand (`db-warmer.yml`); runs every six hours on its own schedule              | One read-only query      |

The hosted database is the sponsor's Supabase project `sagas-project`, on the
Free plan. The Workers reach it through the Hyperdrive configuration
`sagas-supabase` on his account, which holds the connection string, so no
Worker has a database secret.

### Finished

| Story                                 | Where the work is                                                                                                                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 · The pipeline                     | `.github/workflows/deploy-landing.yml` ([#7], rebuilt in [#19])                                                                                                                                                                          |
| P2 · Hosting and domain proposal      | [`docs/proposals/P2-hosting-and-domain-proposal.md`](./docs/proposals/P2-hosting-and-domain-proposal.md) ([#8])                                                                                                                          |
| P3 · The landing page, with Canon     | `apps/landing`, with its words in [`LANDING-PAGE-COPY.md`](./LANDING-PAGE-COPY.md) ([#12], [#19], [#22], [#25])                                                                                                                          |
| P4 · Host the full app                | [`docs/proposals/P4-full-app-hosting-proposal.md`](./docs/proposals/P4-full-app-hosting-proposal.md) ([#42]); Next.js 16 ([#62]); `src/cloudflare/` and `open-next.config.ts` ([#66]); cache interception ([#94]); measurements on [#34] |
| P6 · An address for the full app      | `test.sagasproject.org`, attached by the sponsor ([#35])                                                                                                                                                                                 |
| P7 · Publish the full app             | `.github/workflows/deploy-app.yml`, `.github/deploy-app/` and `wrangler.preview.jsonc` ([#93], [#102])                                                                                                                                   |
| P8 · Keep the hosted database awake   | `apps/db-warmer` ([#74]; its scheduled runs are on [#73])                                                                                                                                                                                |
| P9 · The contributing screens         | `src/features/contribute/`, at `/contribute` ([#104], [#112], [#114])                                                                                                                                                                    |
| P12 · Deploy from upstream            | `wrangler.public.jsonc` and the three deploy workflows ([#107]); the first deploy from `Civum/sagas`, run by run, is on [#106]                                                                                                           |
| Da4 · The hosted database             | Loaded with Da2's seed on 24 November and reloaded after each fixture change                                                                                                                                                             |
| Da12 · Mount the shared mocks         | `src/lib/layer-apis.ts` and `src/app/api/mock/` ([#81])                                                                                                                                                                                  |
| R1 · Our first release, and release 2 | [Civum/sagas#10], [Civum/sagas#15], and the small follow-up [Civum/sagas#16]                                                                                                                                                             |

### Started, and where each one stopped

- **P13 · Upload links for files.** Nothing is built. Only the sponsor's key
  for the test bucket `sagas-media-test` is saved, in the fork's secrets
  `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `R2_ENDPOINT`, with the
  variables `R2_BUCKET`, `R2_REGION` and `R2_FORCE_PATH_STYLE`. The story and
  `Civum/sagas` use `S3_` names, so build it with those. The design is in
  `apps/capture-api/README.md`, "Storage".
- **P4's clean-up.** P4 is done, but its temporary test files are still here,
  and my last comment on [#34] promised their removal. The header of the
  fork's `.github/workflows/p4-test-worker.yml` lists everything that one pull request
  removes. `apps/web/wrangler.test-worker.jsonc` and the `/api/test-worker`
  route also reached `Civum/sagas` with release 1, so the removal goes upstream
  too. Meanwhile they're harmless: the route answers 404 wherever
  `SAGAS_CONNECTION_CHECK` is off, and every deploy checks that. With them,
  remove the `/api/test-worker/connection` line from the check in
  `deploy-app.yml`.

### Not started

- **P5 · Keep the landing page in step with releases.** Nobody took it. Any
  change to the landing page's words needs the sponsor's approval again (the
  fingerprint in `apps/landing/src/content.ts`), and the page now deploys from
  `Civum/sagas`. The sponsor made the first change of this kind himself on
  12 December (`74e2d85`): the page links to the app and says a first version
  is open.
- **P10 · Express on Workers Free.** The content and intelligence layers had
  already released by 11 December, so the story's timing ("before either team
  is finished") has passed. The nearest starting point is the P4 test workflow
  in the fork, which creates a test Worker on `workers.dev`, checks it and
  deletes it.
- **P11 · A guide to the content layer's screens.** It had no owner and wasn't
  done. Instead, at the sponsor's request ([#11], 12 December), the preview's
  footer links to `/contribute` ([#114]). On `app.sagasproject.org`,
  `/contribute` stays off until he has reread the terms (`SAGAS_CONTRIBUTE` in
  `wrangler.public.jsonc`).

### Running the app and its tests

- **Setting up and the checks:** "Run and inspect the design locally" in the
  Design section above has the commands, and [`README.md`](./README.md#run-it),
  "Run it", the details. The local database needs Docker.
- **The deployed Worker, on your machine.** Not written down elsewhere. With
  the local database seeded, from `apps/web`:

  ```sh
  SAGAS_CONTRIBUTE=on pnpm exec opennextjs-cloudflare build --config wrangler.preview.jsonc
  CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgresql://sagas:sagas@127.0.0.1:5435/sagas_read \
    pnpm exec wrangler dev --config wrangler.preview.jsonc
  ```

  The build needs the same `SAGAS_CONTRIBUTE` as the Wrangler file, because
  pages built ahead of time render the footer, and its link to `/contribute`,
  during the build. For the public site's settings, build with
  `SAGAS_CONTRIBUTE=off` and use `wrangler.public.jsonc` in both commands.
  Every deploy runs this same build before it publishes.

### Deploying, checking and rolling back

- **The public site and the landing page,** from `Civum/sagas`:
  [`README.md`, "Deploying from upstream"](./README.md#deploying-from-upstream).
  It lists the secrets by name, the first deploy step by step, and how to roll
  back.
- **The preview,** from the fork:
  [`README.md`, "Deploying the preview"](./README.md#deploying-the-preview).
- **The landing page's checks:** `apps/landing/README.md`.
- **The warmer,** including turning it off: `apps/db-warmer/README.md`.

A "Deploy app" run that publishes ends with a summary from its last step,
"Check the site". When every line says `ok`, the address serves this commit,
and the hosted data matches the commit's fixtures. A dry run publishes nothing
and has no summary.

### Things that aren't written down anywhere else

- **When the semester ends,** the fork's deploy token ends with it. The preview
  keeps its last version and stops updating, and the sponsor decides whether
  to keep or delete `sagas-app-preview`. The public site, the landing page and
  the warmer don't depend on the fork.
- **The fork holds copies of the sponsor's keys.** Its secrets hold the
  Supabase connection string, with its password, and the R2 key for the test
  bucket. The fork belongs to the course, so once nobody there needs them, I'd
  revoke the R2 key and change the database password. If the password changes,
  update the Hyperdrive configuration `sagas-supabase` at the same time.
  Otherwise both sites and the warmer lose the database.
- **The preview's map token is mine,** a Mapbox demo-trial token with no
  address limits (Mapbox asked for a payment method to make a restricted one).
  If I delete it, the preview's map area shows the list of places instead. The
  public site uses the sponsor's own token.
- **Both sites read one database.** A reload changes what both serve, so reload
  only when the fixtures on both `main` branches match. Otherwise one site's
  deploy check fails.
- **Why Hyperdrive.** Supabase's pooler presents Supabase's own certificate
  authority, so a Worker connecting to it directly is refused (openssl's check
  returned code 19 on 14 November). `sagas-supabase` goes to Supabase's Direct
  connection host instead, with SSL mode Require, which checks the certificate
  against public roots, and caching off ([#11], 20 November). If caching is
  ever turned on, read `apps/db-warmer/README.md` first.
- **CPU on Workers Free** is capped at 10 ms per request. On the last
  measurement ([#34], 10 December), a place's page used about 2 ms. The home
  page had a 9 ms median, with a third of its requests at 10 ms or more, but
  none was cut off. `/dev` is far heavier, one reason it stays off the public
  site. If visitors grow and requests start failing for CPU, Workers Paid is
  the sponsor's decision, and #34 lists the other options.
- **Domains are the sponsor's job.** Our Cloudflare roles (Workers Admin,
  Hyperdrive Admin) can't attach a domain, so he attaches each one in the
  dashboard. Routes stay out of the Wrangler files, so a deploy token never
  needs domain or DNS permission.
- **`APP_DOMAIN_ATTACHED`** in `Civum/sagas` tells the deploy check that
  `app.sagasproject.org` must answer. If it's unset, a run stays green even
  when the address stops answering.
- **Node.js 20 in GitHub Actions.** Every run warns that
  `actions/checkout@v4`, `actions/setup-node@v4` and `pnpm/action-setup@v4`
  target Node.js 20 and are being forced onto Node.js 24. Nothing breaks yet.
  Moving them to versions made for Node.js 24 is a small pull request.
- **The content layer's screens build from source.** The repository pins
  Node.js 22.10 (`.nvmrc`), which is too old for `apps/capture-web`'s Vite
  build. So `next.config.mjs` points `@sagas/capture-web` at its source
  (`resolveAlias`), and the site compiles it. If their screens stop compiling
  inside the site, look there first.

[#7]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/7
[#8]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/8
[#11]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11
[#12]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/12
[#19]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/19
[#22]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/22
[#25]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/25
[#34]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34
[#35]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/35
[#42]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/42
[#62]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/62
[#66]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/66
[#73]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/73
[#74]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/74
[#81]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/81
[#93]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/93
[#94]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/94
[#102]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/102
[#104]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/104
[#106]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106
[#107]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/107
[#112]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/112
[#114]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/114
[Civum/sagas#10]: https://github.com/Civum/sagas/pull/10
[Civum/sagas#15]: https://github.com/Civum/sagas/pull/15
[Civum/sagas#16]: https://github.com/Civum/sagas/pull/16

## Map and discovery

Not written yet.

## Narrative page

Not written yet.

## Data

Not written yet.
