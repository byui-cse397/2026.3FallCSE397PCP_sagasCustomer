# Design handoff — Sagas experience layer

This note is for the next person or team responsible for design work on Sagas.
It describes the design state at the end of the current team’s work, where the
decisions live, what has been implemented, and what still needs design work.

This is a handoff, not a replacement for the backlog or product
specification. When this note conflicts with the contract, the contract wins.
When it conflicts with `apps/web/STATEMENT-OF-WORK.md`, the statement of work
wins.

## Start here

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

## Product and design direction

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

## Current design system

The web app uses the brand values in `apps/web/tailwind.config.ts`:

| Token | Value | Intended use |
| --- | --- | --- |
| `brand-ink` | `#141414` | Primary text and dark surfaces |
| `brand-paper` | `#FAF8F3` | Page backgrounds and light surfaces |
| `brand-red` | `#B3001B` | Links, accents, and emphasis on paper |
| `brand-red-on-ink` | `#E0303F` | Marks and large text on ink only |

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

## Design artifacts and story status

### Completed or implemented

- **De7 — component design:** [`DE7-COMPONENT-DESIGN.md`](./DE7-COMPONENT-DESIGN.md)
  defines the map pin, site list item, narrative header, memory/source,
  competing detail versions, and record/contributor states. It includes
  normal, loading, empty, long-name, and disagreement cases.
- **De8 — older-reader review:** [`DE8-OLDER-READER-REVIEW.md`](./DE8-OLDER-READER-REVIEW.md)
  records readability, contrast, touch-target, and labeling review.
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

### Documented, implemented, or awaiting final review

Confirm these with the product owner before treating them as permanently
settled:

- **De1 — wireframes and tokens:** [`LANDING-PAGE-WIREFRAME.md`](./LANDING-PAGE-WIREFRAME.md)
  and the landing token file exist. The landing tokens are still temporary.
- **De9 — landing page to full app:** [`DE9-FULL-APP-LINK-DRAFT.md`](./DE9-FULL-APP-LINK-DRAFT.md)
  exists, but final copy and sponsor approval should be checked.
- **De10 — full-app home:** the decision is in
  [`docs/decisions/0002-full-app-home.md`](./docs/decisions/0002-full-app-home.md).
- **De11 — neighbourhood map treatment:** implementation exists, but the
  brand record notes review items around pin overlap, boundary fill, credits,
  explanatory copy, integrity patterns, contrast, and focus.
- **De13 review:** the record says the direction was sponsor-approved in issue
  #75 while also retaining pending review notes. Resolve that stale status in a
  decision or issue before changing the visual direction.

### Started but not fully finished

- **D1 — suggestion interface:** the constraints are documented, but the
  design exercise, mockups, and reasoning are not complete. Passover counts must
  remain hidden and passovers must not feel like votes.
- **E1 — claim references:** the interaction direction is in `BACKLOG.md`, but
  the complete reference treatment is not finished. A reference needs more than
  colour: it also needs a label or icon and an accessible name.
- **D2 — explore mode:** the backlog has a detailed screen brief, but the
  explore screen is not complete. It includes claim actions, swipe or carousel
  movement, and three equal passover choices.

### Not started or deferred

- **D3 — suggestion ordering:** deferred until D2 and passover storage exist.
- **Researcher view:** cross-site search, claim-to-record exploration, and citation/export.
- **Section layout at scale:** grouping a busy site with many claims.
- **Uncertain dates and language:** wording such as “sometime in the fifties, probably.”
- **Graph view:** showing the claim graph beside the narrative.
- **Full accessibility audit:** current work includes targeted checks, not a complete audit.
- **Shared landing/web token source:** deferred after the temporary landing tokens.

Do not rewrite the backlog to make this list look complete. Update this note
and the relevant story when work actually lands.

## Important implementation locations

| Design area | Main location |
| --- | --- |
| Global web styles | `src/app/globals.css` |
| Web brand and Tailwind values | `tailwind.config.ts` |
| Shared footer and metadata | `src/app/layout.tsx` |
| Map and discovery | `src/features/map/` |
| Narrative page | `src/features/article/` |
| Site header and integrity presentation | `src/features/site/` |
| Generic UI guidance | `src/components/ui/README.md` |
| Landing page copy | `LANDING-PAGE-COPY.md` and `../landing/src/content.ts` |
| Landing styles/tokens | `../landing/src/styles.css` and `../landing/src/tokens.css` |
| Fixture-state sandbox | `src/app/dev/` |

`src/components/ui` is generic and must not import `@sagas/contracts`. A
component that knows what a claim, detail, dispute, or record is belongs under
`src/features/`.

## Run and inspect the design locally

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

## Deployment and environments

The preview is a Cloudflare Worker deployed by
`.github/workflows/deploy-app.yml` after CI passes on `main`. It uses fixture
data and is intended for review at `https://test.sagasproject.org` and
`https://sagas-app-preview.stanton-5e3.workers.dev`.

The preview has the development sandbox enabled and search engines disabled.
The other two layer APIs point to mocks unless a person deliberately changes
`SAGAS_CAPTURE_API` or `SAGAS_GRAPH_API`. A failed real API call must not fall
back to a mock.

The landing page is a separate static Worker. Deployment and rollback details
are in `apps/landing/README.md` and `apps/web/README.md`. Do not handle
Cloudflare secrets, database connection strings, or Mapbox tokens in this note
or in commits.

## Known design risks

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

## Recommended first work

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
