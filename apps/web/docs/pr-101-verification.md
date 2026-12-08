# PR #101 verification

## Local production checks

On 8 December 2026, Codex built the PR #101 branch at `b6674ac` with the
`b016262` merge resolution and review changes applied. The local PostGIS database
was seeded with 24 fixture snapshots. Next.js prerendered the six public pages
for the bakery, corner shop, freight depot, Gaskell's lunch counter, Hoefer
bench, and shoe repair. Requests to each page returned 200 with the database
configured to an unreachable endpoint. An unknown slug and both internal Hays
slugs returned 404 in the production smoke check.

Headless Chrome 158.0.8127.108 on Windows used the local production build at
`http://127.0.0.1:3101/#places`. At viewport widths of 320, 375, 430 and 1280
CSS px, both Hays pins had distinct 44 × 44 px hit targets and both place names
could be searched and opened individually from the list. Opening the bakery
from the pin and returning restored its query and pin position. List return
restored the query and keyboard focus, and there was no horizontal page
overflow. The phone widths used Chrome touch emulation.

The initial blocked-Mapbox pass had three timeouts. The blocked-Mapbox repeat
waited for the fallback message before searching and for the article's
navigation state before using Back to map. Search, opening each Hays place,
query restoration and list focus passed at all four widths.

On Linux with Node 22.23.5 and pnpm 9.15.4, fixture regeneration matched the
repository index. Typecheck, lint, acceptance and the full test suite passed.
Acceptance had 67 passing cases and 13 existing todos. The full suite had
681 passing tests, including 154 web tests. The seeded production build
passed on Linux and Windows.

## MANUAL VALIDATION REQUIRED

M5 acceptance is pending. Sam or a teammate should open a reachable build of
this PR on a physical phone. Record the tester, device, browser, date, portrait
width, URL and commit, plus the outcomes and any failures.

1. Ask a first-time reader to find **Hays Bakery** without coaching. Observe
   whether they find and use the search or list shortcut.
2. With Mapbox enabled, open the bakery from its pin. Use **Back to map** and
   check the search, filter and camera. Open it from the list and check query
   and focus restoration on return.
3. Repeat the list visit with Mapbox unavailable. Check both Hays places are
   individually searchable and selectable. Check touch targets, text overflow,
   and focus at available portrait widths in the 320–430 px range.
4. If feasible, record a separate screen-reader walkthrough of finding,
   opening and returning from a place via the list.

Both Hays pins use M8's fixed, approximate locations within their
neighbourhoods. Their positions are independent of the real street addresses.

## P4 hosted run 3 pending

Ema reported about 2.5 ms for uncached local discovery and no measurable hit
cost. The reported pre-PR hosted regression after #90 had median CPU increases
from 4 to 9 ms on `/api/sites`, 5 to 12 ms on `/api/sites/[slug]`, and 14 to
31 ms on `/dev`. All five cutoffs in 100 requests occurred on `/dev` and
were CPU cutoffs. The run reported zero memory cutoffs. Every route except
`/terms` missed 8 ms p99. Run 2 measured about 17 ms median for
`/sites/freight-depot` with cache interception. The roughly 12 ms projection
for discovery caching alone is an estimate.

Ema and the platform team own the hosted rerun after #101 merges. Record
routes, request counts, median/p90/p99, cold starts, CPU and memory failures,
and the comparison with the baseline in issue #34. Use that evidence for
the Workers Free deployment decision before P7. [P4 tracking issue #34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34)
