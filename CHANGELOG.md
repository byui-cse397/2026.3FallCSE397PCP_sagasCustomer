# Changelog

Every change to `@sagas/contracts` or `@sagas/fixtures` gets an entry here with a
contract version, who it affects, what a consumer has to do, and most
importantly **why it changed and where it came from.**

**One changelog, not one per school.** A change frequently touches two layers,
and more to the point, seeing that the intelligence team found a flaw the
experience team is now working around is the entire reason the contract sits in
the middle. Splitting this file would hide the one thing it exists to show.

Entries name **layers**, not schools. Layers are stable; which university owns
one is not, and this file should still make sense to next year's cohort.

Changes land on Sundays, and the upstream watch in each fork reports them on Monday morning. See "When the contract changes" in
`docs/WORKING-TOGETHER.md`. Your fork is pinned, so nothing here reaches you until you pull.

**Two kinds of entry.** A contract change carries a version number. A repo change
(a new app, a new guide, tooling) carries a date only, because it does not move
the contract. Both say who they affect, and both are worth a Monday glance.

**Check this file every Monday.** If the **Affects** line doesn't name your
layer, you can stop reading and get on with your week.

## Entry format

```
## vX.Y.Z — YYYY-MM-DD

**Affects:** experience layer · intelligence layer · content layer · none (additive)

**What:** One line. The diff, in English.

**Why:** Where this came from. Which team hit it, or which conversation caused
it. This is the most useful field in the entry.

**You need to:**
- *experience layer* — nothing, or the specific migration.
- *intelligence layer* — nothing, or the specific migration.
```

---

## 2026-12-12 — the landing page links to the app

**Affects:** experience layer

**What:** the landing page at https://sagasproject.org has a new main button, "Explore the map",
that opens the app at https://app.sagasproject.org. "Why Sagas exists" moves to a second button.
The closing section now says a first version is open and that its places and stories are invented
examples for now, and the footer says the same. `apps/landing` gains an `open` link in the hero,
and `apps/web/LANDING-PAGE-COPY.md` has the new wording. The sponsor approved it, and
`src/content.ts` records the approval and the new fingerprint.

**Why:** the app went live today, and the landing page still said the site wasn't open, with no
way to reach it.

**You need to:**
- *experience layer* — sync upstream before your next change to `apps/landing` or
  `LANDING-PAGE-COPY.md`.
- *intelligence layer* — nothing.
- *content layer* — nothing.

## 2026-12-08 — the capture mock answers the guest routes

**Affects:** experience layer

**What:** the content layer's mock in `packages/mock-apis/src/capture.ts` now answers the guest
routes under `/users/guests` in the same shapes as the content layer's second release: start a
guest, find it again by its token, log in with the token, complete the profile, rotate the token,
end the session, and delete it. It keeps guests in memory like everything else it holds, and marks
each one `fictional`.

**Why:** the content layer's contributing screens start a guest profile before a record is handed
over. Against the mock they stopped at "Could not start guest profile", because the mock didn't
have those routes.

**You need to:**
- *experience layer* — nothing. Once you pull, adding a record through the content layer's screens
  works against the mock.
- *intelligence layer* — nothing.
- *content layer* — nothing.

## 2026-12-07 — a score is its terms added up, in the guides

**Affects:** intelligence layer

**What:** `docs/START-INTELLIGENCE-LAYER.md` and `docs/PHASE-2-INTELLIGENCE-LAYER.md` said how the
terms combine was yours to decide. They now say you decide how to work out each term, and the score
is the terms added up. `docs/DESIGN-QUESTIONS.md` adds one candidate answer under "How references
get added": the person writing a claim highlights part of the text and picks a type, suggestions
from `findReferences` show up for them to confirm, and the screen prompts them if the claim has no
references. Which layer builds that screen is open.

**Why:** the sponsor decided in November that a score is its terms added up, and the contract's
comment on `claimScore` has said so since 2.7.2. The two guides still had the older wording. The
reference candidate came up at the intelligence layer's meeting on 7 December.

**You need to:**
- *intelligence layer* — nothing. `findReferences` stays as it is.
- *experience layer* — nothing.
- *content layer* — nothing.

## 2026-12-07 — the Hays places go by their descriptors

**Affects:** experience layer

**What:** the two Hays fixture places are named "Hays Shoe Repair" and "Hays Bakery" instead of
"1114 Hays Street" and "1116 Hays Street". The slugs (`hays-1114`, `hays-1116`), the ids, the
`aka` names and the private `address` stay as they were.

**Why:** a place shows its descriptor and never its house number (sponsor, 4 December, answering
the experience layer's naming question). Locals can find "Hays Bakery" and a stranger across the
country can't. The sponsor said then that he'd rename the fixtures to match.

**You need to:**
- *experience layer* — sync from upstream. Two of your tests expect the old names:
  `apps/web/src/app/page.test.tsx` searches for "1114 Hays Street" and "1116 Hays Street", and
  `apps/web/src/app/api/sites/route.test.ts` expects them as names. Change both to the new names.
  The `aka` searches ("the shoe repair", "the bakery") still work.
- *intelligence layer* — nothing.
- *content layer* — nothing. `apps/capture-web` keeps its own copy of these names in
  `src/mocks/mapData.ts`, and it doesn't read the fixtures.

## 2026-12-06 — no agreement count on the page

**Affects:** experience layer

**What:** `ConfidenceIndicator` no longer says how many people agree. It shows the claim's
confidence label and how many independent records back it, and nothing else. `supportSummary`
takes only the independent record count. The acceptance case `affirmation-without-independence`
now reads "Show no agreement count, and never present agreement as corroboration."

**Why:** the sponsor decided that readers never see how many people said "sounds right". Sagas
isn't a site where people vote on what's true, and a visible count turns a passover into a vote.
The component still showed "N people agree, with no independent record yet", which the sponsor
caught on 6 December. If a page shows anything, it shows where the claim stands after scoring.

**You need to:**
- *experience layer* — sync from upstream. If you call `supportSummary` yourself, drop the second
  argument. Anything you build that reads `passover` counts from `ClaimState` keeps them off the
  page. They're for the scorer and for choosing which claim comes next.
- *intelligence layer* — nothing.
- *content layer* — nothing.

## 2026-12-06 — two passover questions closed

**Affects:** intelligence layer, experience layer

**What:** "Can a passover point at one detail?" and "How to tell silence from doubt" move from
`docs/DESIGN-QUESTIONS.md` to `docs/CLOSED-QUESTIONS.md`, as "A passover is about the whole claim"
and "Asking for a passover is honest, because leaving is free". The scoring rules lose the
placeholder for a passover on part of a claim, and the placeholder about silence now points at
the closed entry.

**Why:** the sponsor decided both on 6 December, working out how passovers behave in explore mode.

**You need to:**
- *experience layer* — nothing. A passover is about the whole claim, and a reply shows the words
  it points at.
- *intelligence layer* — nothing.
- *content layer* — nothing.

## 2026-12-06 — the fixtures have media files

**Affects:** experience layer, content layer

**What:** `packages/fixtures/media` holds a file under every storage key in the fixtures except
the freight depot's video: four public domain photographs, a menu, a plaque, a shop sign, two
directory pages and two recordings. `media/CREDITS.md` says where each one comes from. The media
sizes, image dimensions and recording lengths in the fixtures now match the files, so the states
change. The French recording is now 80 seconds long rather than thirty minutes. The claim still
cites 0:18 to 1:10 of it. The content layer's mock serves each file from `GET /media/:key` under Node, and a new
`mediaBaseUrl` option points its links at a copy the site serves itself, for a host with no file
system.

**Why:** a page or a contributing screen looked empty without a real photo or recording behind a
record.

**You need to:**
- *experience layer* — nothing. On Workers the mock can't read the files and still serves a
  placeholder for an image. Copy `packages/fixtures/media/records` into your static files and pass
  its path as `mediaBaseUrl` if you want the real ones there.
- *intelligence layer* — nothing.
- *content layer* — nothing. The files are there if you want real uploads to test with.

## v2.9.0 — 2026-12-06

**Affects:** experience layer, intelligence layer, content layer

**What:** three changes. A passover now carries `sessionId` (one visit to explore mode, from
opening it to leaving it), `step` (where it falls in that visit, counting from 1) and `undoneAt`
(set when the reader walks back over it). The fixtures have a new `passover_undone` event, only the
reader who left a passover can undo it, and an undone passover counts for nothing. The freight
depot has one, so its states change. A site now has a `type`: `business`, `food`, `industry`,
`transport`, `civic`, `outdoors`, `home`, `worship` or `other`. It's optional, so a site without
one still fits the contract, and you read a missing type as `other`. Every fixture place has one. The scoring graph in `@sagas/fixtures/scoring` gains an
optional `siteLocation`, the place's true location, which only the scorer reads. The content
layer's mock no longer returns a place's coordinates: every place and map node carries its
`neighbourhood` and that neighbourhood's `bounds` instead, from the boundaries in
`packages/fixtures/geo/`, and `neighbourhoodAt` in `@sagas/fixtures` finds them for a point.

**Why:** the sponsor decided on 6 December how passovers work in explore mode. Moving to the next
claim answers one, going back undoes the last answer, and leaving explore mode records nothing.
Keeping the path is what lets back undo an answer. A map marker needs a type to show an icon rather
than a number. Scoring weighs a record by how far from the place it was made, so the scorer needs
the place's true location, while a public route only ever gives the neighbourhood or its bounds.

**You need to:**
- *experience layer* — when you save a passover, save its `sessionId` and `step`, and set
  `undoneAt` when the reader goes back over it rather than deleting the row. Leave undone passovers
  out of anything you count. Readers never see passover counts. If you read places from the
  content layer's mock, they have `neighbourhood` and `bounds` and no `coordinates`. M8 already
  spaces markers inside a neighbourhood, so it needs nothing more. Use `type` for a marker's icon,
  and `other` when it's missing.
- *intelligence layer* — nothing. If you want to weigh a record by its distance from the place,
  read `siteLocation`. The graph only holds passovers that stand.
- *content layer* — nothing. A pull request on your fork stores a place's type and returns it.
  Until it's merged, your places have no type, and readers treat that as `other`.

## 2026-12-06 — the content layer's mock answers the contributing screens

**Affects:** experience layer

**What:** the content layer's mock in `packages/mock-apis` answers most of the routes that layer's
contributing screens call: `GET /map/nodes` and a node's preview, `GET /sites/:idOrSlug/records`,
`GET /records?id=` and `?siteId=`, `GET /records/pending-translation`, and `POST /records/submit`
alongside `POST /records`. `GET /media/:key` serves the media files. No route gives a place's
address or exact location, and v2.9.0 above says what they give instead. The guest routes aren't
mocked. The shapes follow the content layer's first release. The table in
`packages/mock-apis/README.md` lists each route.

**Why:** the site's preview points at the mock until the real content API is hosted, and the
mock was missing most of what those screens need.

**You need to:**
- *experience layer* — nothing. Image links start with the `basePath` you mount the mock at, and
  the site already passes one.
- *intelligence layer* — nothing.
- *content layer* — nothing.

## 2026-12-06 — scoring rules can be marked pending

**Affects:** intelligence layer

**What:** `runScoringRules` in `packages/fixtures/scoring/rules.ts` takes an optional third
argument, `{ pending: [...] }`, a list of rule names your scorer doesn't pass yet. A pending rule
still runs and is expected to fail, so it doesn't turn your checks red. When one starts passing, it
fails on purpose with "(pending)" in its name, to tell you to take it off the list. A name that
matches no rule fails as well, so a typo can't hide a rule. The focus summary lists pending rules
separately, and doesn't count them toward an area's label until your scorer passes them.

**Why:** the only way to keep the checks green with some rules failing was to skip the whole file,
which also hid every rule that passes. With a pending list, the rest keep running and the list
shows exactly what's left.

**You need to:**
- *intelligence layer* — if some rules fail, pass `{ pending: [...] }` with their names as the third
  argument to `runScoringRules` in `apps/graph-api/src/scorer.test.ts`, and take out the
  `describe.skip`. A name is the quoted title in `rules.ts`, without the prefix Vitest prints
  before it.
- *experience layer* — nothing.
- *content layer* — nothing.

## 2026-12-02 — the content layer's second release is its final version

**Affects:** content layer

**What:** in `docs/WORKING-TOGETHER.md` and stories R1 and H1 in `apps/capture-api/BACKLOG.md`,
the content layer's second release is required and due on Monday 7 December by midnight, with the
course work. It's the version you turn in for your course. Your course's project handoff can count
as H1.

**Why:** your course work is due on Monday, so the version you turn in is your final one, and the
second release is how the other layers' review of the first one gets answered.

**You need to:**
- *content layer* — open your second release by midnight on Monday 7 December, from a fresh
  `release-2` branch, with the version you turn in.
- *intelligence layer* — nothing.
- *experience layer* — nothing.

## 2026-11-29 — every layer's first release is required

**Affects:** content layer

**What:** in `docs/WORKING-TOGETHER.md` and story R1 in `apps/capture-api/BACKLOG.md`, the content
layer's first release is now required, like the other two layers'. Refining it in the second release
is the stretch goal, after your course work. In `docs/DESIGN-QUESTIONS.md`, the depth question says
which part is already fixed (agreement isn't a claim in the graph, so it adds no weight there).

**Why:** a release that's upstream, however unfinished, lets the other two layers read it and build
against it, and that's worth more than a finished one that stays on a fork.

**You need to:**
- *content layer* — open your release pull request by the end of Wednesday 2 December, with your
  app as it is. After that, your course work comes first.
- *intelligence layer* — nothing.
- *experience layer* — nothing.

## v2.8.0 — 2026-11-29

**Affects:** intelligence layer, experience layer

**What:** `detailScore` no longer has `contested`. The contract's `contests` helper is gone.
`pointsAt`, from `@sagas/contracts` and `@sagas/fixtures/scoring`, replaces it. Unlike `contests`,
it doesn't check the relation, so keep the disputes first, as `apps/graph-api/src/walk.ts` now
does. A dispute is now listed on a detail only when it points at exactly those words. A dispute of
the whole claim, or of a longer excerpt, is no longer listed on the details inside it. That applies
to `detailScore.claimIds`, to `detailStatus.disputes` in the fixture states, to the stand-in scorer
and to the graph mock. A dispute of the whole claim is still in the claim's own `disputes`, and
it's the one there that no detail lists. The scoring rules check `claimIds` in place of
`contested`. A new rule, "leaves the details inside a longer excerpt alone when someone replies to
it", replaces the placeholder that asked whether a reply to "opened in 1948" supports "1948". It
doesn't, and the open question about it in `docs/DESIGN-QUESTIONS.md` is gone. No fixture has a
dispute that the new rule moves, so the states only lose the `contested` lines.

**Why:** a dispute already says a detail is disputed, so the flag added nothing. A detail stands
alone: it's the words a claim pointed at, details can overlap, and a detail doesn't know what it
overlaps. The old rule marked a detail disputed whenever a dispute covered the whole claim or a
longer excerpt, even though that dispute didn't point at the detail.

**You need to:**
- *intelligence layer* — list a dispute in a detail's `claimIds` only when it points at exactly
  that detail. A dispute of the whole claim or of a longer excerpt no longer goes there, and two
  rules under "targets" check it. If your code imports `contests`, it's gone: use
  `relation === "dispute" && pointsAt(...)`, as `walk.ts` now does. Give a detail weight only from
  the replies that point at exactly it. You can drop `contested` from what your scorer returns.
- *experience layer* — if your page shows a dispute of the whole claim, read it from the claim's
  `disputes`, because it's no longer in `detailStatuses`. If anything reads
  `detailScore.contested` (in `claimState.score.details`), read that detail's `disputes` instead.
  The claim's `confidence` label hasn't changed.
- *content layer* — nothing.

## 2026-11-26 — corrections to the release steps

**Affects:** all three layers

**What:** "Sending a release" in `docs/GIT.md` now runs the checks in the code block, adds only
`pnpm-lock.yaml` by hand, and has you list the staged files with `git diff --cached --stat
upstream/main` before committing. It also covers a fork whose `main` only changes through a pull
request, and says a release doesn't wait for a check-in to merge upstream. The `capture-api`
README and the content layer's phase guide say that the content layer builds upload links against
MinIO on its own machine, and the experience layer builds them against R2 on the live site. The
`capture-web` README says what the site expects to need from that folder. In
`docs/WORKING-TOGETHER.md`, the paragraph about switching between the mocks and the real APIs says
who flips the switch, and the rule about Sundays says the releases don't wait for one. In
`apps/web/README.md`, "Deploying it" has a line about sizing hosting for the traffic Sagas expects.
`packages/mock-apis/README.md` says what nobody has checked yet. The release section now has the
intelligence layer's first release carry its scorer however unfinished, and adds `apps/ui-api` and
`apps/db-warmer` to the experience layer's list. The experience layer's statement of work and start
guide say it builds the upload links on the live site.

**Why:** the old steps ran `git add apps packages`, which would have staged any untracked file in
those folders that `.gitignore` doesn't cover, such as a `.dev.vars` file with secrets in it. A
fork whose `main` needs a pull request refuses the `git push origin main` step. The two upload
passages read as if they disagreed.

**You need to:**
- *every layer* — use the new "Sending a release" steps for your release.
- *content layer* — nothing else. Your upload work against MinIO is unchanged.
- *intelligence layer* — put your scorer in `apps/graph-api` on your `main` for the first release,
  as far as it's got.
- *experience layer* — add `apps/ui-api` and `apps/db-warmer` to your release. The hosting line
  matches what we agreed in your questions issue.

## 2026-11-22 — releases, mock APIs, and an open question about the graph

**Affects:** all three layers

**What:** `docs/WORKING-TOGETHER.md` has a new section, "Releases at the end of the semester", with
the dates and what each layer sends, and `docs/GIT.md` has "Sending a release". A new package,
`packages/mock-apis`, stands in for the content layer's API and the intelligence layer's API until
their releases are merged. `docs/DESIGN-QUESTIONS.md` has a new open question, "How does a claim's
place in the graph count toward its score?", with a placeholder in the scoring rules. The
`capture-web` and `capture-api` READMEs say who brings the contributing screens into the site and
who builds the upload links.

**Why:** the three semesters end on different days, so the layers come together early, and no
layer has to wait for another's release to work against its routes.

**You need to:**
- *content layer* — read the release section. Your first release is a pull request by the end of
  Wednesday 2 December.
- *intelligence layer* — the same, and the new open question is yours.
- *experience layer* — the same. Your backlog has the stories for mounting the mocks.

## v2.7.2 — 2026-11-22

**Affects:** intelligence layer, experience layer

**What:** the comment on `claimScore` in `model.ts` now says a claim's score is its terms added up,
and points at the open question about the graph. The fixtures' stand-in scorer no longer raises a
total below 0.25 to 0.25. No fixture value changes, because no total was that low. The shape
doesn't change.

**Why:** a score you can check by adding up its terms is easier to explain and to trust, and the
glossary in `apps/graph-api/BACKLOG.md` already said so.

**You need to:**
- *intelligence layer* — make your scorer's `score` the sum of its `terms`, if it isn't already.
- *experience layer* — nothing.
- *content layer* — nothing.

## 2026-11-15 — stories for places and requests, a glossary, and the brand

**Affects:** content layer · intelligence layer · experience layer

**What:**
- `apps/capture-api/BACKLOG.md` gains C11 to C14 (dropping a pin to create a place, finding a
  place or adding it, the sites API, and adding records to a place) and C7 to C10 (queues of
  transcription and translation requests, a screen for working a request, and processing uploads
  in the background).
- `apps/graph-api/BACKLOG.md` gains a glossary of the project's words in plain English, and S16,
  a test that the example graphs are valid.
- `packages/brand/` holds the Sagas logo, colours and favicons, with a README on using them.

**Why:** each layer needed its next work written down plainly, and the teams asked for a logo,
colours and a font.

**You need to:** nothing yet. Pull upstream when you start a new story, and use
`packages/brand/` wherever you show the name.

## v2.7.1 — 2026-11-15

**Affects:** content layer

**What:** the comment on `collection` in `model.ts` said a collection is the records one profile
handed over together. That was wrong. A collection is a profile's records, kept together so every
record can say where it came from. The shape doesn't change. The comment now also says what's
coming and isn't in the contract yet: one collection per profile, copies marked as copies, and
links between related media.

**Why:** the old comment described the model wrongly, and the code is what you build from.

**You need to:**
- *content layer* — nothing now. If your code treats a collection as one upload session, keep it
  working for now, and don't build further on that idea.
- *intelligence layer* — nothing.
- *experience layer* — nothing.

## v2.7.0 — 2026-11-05

**Affects:** experience layer

**What:** `graphState` no longer has `stateId` or `label`. It keeps `asOf`, the time the state
reflects. `reduceToState(events, asOf)` now takes a time where it took a fixture moment. The
fixtures still have t0 to t3. Their state files and `reduceToStates` keep each moment's id and
label on `FixtureState`, a fixtures-only type that isn't in the contract.

**Why:** every claim, record and passover carries its own time, so a site as of a time can be
worked out from them. The named moments are something the fixtures need for testing, and the
model doesn't. The sponsor decided this on 5 November.

**You need to:**
- *experience layer* — pull upstream. `state.stateId` and `state.label` are gone, so use the moment
  you asked for, or `state.asOf`. If your `ArticleView.tsx` keys sections on `state.stateId`, change
  it to `state.asOf`, because the old key won't typecheck. Da11, in the backlog pull request #51,
  moves the read model to answering by time.
- *intelligence layer* — nothing. The scoring graph already uses `asOf`.
- *content layer* — nothing.

## 2026-11-12 — a handoff story for every layer

**Affects:** content layer · intelligence layer · experience layer

**What:** each layer's backlog gains H1, a handoff note in your app's folder: what you finished,
what you started and where it stopped, what nobody started, how to run it, and anything the next
team should know.

**Why:** whoever picks up your work in spring starts from your note instead of from scratch.

**You need to:** nothing yet. It's for the end of the semester.

## 2026-11-09 — terms `provisional-0.2`

**Affects:** content layer · experience layer

**What:** `docs/TERMS.md` is now version `provisional-0.2`. "What we keep about you" says that
if someone marks contributions as they read ("sounds right", "don't know" or "don't care"), Sagas
keeps those choices with their profile, to suggest what to show them next.

**Why:** passovers are kept with a profile, and the terms didn't say so.

**You need to:**
- *content layer* — show `provisional-0.2` where your terms screen shows a version, and store it
  as `termsVersion` on new records. Records made under `provisional-0.1` keep that version.
- *experience layer* — nothing beyond your terms page (De12) showing the current file.

## 2026-11-08 — stories for the minimum scorer

**Affects:** intelligence layer

**What:** `apps/graph-api/BACKLOG.md` gains a table of the eight things the scorer does this
semester, the stories for each and where each stands, and six new stories: S10 stores claims, S11 is a plain screen for writing
them, S12 explains a score, S13 runs on the examples and the first real place, S14 scores live
with `POST /score`, and S15 lets the experience layer call the scorer.

**Why:** the minimum scorer was a list in an email. As stories, each of you can pick one and see
what done looks like.

**You need to:** nothing before Monday. We'll go through them together at the meeting.

## 2026-11-08 — neighbourhood boundaries

**Affects:** experience layer · content layer

**What:** `packages/fixtures/geo/` holds the city's neighbourhood boundaries as GeoJSON, with a
README saying where they come from, how to credit them, and how to refresh them. Every fixture
site falls inside one of them.

**Why:** the map's shapes (M6) need them, and so does anything that places a point within a
neighbourhood. Keeping one copy upstream means every team works from the same boundaries.

**You need to:** nothing yet. Pull upstream when a story needs the boundaries.

## 2026-11-05 — stories for references and the terms screen, and two placeholder rules

**Affects:** intelligence layer · content layer

**What:** The content layer's backlog gains C6, the terms screen, split out of C1 so it stands on
its own. The intelligence layer's backlog gains S9, `findReferences(text)`, and
`apps/graph-api/cases-graph.json` shows the newer cases as a graph you can open in `graph:view`. "matching across branches" and "targets"
each gain a placeholder rule: a denial in another thread isn't support, and whether context
about a longer excerpt supports the details inside it.

**Why:** the sponsor's email of 3 November made references yours, and no story said what that
means. Reviewing the independence pull request found the two refinements, and they're here so
you can see them coming.

**You need to:** nothing yet. Placeholders don't fail, S9 is further down the order, and C6 asks
for what C1 already did.

## v2.6.0 — 2026-11-03

**Affects:** intelligence layer · experience layer · content layer (one field name)

**What:**
- **A claim's edge lives on the claim.** Every claim now has a `relation` and a `target`, and
  those two are its edge. `target` is `{ claimId | recordId, details }`: what a claim points
  into, and where inside it. `relation` is `extension` or `dispute`, and a dispute also has
  `reasoning`, required. A first claim about a photo extends the photo. `disputeEdge`,
  `extensionEdge`, `edge`, `edgeType`, `parentClaimId`, `disputedClaimId` and the scoring
  graph's `edges` are gone as stored objects, and `repliesTo(graph, claimId)` reads the edges
  off the claims.
- **`target.details` lists where a claim points.** Each entry has `at`, an object: `{ start,
  end, text }` for words, with positions in characters, or `{ start, end }` for a window of a
  recording, in seconds. An extension has only `at`. A dispute says "not X but Y", so on each
  detail it points at it also has `to`, required: the words in its own text that replace that
  detail. `to` replaces `proposedValue`. A dispute of the whole claim has no details, and its
  own text is what it says instead. `A.target.details` says where A points. `detailsOf(graph,
  "A")` says what others point at in A.
- **A transcript or a translation is a record, and it can be disputed.** A claim about one has
  `recordId`. A record that stands on its own can only be extended, because it stays true
  as evidence that someone said something. A record with a `parent` is someone's rendering, so
  it can be disputed too. The scoring graph checks this, and `recordNode` gains `parent`.
- **One claim can point at several details,** so "Sally bought a pink hat" disputed as
  "Brandon bought a blue hat" is one claim, and its evidence is cited once. No details
  means all of the target, and that goes for a dispute too. A dispute of the whole claim
  contests every detail inside it, and so does a dispute of a longer excerpt that contains
  a detail.
- **An excerpt is now an object,** `{ start, end, text }`, with character positions. `at`
  counts into the target's text, and `to` and a reference count into the claim's own text.
  `claimDetail.excerpt`, `detailScore.excerpt` and `claimReference.excerpt` all use it.
  `findExcerpt(text, words, occurrence)` makes one. The same words in the same place are
  one detail, so the two "1950"s in one sentence can be two details. `detailId` now takes an
  excerpt, and an id looks like `claim#9-13`.
- **A claim's text doesn't change once it's saved,** because the positions count into it.
  A correction is a new claim. The one exception is a claim awaiting translation, whose first
  rendering supplies its text.
- **`claimEvidence` loses `excerpt`.** Evidence backs whatever its claim points at, and
  marking your own words no longer makes a detail. Only another claim pointing at them does.
- **`detailStatus.disputes` is now a list of `claimDispute`,** a summary worked out from the
  dispute's own claim, and it includes disputes of the whole claim. `detailStatus.extensions`
  is a list of claim ids, and `claimState` gains `disputes`.
- **`scoreTerm.family` is now `'content' | 'behavior'`.** The repository moved to US spelling,
  and this is the one place that reached a value your code can depend on.

- **Routing moves to the experience layer.** Working out what to put in front of whom mostly
  reads profiles and passovers, so it fits that layer's data, and the intelligence layer's
  matching plugs in later. No shape changes. It's a backlog item, and no statement of work
  changes.

**Why:** the contract is the template teams build from, and 2.5.0 said where a reply points
in several places: `claim.target`, an edge, `parentClaimId` and `disputedClaimId`. Nothing kept
them in agreement. Plain-string excerpts also couldn't tell repeated words apart, and a
dispute with two changes had nowhere to put the second. 2.5.0 was meant to be the last big
change this semester and it turned out not to be. The sponsor decided it was better to change
it now than to let anyone build on the old shape.

**You need to:**
- *experience layer* — pull upstream. If you're coming from 2.4.0, read the 2.5.0 lines
  too, and skip what this entry undoes.
  - Tell a dispute from an extension with `claim.relation`, in place of `disputedClaimId`.
  - `claim.target.claimId` replaces `parentClaimId` when `relation` is `extension`, and
    `disputedClaimId` when it's `dispute`. A first claim has `target.recordId` instead, and its
    `relation` is `extension` too, so check `target.claimId` to tell a reply from a first claim.
  - `claim.target.window` from 2.5.0 is now an entry in `target.details`, and `isExcerpt` tells
    words from a window.
  - An excerpt is an object, so read `.text` on `detail.excerpt`, `reference.excerpt` and
    `score.details[].excerpt`.
  - In `detailStatuses`, each entry in `disputes` now has `claimId`, `contributorId`,
    `reasoning`, `to` and `createdAt`. `disputes[].claimId` replaces `fromClaimId`,
    `disputes[].to?.text` replaces `proposedValue`, and `extensions` is claim ids.
    `competingValues` keeps its shape.
  - Detail ids now look like `cl-cs-shop#50-61`, so compare them with `detail.id` and don't
    build them by hand. `spans[].detailIds` uses the new ids.
  - The fixtures have the same counts of claims, details and disputes as 2.5.0. If you're coming
    from 2.4.0 you'll see far fewer details, because a detail now exists only once a claim points
    at it. None has a dispute of a whole claim yet. When one exists on a claim with no details, it shows only in
    `claimState.disputes`. A dispute of a detail now always names its replacement, so
    `disputes[].to` is only empty when the dispute covers more than that detail.
- *intelligence layer* — pull upstream. If you're coming from 2.4.0, read the 2.5.0 lines
  too, and skip what this entry undoes.
  - Stop reading `graph.edges`. From `@sagas/fixtures/scoring`, `repliesTo` gives the replies to
    a claim, `pointsAt` says whether a reply points at exactly these words, and `contests` says
    whether a dispute covers them, which includes whole-claim disputes and longer excerpts. Use
    `contests` for disputes.
  - `target.sourceType` and `target.sourceId` are gone, and a target has `claimId` or `recordId`.
    An edge's `reason` is `claim.reasoning`. `target.excerpt` and `target.window` are now entries
    in `target.details`, and `isExcerpt` tells words from a window.
  - Your scorer's results change. `detailScore.excerpt` is an object, your ids come from
    `detailId(claimId, excerpt)`, and a `behaviour` term's family is now `'behavior'`.
  - The builder still takes words, and finds the positions for you. `.extend("B", "A", "1950")`
    reads the same. `.dispute` now takes `{ at, to }`, like `.dispute("C", "A", { at: "1950", to:
    "1960" }, "why")`, or a list of them, or `undefined` for the whole claim. `to` has to be words
    in the reply's own text.
  - A claim's own evidence no longer names an excerpt, so the rule "lets evidence naming an excerpt raise that
    detail and leave the others alone" is now "lets a reply's evidence raise the detail it targets
    and leave the others alone", under "evidence and volume". "targets" has three new rules: a dispute of the whole claim, one dispute pointing at
    several details, and repeated words. Those count toward S3 and S4 being done.
- *content layer* — `capturedLocation.accuracyMeters` is now `accuracyMeters`, the one spelling
  change in your fields. Nothing else, because `apps/capture-api` doesn't store claims.

## v2.5.0 — 2026-11-02

**Affects:** content layer · experience layer · intelligence layer

**What:**
- **A detail is now an excerpt that something points at.** `claim.details` is gone,
  and nobody lists details in advance. The scoring graph's edges call the field
  `excerpt`. A claim's details are the excerpts other
  claims target, and any excerpt its own evidence names. A claim nothing points at
  has none. `detailId(claimId, excerpt)` names one, and the same words are the same
  detail. `claimDetail` is now just an id and an excerpt.
- **A claim has a `target`:** the excerpt or stretch it points at, in a record or in
  another claim (`claimTarget`). It replaces `sourceWindow`. Edges carry
  `targetExcerpt` in place of `targetDetailId`.
- **A claim has `references`:** typed links inside its own text, for a date, a place,
  a person or a record (`claimReference`). Nothing scores them yet.
- **`claim.evidence`** replaces `evidenceRecordIds`. Each entry has a `recordId`, and
  can name an `excerpt` of the claim's own text.
- **`detailScore`** now has `excerpt`, `contested`, `claimIds` and `evidenceRecordIds`,
  so a result can say what's behind a detail and whether anyone disputes it.
- **The scoring graph follows.** `detailsOf(graph, claimId)` in
  `@sagas/fixtures/scoring` works out a claim's details. The builder's `.claim` takes
  `text`, and `.dispute` and `.extend` take an excerpt. A match no longer names a
  detail on the other side, because it compares a detail with what another claim says.
- **Supporting records.** A transcript, a translation, or a record that describes
  another one is now a record with `parent` set (`recordParent`: role, record or
  claim, window, method). `supportingRecord` is a record with `parent` required.
  `transcript` and `translation` are gone as separate shapes, and
  `transcriptMethod` is now `renderingMethod`. `claimState.translations` holds
  supporting records, and `graphState.transcripts` is gone, because transcripts
  are in `graphState.records`.
- **A link's preview.** `link.preview` holds a title and a short summary the
  contributor types, and replaces `link.title`. Sagas fetches nothing from the
  page. The freight depot's link has one.
- **A record's `media` can arrive empty, null or missing.** A written record has no
  files, and it comes out of validation as an empty list, so nothing that reads a
  stored record changes.
- **Ids are UUIDs the database generates, for every table.** `012_uuid_ids.sql`
  changes `records.id` and shows the pattern. A media reference is its own row with
  its own UUID, linked to its record by a foreign key. `POST /records` in the
  scaffold no longer makes an id in code. `011_supporting_records.sql` adds `parent`.
- **Backlogs.** `apps/capture-api/BACKLOG.md` has the content layer's first five
  stories, three of them on transcripts and translations.
  `apps/graph-api/BACKLOG.md` sets out the scorer's work as stories, S1 to S8, and
  nearly every one is done when a group of rules passes. `apps/graph-api/src/walk.ts`
  is a worked example of reading the graph by its edges, and `graph:view` writes a
  page showing a graph and its scores. `packages/README.md` says
  what each shared package holds and where the example places are.
- **The scoring rules are rewritten for the new shape,** and almost every rule still
  compares one graph with another. New ones: "words never carry weight", "worked example: the
  cat", a detail exists only once something points at it, a result lists what's behind
  each detail, evidence naming an excerpt backs only those words, matching on different
  wording and in a reply deeper in another thread, and a thread leaning on the same
  evidence gets less than one that brings its own. `packages/fixtures/capture/rules.ts`
  has five new rules and a placeholder.
- **Open questions.** New: "Who can make a home's location exact?", "Can a web page be
  the record a conversation starts from?" and "Can a record be closed until a date?".
  "How do you tell whether a reply is about what it targets?" now asks how a reply
  selects an excerpt, how references get added, and whether overlapping excerpts are
  one detail. "A transcript and a translation are the same kind of thing" moved to
  `docs/CLOSED-QUESTIONS.md`, which also records the decision on details.

**Why:** Asking someone to break what they said into assertions is too hard an ask, so
a claim's details now come from what people actually point at, and a claim with no
details has nothing for the scorer to check across threads. Transcripts and translations were separate shapes doing one
job, and a recording describing a photograph needed the same link. A record with no
files is normal, and one kind of key, generated in one place, keeps child tables and
their foreign keys matching. This all lands at once so no layer builds on a shape
that's about to change.

**You need to:**
- *content layer* — pull upstream and run `pnpm --filter @sagas/capture-api migrate`.
  GET handlers have to accept a UUID and answer 404 for an id that isn't one, so change
  any that read the id as a number. `012_uuid_ids.sql` fails if a row's id isn't a UUID,
  which `db:reset` clears, or if a foreign key points at `records.id`, and its comment
  says what to do about those. Give new tables a UUID key. A link's preview needs a
  title and a summary, so a link with only an old title should have no preview for now. The new
  rules in `capture/rules.ts` have no date on them. Read your backlog.
- *experience layer* — pull upstream. `status.detail` now has only `id` and `excerpt`,
  so `kind` and `value` are gone, and a claim nothing points at has an empty
  `detailStatuses`. `competingValues` starts with the claim's own words.
  Edges carry `targetExcerpt` in place of `targetDetailId`, and `spans[].detailIds` hold
  the new ids, from `detailId(claimId, excerpt)`, only where something points at the
  excerpt.
  `claim.evidenceRecordIds` is now `claim.evidence`, a list with `recordId`, and
  `claim.sourceWindow` is now `claim.target.window`. In `claimState.translations`,
  `targetLanguage` is now `language`, and `claimId` moved to `parent.claimId`. Find
  transcripts in `records`, where `parent.role` is `transcript`, with `recordId`,
  `window` and `method` under `parent`. Translations are in `records` too, so filter on
  `parent` if you list what somebody handed over. A link's title is now
  `link.preview.title`. N7, N8 and N9 in your backlog no longer wait on this contract.
- *intelligence layer* — pull upstream and read `apps/graph-api/BACKLOG.md`. Your
  scorer returns one result per detail from `detailsOf`, and any test graphs of your
  own need the builder's new shape.

## v2.4.0 — 2026-10-25

**Affects:** content layer · experience layer · intelligence layer

**What:** The contract catches up with decisions made over the last month.
- **Records** carry the contributor's choices (`choices`: the right to share,
  whether the student teams may see it, public now, later or never, what
  happens to a photo's location, whether it mentions people) and the terms
  version they were made under (`termsVersion`). A profile stores the terms
  version it accepted (`termsAcceptedVersion`). The provisional terms are in
  `docs/TERMS.md`.
- **A web page is a record** (`link`: url, title, when it was seen). It is
  evidence like any other record, weighed by independent people relying on it,
  never by its domain.
- **Collections** (`collection`, `collectionId` on records): records one
  profile hands over together stay together.
- **Time windows** (`timeWindow`): a claim can cite part of a recording
  (`sourceWindow`), and a transcript says which part it covers (`window`).
- **A recording is published on submission.** `awaiting_transcript` is gone
  from `submissionState`.
- **Scores take the scorer's shape.** `claimState.score` is a `claimScore`
  (a score and the named parts it's made of, for the claim and each detail),
  and each
  `detailStatus` has a `weight`. The fixtures fill them with an invented
  stand-in, `packages/fixtures/src/stand-in-score.ts`, which replaces
  `weight.ts`. `scoreTerm`, `detailScore` and `claimScore` now live in the
  contract, and `packages/fixtures/scoring` uses them.
- **The old count-based scoring rules are gone** (`packages/fixtures/behaviour`
  and the `rules` script). The rules a scorer answers to are in
  `packages/fixtures/scoring/rules.ts`, which gains two running rules: until the
  window a claim cites is transcribed, the part of its score that comes from the
  claim itself (its details and its relations to other claims) isn't counted;
  and a translated claim never scores lower than the same claim in English.
- **A new fixture, `freight-depot`,** replaces `example-site`. It carries the
  translation, rendering, transcript-by-window, link and collection cases, and
  stands for no real place or community. The corner shop's dispute now carries
  the directory page it cites as evidence.
- **Open questions** each have a placeholder test, and `docs/DESIGN-QUESTIONS.md`
  starts with a numbered index of every question and whose it is. Eight
  questions are new, numbered 30 to 37 in the index.

**Why:** These shapes are about to be built against: record intake, the place
page and the scorer. Some placeholder code also still showed an older approach
than the decisions it stood in for. Building on shapes that were about to change
would cost more than changing them now.

**You need to:**
- *content layer* — store `choices` and `termsVersion` on every record and
  refuse a record without them; `packages/fixtures/capture/rules.ts` checks
  both ("refuses a record without the contributor's choices, with a 400",
  "refuses a record without the terms version, with a 400", and "keeps a
  record's choices exactly as they were given"). Accept a record that
  is a `link` with no files. Store and return `collectionId` when a record has
  one. The scaffold has `apps/capture-api/migrations/010_record_choices.sql`
  (run `pnpm --filter @sagas/capture-api migrate`) and an updated worked
  `POST /records` to compare against. A recording is `published` on submission,
  since `awaiting_transcript` is gone. Transcripts carry an optional `window`.
  Your contributing screen shows the terms in `docs/TERMS.md` once per profile,
  and again whenever the current version differs from the profile's
  `termsAcceptedVersion`. Friday 30 October stays as agreed (`POST` and `GET` on main); the new
  fields are the target for the week after, by Friday 6 November, so the
  choices and terms guidelines will fail until then.
- *experience layer* — order claims by `weight` as before; read
  `claimState.score` and each `detailStatus.weight` if you show which details a
  claim leans on (never as numbers to a reader). Records can be a `link` (no
  files), carry `choices`, and belong to a collection (`graphState.collections`).
  Claims may have a `sourceWindow`. `awaiting_transcript` no longer exists.
  Every fixture record is public; a record whose `choices.public` isn't `yes`
  isn't shown to readers. If your code or tests name `example-site` or one of
  its ids (such as `cl-boarding`), point them at `freight-depot` (for example
  `cl-fd-office`); the acceptance cases moved with it. Your open-question
  placeholders are in
  `packages/fixtures/acceptance/open-questions.test.ts`.
- *intelligence layer* — import the score shapes from `@sagas/contracts` if you
  were using them from `packages/fixtures/scoring`. `detailScore` and
  `claimScore` keep their names; `term` is `scoreTerm` in the contract
  (`packages/fixtures/scoring` still exports `term` too). The
  graph's records can be `link`, records can list `transcribedWindows`, and
  claims can have `sourceWindow` and `translated`. When you remove the `.skip` in
  `apps/graph-api/src/scorer.test.ts`, every rule runs, including two new ones;
  the target for Wednesday is still the eight thin-frame tests in the guide.
  `packages/fixtures/behaviour` is
  gone; if anything of yours imported it, switch to `packages/fixtures/scoring`.

---

## 2026-10-22 — new design questions: links, collections, relevance and disputes

**Affects:** intelligence layer · content layer · experience layer (nothing to do)

**What:** `docs/DESIGN-QUESTIONS.md` has two new questions, each with a
placeholder test. "How does a link become evidence?" says a link to a web page
is one kind of evidence, weighed by what's recorded about it and by
independent people relying on it, never by its domain. Its shape and whether
the page gets captured are open. The placeholder is in
`packages/fixtures/scoring/rules.ts`. "What does a collection carry?" says the
records one profile hands over together stay together, attributed to the
profile and never to a named person. What else a collection carries is open.
The placeholder is in `packages/fixtures/capture/rules.ts`. Neither is in the
contract yet. Two more questions have placeholders in the scoring rules: "How
do you tell whether a reply is about what it targets?", which explains why
matching text doesn't work for relevance, and "Do all disagreements matter
equally?". "Can someone take their record back?" now says what's decided:
taking a record back means changing its privacy setting, and what happens to
claims built on it stays open. None of these is in the contract yet.

**Why:** An archivist told us provenance is what matters most when records
are gathered from many places, and the intelligence layer's design asked how
web sources should count.

**You need to:**
- *intelligence layer* — don't rank sources by domain. The link placeholder
  says what to build toward once links have a shape.
- *content layer* — nothing yet. Collections will reach the contract in a
  later release.
- *experience layer* — nothing.

---

## 2026-10-19 — a first task in the intelligence layer's guide

**Affects:** intelligence layer · experience and content layers (nothing to do)

**What:** `docs/PHASE-2-INTELLIGENCE-LAYER.md` has a step 0 before the list of
subproblems. Each person builds the corner shop as a scoring graph with the
builder in `packages/fixtures/scoring`, deciding for each step what the record
is, who handed it over, and what each claim points at. The first milestone
now names the eight tests a thin frame has to pass.

**Why:** The scoring graph shows a record only as an id, a kind, a contributor
and a time, so working in it alone never shows what a record is or how claims
attach to one. The corner shop shows both.

**You need to:**
- *intelligence layer* — nothing required. Step 0 is optional, for anyone
  who wants a quick way into the model.
- *experience layer, content layer* — nothing.

---

## v2.3.0 — 2026-10-19

**Affects:** experience layer · intelligence layer · content layer (nothing to do)

**What:** Four corrections so the contract matches the decided model.
- A dispute is a claim. Each dispute has its own claim, in the same
  conversation as the claim it disputes. `disputeEdge.fromClaimId` points from
  that claim, and the claim carries `disputedClaimId`. The reasoning and the
  proposed value stay on the edge.
- Extensions target a detail. `extensionEdge.targetDetailId` names the detail
  an extension adds to, or is empty when it's about the whole claim. Each
  `detailStatus` now lists `extensions` beside `disputes`.
- `topics` is gone from claims.
- `affirmation` is gone. Agreement is a `sounds_right` passover, so
  `claimState.affirmations` is gone too (use `claimState.passover.sounds_right`)
  and `contributorStanding.affirmationsGiven` is now `soundsRightGiven`.

The fixtures are rebuilt: every dispute in them now has a claim, and the
corner shop's "Mr. Ferris was my uncle" extension targets the owner detail.
Two numbers move as a result. Weights shift slightly where a claim already had
"sounds right" passovers, since those now count as agreement. And a profile's
`lastContributionAt` now counts every passover it left, of any kind.
Dispute claims are counted in `disputesRaised`, never in `claimsAuthored`.

**Why:** All four were decided between 27 September and 16 October and never
reached the contract, so anyone designing a schema now would have built the
old shapes.

**You need to:**
- *experience layer* — for your schema: a dispute is a row in claims (with
  `disputedClaimId` set) plus a dispute edge pointing from it
  (`fromClaimId`), and the edge is the real record of what it targets;
  `targetDetailId` on extensions is a nullable column; there is no
  affirmations table, agreement is a `sounds_right` passover; the profile
  field is now `soundsRightGiven`; claims have no `topics`. In the app: dispute
  claims are now in `state.claims`, so leave out the ones with
  `disputedClaimId` from top-level lists (`apps/web/src/app/page.tsx` and
  `features/article/ArticleView.tsx` do this upstream) and show them under the
  detail they dispute; replace `affirmations` with `passover.sounds_right`;
  each `detailStatus` now has `extensions` as well as `disputes`.
- *intelligence layer* — nothing in `apps/graph-api` changes; the scoring
  graph in `packages/fixtures/scoring` already had these shapes.
- *content layer* — nothing.

---

## 2026-10-18 — a phase 2 guide and API guidelines for the content layer

**Affects:** content layer · experience and intelligence layers (nothing to do)

**What:** `docs/PHASE-2-CONTENT-LAYER.md` is new: running the layer,
migrations, adding an endpoint, the record as it stands after 2.2.0, uploads,
and what's expected this phase. `packages/fixtures/capture/rules.ts` holds
guidelines for the content layer's API, written as tests that run against the
API over HTTP: records in and out, a 404, and the 400s, plus placeholders for
uploads, storage and media with hints about the libraries this project
expects. `apps/capture-api/src/capture.test.ts` runs them when
`CAPTURE_API_URL` is set. The worked `POST /records` now validates with
`newSourceRecord`, makes the id on the server, and sends back a record in the
contract's shape rather than the raw database row. The start guide and the
app README no longer give claim writing to this layer.

**Why:** The content layer is moving from text records to photos and
recordings, and the guidance was spread across the README, the start guide
and several emails.

**You need to:**
- *content layer* — pull, read the guide, and run the guidelines against your
  API.
- *experience layer, intelligence layer* — nothing.

---

## v2.2.0 — 2026-10-18

**Affects:** content layer · experience layer and intelligence layer (nothing to do yet)

**What:** One record is one artifact. `media` stays a list, for the parts of
one artifact such as the pages of a scanned letter, and every file in it must
be the same kind. A photograph and a recording describing it are two records.
The comment on `sourceRecord` that called a record a bundle is rewritten.
`newSourceRecord` is new: a record as it arrives, without an `id`, so whoever
stores it can generate the id.

**Why:** The content layer's schema already modeled one record per artifact,
which turned out to be the model; the contract still described a bundle. And
the contract required the client to send an id while a database that
generates ids refuses one from outside, so every version of a record upload
hit one of the two.

**You need to:**
- *content layer* — validate incoming records with `newSourceRecord` rather
  than `sourceRecord`, and let your database generate the id. Records with
  files of different kinds now fail validation.
- *experience layer, intelligence layer* — nothing. No fixture changed.

---

## 2026-10-15 — scoring rules on the graph, and a server for the intelligence layer

**Affects:** intelligence layer · content and experience layers (nothing to do)

**What:** `packages/fixtures/scoring` is new. The scorer now reads the graph
for one place (records, claims with their details, the edges people drew
between claims, passovers, profiles) and returns a score for every claim and
every detail, with the terms each score is made of. `rules.ts` holds the rules
a scorer answers to, written mostly as comparisons between graphs rather than fixed
scores, with open questions as placeholders that carry their context. A focus
summary at the end of each run shows which areas of the rules are thin.
`apps/graph-api` gets a scorer stub, a rewritten test file, and a working `POST /score`
endpoint with an example graph. `docs/PHASE-2-INTELLIGENCE-LAYER.md` is new: the
guide for the build phase, with the model in one place. The count-based rules in
`packages/fixtures/behaviour` are being retired; several no longer match the
model.

**Why:** A list of counts can't say which detail a dispute landed on, whether
two claims came from the same record, or who brought what, and those are most
of what scoring is about. The old rules also called agreement "support" in
places. The graph shape uses two decisions not yet in the contract: a dispute
is a claim, and an extension targets a detail.

**You need to:**
- *intelligence layer* — pull, read `docs/PHASE-2-INTELLIGENCE-LAYER.md`, then
  start in `apps/graph-api/src/scorer.ts`. Delete the `.skip` in
  `src/scorer.test.ts` once `similarity` exists.
- *content layer, experience layer* — nothing.

---

## 2026-10-11 — how the experience layer works, and where it deploys

**Affects:** experience layer · all layers (one line in the Git guide)

**What:** `apps/web/STATEMENT-OF-WORK.md` gains the working rules under "How we
work": teammate review on every pull request, squash for features and a merge
commit for upstream syncs, what goes upstream, the team changelog, demos, a
Thursday update, where to pick up work, and building against the contract when
the docs disagree. `apps/web/CHANGELOG.md` is new and holds this layer's own
changelog. The web README's deploy section records the approved landing page
setup on Cloudflare Workers and the domain, and backlog story P2 is marked
done. `docs/GIT.md` says to merge an upstream sync pull request with a merge
commit.

**Why:** These rules only existed in email until now.

**You need to:**
- *experience layer* — read "How we work" and start the changelog.
- *content layer, intelligence layer* — if you sync from upstream through a pull
  request on GitHub, merge it with a merge commit.

---

## v2.1.0 — 2026-10-04

**Affects:** experience layer · intelligence layer

**What:** A site's page gets sections. `section` is new: an id, the site and a
heading. `composition` is new too: a section's passage, made of its text plus
spans. A span is a stretch of the text that leads to the claims behind it, and
can also name the details it is about. Every `graphState` now carries
`sections` and `compositions`. The corner shop has invented ones in its states
t1 to t3, with one composition for each section. Every other site has none yet.

**Why:** The experience layer cannot build a readable page without knowing what
a section and its passage look like. How they are produced is open design work
that will take time, so the shape goes into the contract now,
with invented values in the fixtures, the same way `weight.ts` stands in for
scoring. What a heading is derived from, and how finely a passage points into
the claims, are open: see "What groups claims together at a site?" in
`docs/DESIGN-QUESTIONS.md`. Producing sections and passages is the intelligence
layer's work. Showing and exploring them is the experience layer's. The shape is
decided. If something has to change for it to work, bring it to a check-in.

**You need to:**
- *experience layer* — nothing breaks. Render `sections` and `compositions`
  when you are ready. A site with no sections has no passage yet, and shows
  its records on their own.
- *intelligence layer* — nothing breaks. This is the shape your grouping and
  passage-writing work is expected to produce. Bring what does not fit to a
  check-in.
- *content layer* — nothing.
- *anyone who builds a graph state by hand* — add `sections: []` and
  `compositions: []`.

---

## 2026-10-02 — experience layer statement of work

**Affects:** experience layer

**What:** `apps/web/STATEMENT-OF-WORK.md` sets out the whole reading product as
this layer's work, in five workstreams, with what the team decides alone and
what needs the sponsor. `apps/web/BACKLOG.md` gains "Sprint one", which replaces
epic A as the first sprint, and a template for new stories.
`apps/web/DEFINITIONS.md` defines the parts of the layer. `apps/web/PAGE-MODEL.md`
and `apps/web/page-model.html` are a wireframe of the corner shop's site page.
The guide and the web README now point at these, and their deploy sections
match the statement of work.

**Why:** The first plan gave this layer a slice of the product, and the team is
ready for all of it.

**You need to:**
- *experience layer* — read the statement of work, then sprint one. Anything
  started under epic A carries over, as the table under sprint one shows.

---

## v2.0.0 — 2026-09-28

**Affects:** intelligence layer · experience layer · content layer

**What:** Four changes to the shared model, in one release so there is one
migration rather than four.

- "Element" is now "detail". `claimElement` is `claimDetail`, `claim.elements`
  is `claim.details`, `elementStatuses` is `detailStatuses`, and
  `targetElementId` is `targetDetailId`.
- `claim.recordId` is split in two. `sourceRecordId` (required) is the record
  the claim's conversation started from. `evidenceRecordIds` (a list, often
  empty) holds records attached to back the claim up. On `claimState`, `record`
  is now `sourceRecord`, with `evidenceRecords` beside it. In the fixtures, an
  extension's own record is now its evidence, and its source is the
  conversation's source.
- `reference` is removed: from `edgeType`, `referenceEdge`, the
  `reference_marked` event, `claimState.references`, the three fixture
  references, and the acceptance case about them.
- Lineage is removed: `lineageId`, `independentLineageCount`,
  `integrityScore.lineageDiversity` and
  `contributorStanding.claimsCorroboratedByOtherLines`. In their place,
  `claimState.independentRecordCount` counts the distinct records other
  contributors have brought to back a claim, and `claimsCorroborated` counts a
  contributor's claims that have at least one. Agreement never counts as a
  source. Competing readings of a detail are listed in the order they arrived,
  not by headcount.
- The flagship fixture is now `corner-shop`, an invented site that follows
  `docs/HOW-THE-LAYERS-FIT.md`. The Basque site (`example-site`) stays as one of
  six. Every acceptance case now names its `site`, `loadAllStates()` returns
  every state of every site, and `/dev` has a site picker.

**Why:** "Element" and "detail" were two words for one idea. A claim's record
was doing two jobs: being where a conversation starts, and being evidence for
one claim. `reference` was never a form a claim takes. And nothing could ever
fill in a contributor's family outside the fixture data, because the system
records what people do, not who they are, so the family count was always its
own fallback. `docs/CLOSED-QUESTIONS.md` has the reasoning for each.

**You need to:**
- *intelligence layer* — `ScoringInput.independentLineageCount` is now
  `independentRecordCount`. Rename it in your scorer. The stand-in counts
  records and cannot see two records that share one telling. Working that out
  is yours.
- *experience layer* — rename `elements` and `elementStatuses` in anything you
  render, read the source record from `sourceRecord`, and stop describing
  support in families. `ConfidenceIndicator` and `DetailDisputes` show the new
  wording.
- *content layer* — a claim you create needs `sourceRecordId`, and can carry
  `evidenceRecordIds`. An extension that brings a new record attaches it as
  evidence.
- *all layers* — if you read `ACCEPTANCE_CRITERIA`, load each case's state with
  `loadSiteState(c.site, c.stateId)` rather than `loadState(c.stateId)`.

---

## 2026-09-28 — experience layer guide, backlog and direction

**Affects:** experience layer, and all three for the new walkthrough

**What:**

- `docs/START-EXPERIENCE-LAYER.md` is rewritten. It opens with what changed
  since the first version.
- New: `apps/web/BACKLOG.md` (the experience layer's epics and first stories)
  and `apps/web/DIRECTION.md` (what is decided and open about the narrative
  page, the suggestion interface, and references).
- New: `docs/HOW-THE-LAYERS-FIT.md`, one photograph followed through all three
  layers.
- All three start guides now explain turning on the upstream watch in a fork,
  and why one repository holds three teams.

**Why:** the experience layer had concepts where it needed concrete work, and
the first guide was written before several of the decisions above.

## 2026-09-15 — independence has no source outside the fixtures

**Affects:** intelligence layer · experience layer

**What:** No code changed. Two documents now say something that was true all
along and was not written down.

- `docs/DESIGN-QUESTIONS.md` gains "`independentLineageCount` defaults to the
  answer it exists to prevent."
- `docs/START-INTELLIGENCE-LAYER.md` carries it as a third gap for the entity
  relationship diagram.

**Why:** `lineageId` is hand-authored and nothing derives it, which was already
known and is why six scoring rules were removed. What nobody had followed
through is what `reduce.ts` does when the field is absent. It falls back to
`solo:<contributorId>`, so a contributor with no lineage becomes their own
family line. An archive where nobody has one does not lose the count. It gets a
count in which everybody is independent of everybody, which is the failure
`model.ts` says the field exists to prevent. The default resolves in the
permissive direction, silently, and the experience layer renders the result as
"Backed by 3 other families."

This surfaced while writing the experience layer's start guide, from the
`supportSummary` helper that renders the number to a person.

**You need to:**

- *intelligence layer* — read the third gap in your start guide before the
  diagram. The model has two values where it needs three: same line, different
  line, and no way to say unknown. That is a missing state rather than a bug and
  it is a good thing for the diagram to propose.
- *experience layer* — nothing to change. Build against the mechanic. Know that
  a sentence asserting independence is currently unjustifiable about real
  people.
- *content layer* — nothing.

**Not fixed here:** the comment above the fallback in
`packages/fixtures/src/reduce.ts` calls it "the guard against three cousins
reading as three independent records." It is the guard's off switch. That
correction lands with the next contract pass.

---

## 2026-09-15 — repo change, no contract movement

**Affects:** experience layer

**What:**

- New guide, `docs/START-EXPERIENCE-LAYER.md`. What to read, what to ignore,
  what to install, and the first task. It completes the set of three.
- `SETUP.md` now points each team at its start guide rather than at an app
  README. The app READMEs were never the right first read and the guides were
  not linked from anywhere somebody would look.

**Why:** The experience layer was the only one without a start guide, because it
was the last team to be assigned. The scope document that went to the department
predates several decisions and contradicts the repository in seven places,
including a synthesis API that does not exist this semester, a trust score the
model deliberately does not have, and two cross-team dependencies that were
never real. A guide built from the current model is the correction.

**You need to:**

- *experience layer* — read `docs/START-EXPERIENCE-LAYER.md` before anything
  else. Where it disagrees with the scope document you were given, it wins.
- *intelligence layer* — nothing.
- *content layer* — nothing.

---

## 2026-09-14 — an image record needs a note

**Affects:** content layer

**What:** a second refine on `sourceRecord`. If any of a record's media is an
image, `note` must be present and non-empty.

**Why:** a recording and a video carry their own account of what they are, and a
written record is text by definition. A photograph does not and cannot.
Submitted with nothing attached it is an artifact rather than a contribution,
and nobody downstream can read a claim out of it. `note` is the field for what
somebody says about the thing they are handing over, so that is where the
requirement lands rather than on `text`, which is the record itself when the
record is writing.

**You need to:**
- *content layer* — the submission form must require a caption when somebody
  attaches a photograph. It is one validation rule and it is worth showing the
  person why rather than only refusing.
- *intelligence layer* — nothing.
- *experience layer* — nothing. No fixture record changed; the one image in the
  fixture already carried a note.


## 2026-09-14 — a profile says whether anyone can prove it is theirs

**Affects:** intelligence layer · experience layer · content layer (additive)

**What:**

- `contributor` gains a required field, `verification`, which is `guest` or
  `verified`. Every profile in the fixtures is `guest`, and `verified` is not
  built this semester.
- `ContributorRegistered` gains an optional `verification`. Omitting it means
  `guest`, so the authored event log did not change.
- Every derived state now carries the field on each contributor. Ninety-two
  additions, no other value moved.

**Why:** guest ids are a way in rather than an end state, and the model had no
word for the difference. Without one, there is no way on the day verification
arrives to say that a verified person is a particular guest, and every
contribution made this year would be stranded. Adding the field later would mean
deciding retrospectively what all of it counted for. Adding it now costs one
enum.

Read the comment on the field before using it. It is a distinctness check, not a
credential. It asks whether this is one person once, which is the same question
`independentLineageCount` asks about families. It must never come to mean that a
verified person's claims are worth more because of who they are.

**Not included, on purpose:** any way to link two profiles. Merging a guest and a
verified profile that turn out to be the same person retroactively invalidates
corroboration the archive has already counted. That is written up in
`docs/DESIGN-QUESTIONS.md` under "A profile has no way to say whether anyone can
prove it is theirs", and nobody should build linking until it has an answer.

**You need to:**
- *intelligence layer* — nothing required. The field is available if you want it
  and it is not in `ScoringInput`. Read "Why the author is missing from
  `ScoringInput`" in your start guide before you reach for it.
- *experience layer* — nothing. Do not render it. A badge saying verified next
  to somebody's account of their own family is the thing this project avoids.
- *content layer* — nothing. Guest ids work exactly as before.


## 2026-09-14 — one word for each thing

**Affects:** experience layer · intelligence layer · content layer

**What:**

- "Account" is not a term in this project any more. If you find it standing for
  either a contribution or a login, that is a leftover. A **record** is what
  somebody hands over. A **claim** is somebody's reading of a record. A
  **profile** is who a contributor is to the software, which this semester is a
  guest id kept in browser storage. A definition block covering those three,
  plus **site** and **rendering**, now opens the root README and both start
  guides.
- The event kind `account_submitted` is now `claim_submitted`, and the interface
  `AccountSubmitted` is now `ClaimSubmitted`. That event carries a `claimId` and
  the reducer writes it into `claims`, so the old name described the wrong thing
  and did not match its siblings `claim_extended` and `claim_disputed`. No field
  on the event changed.
- The acceptance case `account-outside-the-graph` is now
  `claim-outside-the-graph`.
- Two state labels changed in `packages/fixtures/states`, because labels are
  authored in the event log and the fold copies them through. "Single account,
  no corroboration" is now "Single claim, no corroboration", and "Family
  corroboration and an untranslated account" is now "Family corroboration and
  an untranslated claim". Nothing else in any state moved. No claim, record,
  score, edge, or weight changed.

**Why:** `docs/START-CONTENT-LAYER.md` used "account" for a contribution on one
line and for a login twenty lines later. It said "there are no user accounts and
you should not build any" a few paragraphs before asking "what accounts are
within two kilometers of this building". Anybody reading it carefully would come
away with two meanings for the same word, and no way to tell which was intended.
The word was also a leftover from an earlier framing of this project as an oral
history archive, and it sits badly on a photograph or a deed.

**You need to:**
- *experience layer* — nothing, unless you render a state's `label`. Two of
  them changed wording and no data moved.
- *intelligence layer* — nothing. The scoring rules and their inputs are
  unchanged.
- *content layer* — nothing in code. If you have drafted stories or a plan that
  uses the word "account", check which of those words each one meant.


## 2026-09-08 — scoring rules and the intelligence layer's guide

**Affects:** intelligence layer

**What:**

- New guide, `docs/START-INTELLIGENCE-LAYER.md`. What to read, what to ignore,
  what to install, and the first task.
- `apps/graph-api` now runs tests. There is a `src/scorer.test.ts` with an empty
  scorer and the rules running against it, so `pnpm test` produces failures you
  can work against rather than a configuration problem.
- The scoring rules went from sixteen to ten. Six that asserted on
  `independentLineageCount` were removed, because a family is not something this
  system can currently observe. `lineageId` is hand-authored, nothing derives it,
  and there are no profiles to attach it to. The question moved into the "what
  these rules do not cover" block, which is where open problems belong.
- The remaining ten are prefixed `required` or `open to argument`. Required
  means this project will not merge a scorer that fails one. Open to argument
  means it is a position the sponsor holds and wrote down so it is checkable, and
  disagreeing is a check-in conversation.

**Why:** The suite was over-specified. It constrained the shape of the input as
well as the behavior of the output, which meant a team designing independence
differently would have been fighting the tests rather than the problem. The
algorithm is the intelligence layer's deliverable and the rules should be a floor
rather than a design.

**You need to:**

- *intelligence layer* — read `docs/START-INTELLIGENCE-LAYER.md`. If you had
  already started against the sixteen rules, six of them are gone and the reason
  is in the file.
- *content layer* — nothing.
- *experience layer* — nothing.

---

## 2026-09-08 — repo change, no contract movement

**Affects:** every layer, but only if you have already run `pnpm db:up`

**What:** Each layer now has its own database, its own container and its own
`docker-compose.yml`, sitting next to the app that owns it.

| Layer | Where | Port | Database |
|---|---|---|---|
| Content | `apps/capture-api` | 5433 | `sagas_content` |
| Intelligence | `apps/graph-api` | 5434 | `sagas_intelligence` |
| Experience | `apps/ui-api` | 5435 | `sagas_read` |

The commands are unchanged, but they run from your app's directory rather than
the repository root. Object storage moved into the content layer's compose file,
so the other two layers never start it. The root `docker-compose.yml` is gone.

**Why:** The documentation already said each layer has its own database and the
scaffold only ever made one, so nothing enforced it. Sharing also meant object
storage sat behind a compose profile purely because one team needed it and two
did not, and both start guides spent a paragraph telling people which parts were
not theirs. One team's setup will grow over the semester and two will not, which
is the case where sharing costs the most.

**You need to:** If you have not started a database yet, nothing. If you have,
`cd` into your app, run `pnpm db:reset`, then `pnpm db:up`, and update
`DATABASE_URL` in your `.env` to the line for your layer.

---

## 2026-09-07 — repo change, no contract movement

**Affects:** content layer

**What:** `apps/capture-api` is set up so that nothing stands between you and
writing an endpoint.

- Express 5 and `pg` added, with `dev`, `start` and `migrate` scripts.
- `src/db.ts` holds a shared connection pool.
- `scripts/migrate.ts` applies numbered SQL files from `migrations/` in order,
  once each, inside a transaction, recording what it applied. Small enough to
  read.
- `src/index.ts` is a placeholder describing the shape of the first endpoint.
- The README covers the three decisions now made: Express 5, `pg` with SQL
  written out, and numbered migration files.

The endpoint itself and the first migration are not here. Those are yours.

**Why:** Choosing between server frameworks is a week of research that produces
a decision nobody on a first project is equipped to make, and configuration is
not the interesting part. The parts that are interesting stay yours.

**You need to:**

- *content layer* — `pnpm install`. Then read `src/index.ts`, which describes
  what to build.
- *intelligence layer* — nothing.
- *experience layer* — nothing.

---

## 2026-09-04 — repo change, no contract movement

**Affects:** content layer · everyone, lightly

**What:**

- New app, `apps/capture-web`, the contributing interface. It ships empty with a
  README, and the framework choice belongs to the content team.
- New guide, `docs/START-CONTENT-LAYER.md`, covering what to read, what to
  ignore, what to install, the first task, and how the months are shaped.
- `apps/capture-api/README.md` gains a "This semester" section: ordering, table
  ownership, no authentication, no hosting, how translation works.
- Editor config committed. `.vscode/extensions.json` recommends the extensions
  this repo expects; `.vscode/settings.json` turns on format-on-save and points
  TypeScript at the workspace version.
- `docs/DESIGN-QUESTIONS.md`. Part 3 is now "Open by design" and Part 4 is "Not
  for this project to answer". Four new entries on inherited trust, reference
  edges, the split between a person as record subject and as platform profile,
  and naming people who can't consent.
- Root README notes the license and how contributions are credited.

**Why:** The content team started, and the repo had a domain description without
an ordering. Everything here is about making the first week smaller.

**You need to:**

- *content layer* — read `docs/START-CONTENT-LAYER.md`. It replaces guessing.
- *intelligence layer* — nothing yet. Your equivalent guide is coming.
- *experience layer* — nothing yet.

---

## v1.0.0 — unreleased

**Affects:** all layers. This is the starting point.

**What:** Initial contract, covering all three layers.

Claim graph: sites, contributors, claims with typed addressable elements,
dispute / extension / reference edges, affirmations, passover signals,
translations.

Content capture: records, media references with processing state and
derivatives, transcripts, captured location with the method that produced it,
and flags. A record is a bundle rather than a file type, and every claim points
at the record it was read out of.

Intelligence input: every derived state carries what each contributor has
actually done, as counts and never as a score, and every claim carries the
record it was read out of.

Anduiza fixture: 64 authored contribution events, four derived states, nine
records. Twenty acceptance criteria covering granular disputes, corroboration
independence, untranslated claims, coexisting renderings, one record producing
several claims, media still processing, an embedded location that contradicts
the place, an open flag on a published record, and a contributor who has
authored nothing and is one of the most useful people in the record.

No period field on a claim. What somebody said about time is kept in their
words, on date elements, and `datedClaims` in the integrity score counts how
much of a record is anchored in time from those rather than from a bucket
chosen at entry.

**Why:** Written by the sponsor in August 2026, before any team existed and
before anyone from the Basque community had reviewed it. Expect it to be wrong
in at least one interesting way. `packages/fixtures/README.md` carries a list of
known gaps, and closing one is a welcome PR.

**You need to:** Nothing. This is the first one.
