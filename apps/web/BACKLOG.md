# Experience layer backlog

The work for this layer, grouped into epics. Each epic starts with a few stories
and gains more at each specification meeting, as the earlier ones land. If an
epic looks thin, that is why.

**How to read a story.** Each `###` heading is one story, written so it can be
pasted into a GitHub issue as it is: the heading is the title and everything
under it is the body. Whether your team tracks them as issues is up to you.

- **Goal** says what the story is for.
- **Done when** is what gets checked at the specification meeting.
- **Not in this story** is there so a story does not quietly grow.
- **Status** says whether it can start now, and if not, which stories it waits
  on.
- **Read first** names documents to read before starting, if any.

A story that turns out to be wrong, too big or unclear is normal. Say so in the
check-in note and it gets rewritten.

Status key: **Ready** (can start now), **Later** (written, waiting on the
stories named), **Draft** (direction only, gets detail at a specification
meeting).

When a story says "write down why", put it in the pull request description.

---

## Sprint one

The first sprint under `STATEMENT-OF-WORK.md`, two or three issues per
workstream. It replaces epic A as the first sprint. Epic A's stories are still
below, and the table "Where the earlier stories went" says where each one went.

### P1 · The pipeline on GitHub Actions (Ema)

**Workstream:** Platform. **Status:** Ready

**Goal.** The checks that already exist run in the fork, block a merge when they
fail, and are ready to deploy from.

**Done when:**

- `.github/workflows/ci.yml` (typecheck, lint, acceptance criteria, tests) runs
  on every pull request in the fork, and a failure blocks the merge.
- The team's own workflow files say in comments what each job is for.
- A deploy step is ready to switch on once P2 is approved. Switching it on is
  part of P3.

**Not in this story.** A preview for each pull request, and the full app's
hosting. Both come later, by proposal.

**Read first.** "Turn on the upstream watch" in `docs/START-EXPERIENCE-LAYER.md`,
which covers switching Actions on in a fork.

### P2 · Hosting and domain proposal (Ema)

**Workstream:** Platform. **Status:** Done. The landing page runs on Cloudflare
Workers, on the free plan, at `sagasproject.org`. See "Deploying it" in
`README.md`.

**Goal.** A recommendation, with costs, for where the landing page and later the
full app run, and what the domain is.

**Done when:** a short written proposal covering:

- At least three hosting options with free tiers, compared on what this project
  needs: a static page now, then a Next.js app, a small API and a Postgres
  database. Say what each costs per month and where its free tier ends.
- A shortlist of available domain names with their yearly price.
- A recommendation for each, and why.

**Not in this story.** Signing up for anything. The sponsor signs up once the
proposal is approved.

### P3 · The landing page (Ema, Canon)

**Workstream:** Platform, with the copy from Design (De2). **Status:** Ready to
build. P2 is approved. Deploying waits for the copy to be approved.

**Goal.** A small public page for Sagas, deployed by the team's own pipeline.

**Done when:**

- A small static app in the fork (for example `apps/landing`) builds, and
  merging to the main branch deploys it.
- The copy is the one the sponsor approved (De2), and nobody outside the team
  sees it before that.
- No organization is named, and anything invented is marked as invented.

**Not in this story.** A sign-up form or a changelog section. Both come later.

### Da1 · The read model against a local database

**Workstream:** Data. **Status:** Ready

**Goal.** `packages/read-model` answers from Postgres instead of JSON files,
and nothing that calls it has to change.

**Done when:**

- The local database (`pnpm db:up` in `apps/ui-api`) holds the corner shop, and
  `listSites()` and `getSiteState()` read from it.
- `/dev` looks the same as before.
- A note on the data model: what is stored, what is worked out per request, and
  a proposal on two open questions. Should the database store events (each
  thing a person did) or snapshots (what a site looks like at one moment)? And
  where does a claim's weight live, given that weight is on claims and details?

**Not in this story.** Hosting the database.

**Read first.** Story A5 below, and the comments in
`packages/read-model/src/index.ts`. If you started A5, that work carries over.
A5 now models sections from the shared contract and groups claims by source
record.

### Da2 · A seed script for any database

**Workstream:** Data. **Status:** Later. Needs Da1.

**Goal.** Loading the fixtures into a database is one command, so moving to a
hosted database later only means a new connection string.

**Done when:** one script loads every fixture site into whichever Postgres
database a connection string points at, and running it twice does not duplicate
anything.

### Da3 · What the page needs from the data

**Workstream:** Data. **Status:** Replaced by Da8 in sprint two.

**Goal.** A written list of what the map and the narrative page need that the
fixtures do not have yet.

**Done when:** the list exists, each item says which screen needs it, and
anything that should be shared is opened as a pull request upstream with the
reason.

### M1 · The map and the list(Sam)

**Workstream:** Map and discovery. **Status:** Ready

**Goal.** Old stories B1 and B3 together: a real map with the fixture sites as
pins, and a list view that has everything the map has.

**Done when:** see B1 and B3 below. Both have to work, with and without a
Mapbox token.

### M2 · Search by name and by map area (Sam)

**Workstream:** Map and discovery. **Status:** Later. Needs M1.

**Goal.** Somebody can find a site by typing part of its name, or by moving the
map.

**Done when:** a search field filters sites by name and other names, and the
list follows the area the map shows. It works from the keyboard.

**Never search by address** (changed 18 November). This story used to say
"and address", which was wrong. Matching on an address would tell anyone who
types a street address that a place sits there, and some of these places are
homes. For the same reason, don't show a site's address on the map, the list or
a place's page, and show the neighbourhood instead (M8). The `address` field is
still in the contract until a coming change deals with it.

### M3 · Site icons (Sam)

**Workstream:** Map and discovery, with Design. **Status:** Ready. Expanded 12 November.

**Goal.** A pin says at a glance what kind of place it is, and roughly how well documented,
without a number. This replaces the pin band in B1. The sponsor's picture: small illustrated map
assets with their own character, like a little church, a bank or a farm, and nothing generic. Draw
them yourselves. Icons collected from a package or a website each need their licence checked, and
that work stays with the sponsor. They follow the brand's colours and type once the sponsor has
them ready; until then, propose two or three styles to choose from.

**Done when:** a small set of icons, in that style, used on the map and the list.

**Stretch goal.** Small animations: the barnyard wiggles, the bank bounces. Phones don't hover, so
give them a moment too, like when a pin first appears. Respect the reader's setting for reduced
motion.

### N1 · The corner shop at t3 as a page (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** The site page from `PAGE-MODEL.md`, built in the app.

**Done when:**

- The site's sections render with their headings and passages, from
  `sections` and `compositions` in the contract.
- A site with no sections shows its records on their own, without looking
  broken.
- Both readings of the disputed date can be seen side by side.

**Read first.** `PAGE-MODEL.md`, then open `page-model.html`.

### N2 · A phrase opens the claims behind it (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** Selecting a phrase in a passage shows the claims it rests on.

**Done when:**

- Selecting a phrase shows the claims named by its span, ordered by weight,
  with extensions under the claim they add to.
- When the span names details, the detail's words are highlighted in the claim.
- It works from the keyboard, and the reader can get back to where they were.

### N3 · Step from t0 to t3 (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** Watch the page change as the site's history arrives.

**Done when:** a control moves between the four states and the page re-renders,
including t0 with no sections. It is a tool for building and checking, so it can
live on `/dev`.

### De1 · Wireframes for the landing page and the map (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** The other main screens, built on the page model.

**Done when:**

- Wireframes, sketched or in a design tool, for the landing page and the map
  with search, each with a short note on what a person sees when there is
  almost nothing at a place.
- A first set of design tokens (colors, spacing, type sizes) that the
  components use (from story A1).

**Read first.** `PAGE-MODEL.md`, and "Design direction" in
`STATEMENT-OF-WORK.md`.

### De2 · Landing page copy (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** The words on the landing page, ready for the sponsor to approve.

**Done when:** a draft goes to the sponsor in the questions issue. It names no
organization and marks anything invented.

### De3 · What is missing and what would be nice (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** A list of what the product lacks, from the side of somebody using it.

**Done when:** the list is brought to the specification meeting.

### Where the earlier stories went

| Old story                    | Where it went                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| A1 component library         | Built as the page and the map need parts. The tokens are in De1                                  |
| A2 front-end test setup      | Later, as component tests and an accessibility check in the pipeline (see the statement of work) |
| A3 Storybook investigation   | Later. See "The backlog behind sprint one" in `STATEMENT-OF-WORK.md`                             |
| A4 mockups                   | De1, now that the site page has a page model                                                     |
| A5 entity relationship model | Da1. Keep what has been done                                                                     |
| B1, B3                       | M1                                                                                               |
| C0                           | Da1 and Da2                                                                                      |

### Template for a new story

Copy this into a new issue, or under an epic below.

```
### <short id> · <what it does, in a few words>

**Workstream:** <one of the five>. **Status:** Ready / Later. Needs <ids> / Draft

**Goal.** <one or two sentences: what it is for>

**Done when:**
- <something checkable at the specification meeting>
- <...>

**Not in this story.** <what it could grow into, and should not>

**Read first.** <documents, if any>
```

## Sprint two

The landing page is live, so the next focus is the full app, starting with
the map. Some of these stories come from a conversation the sponsor had with
three archivists about the project. Nothing here is assigned. Pick owners as
you finish your current work, and say in your Friday update who took what.
There's more here than the team can finish in one sprint, on purpose, so
nobody runs out.

### P4 · Host the full app, free, and not on Vercel (Ema)

**Workstream:** Platform. **Status:** Ready

**Goal.** The full app, `apps/web`, needs a home that's free while it's being
built, low-cost and sustainable for an open source project after that, and
not on Vercel. It's a challenge of the same kind as the landing page.

The first thing to find out is whether Cloudflare can serve dynamic pages. It
worked well for the landing page, which was static, and the full app isn't.

**Done when** you've answered that question, and written a short comparison
of three or four options, Cloudflare included: what each costs at today's
traffic and at a hundred times that, what would make it stop being free, and
which you'd pick and why. Deploying is P7's job once the sponsor agrees to a
choice. The app uses Next.js, and moving away from it needs a one-page
decision record, as the statement of work says.

**Not in this story.** The landing page's own address. Any real record.
Calling another team's API.

### P5 · Keep the landing page in step with releases

**Workstream:** Platform. **Status:** Later. Needs P7. Ongoing after that.

**Goal.** Whenever a new version of the full app is published, the landing
page says what's new, with the copy approved the same way as before.

**Done when** the first published version after P7 shows on the landing page.

### P6 · An address for the full app (Ema)

**Workstream:** Platform. **Status:** Ready. Decided 22 November.

**Goal.** The sponsor chose the addresses. Your fork publishes the app to
`test.sagasproject.org`, the preview, with fixture data only. `app.sagasproject.org`, the public
site, deploys from upstream (P12). The landing page stays at `sagasproject.org`.

**Done when** the app answers on `test.sagasproject.org`. Your Cloudflare token can't change the
domain, so once the app runs from your fork on its `workers.dev` address, tag the sponsor in the
questions issue and he attaches the subdomain to your Worker.

### P7 · Publish the full app, and decide on staging (Ema)

**Workstream:** Platform. **Status:** Later. Needs the sponsor's agreement on
P4.

**Goal.** Publish `apps/web` from the pipeline to `test.sagasproject.org` (P6),
which search engines skip, using fixture data only. The staging question is
answered (sponsor, 22 November): your fork's deployment is the staging copy, and
the public site deploys from upstream (P12).

**Done when** merges publish the app to `test.sagasproject.org`, and the
README says how to roll back. Publishing can run from GitHub Actions on every merge, or one
person can manage releases for everyone. Either is fine.

**The Mapbox token** (added 19 November). The published map uses a Mapbox
token from one of you. Give it to the build as a GitHub Actions setting and
never commit it. Anything named `NEXT_PUBLIC_` ends up in the page anyone can
load, so use a public token with no secret scopes, and limit it to
`test.sagasproject.org` if Mapbox lets you. When the work moves upstream, the sponsor puts his
own token there, and you keep using yours.

### P8 · Keep the hosted database awake (Ema)

**Workstream:** Platform. **Status:** Ready once you have database access.

**Goal.** A free Supabase project pauses after a week with no activity, and between semesters or
in a quiet week, nobody would notice until the site stopped loading. Write a small scheduled job
that queries the hosted database every few days. Where it runs is your choice. If it's a
scheduled GitHub Actions workflow in a public repository, GitHub turns it off after 60 days with
no commits, so check that before choosing it. The connection details stay in a secret.

**Done when** the job has run on its schedule at least twice, and the README where it lives says
what it does and how to turn it off.

**Not in this story.** Anything else to do with keeping the database up, like backups or
monitoring.

### P9 · Bring the contributing screens into the site

**Workstream:** Platform. **Status:** Ready once the content layer's release pull request is open
(Wednesday 2 December). Added 18 November.

**Goal.** The live site is one app, so the content layer's screens for handing something over
(`apps/capture-web`, React with Vite and `react-router`) need to open inside `apps/web`. The
quick way leaves their folder where it is. `apps/capture-web` is already a workspace package,
`@sagas/capture-web`, so the site imports their app and shows it on one page. The content layer
keeps working in their folder as usual, and can still run it on its own with Vite.

**How to do it:**
- Add `@sagas/capture-web` to `apps/web`'s dependencies (`workspace:*`), and list it in
  `transpilePackages` in the Next.js config so Next.js compiles it.
- Add one catch-all page, `src/app/contribute/[[...path]]/page.tsx`, marked `'use client'`, that
  renders their `App` inside a `BrowserRouter` with `basename="/contribute"`. Their own routes
  then work underneath it, like `/contribute/sites/...`.
- Their `src/index.ts` exports nothing yet, and adding `App` to it is yours (sponsor, 22 November).
  Suggest the one-line export on their release pull request, so they see it and agree, rather than
  asking them to do it.
- Check two things as you go: their `globals.css`, which can clash with the site's styles, and any
  Vite settings their code reads (`import.meta.env.VITE_…`), which become Next.js settings
  (`process.env.NEXT_PUBLIC_…`).

**Done when:**
- The contributing screens open under `/contribute` in `apps/web`, work the way they do in
  `apps/capture-web`, and use the brand like the rest of the site.
- They call the content layer's API through `SAGAS_CAPTURE_API` (Da12), which points at the mock
  until the sponsor merges their release.
- The site builds and deploys with them, and `apps/capture-web` doesn't need hosting of its own.

**Not in this story.** Moving or rewriting their screens, or turning each of their routes into a
Next.js page of its own, which can come later. Hosting the content layer's API, which is P10's
question. Combining creating a place and reading it into one flow. For now there are two
screens: theirs for creating a place and handing over a record, and yours for reading. Their place
screens overlap your map and place page, so bringing the two together would be better, and it's
an open stretch goal for both teams (sponsor, 19 November).

### P10 · Find out whether the two Express APIs run on Workers Free

**Workstream:** Platform. **Status:** Ready. Added 18 November.

**Goal.** The content layer's `capture-api` and the intelligence layer's `graph-api` are both
Express 5 apps, written for an ordinary Node server. You'll host both on Cloudflare with
everything else, and whether Express runs on Workers Free as it is decides whether that's a
small deploy or a rewrite. Find out before either team is finished, so there's time to adjust.

**Done when** a short write-up on #34 answers:
- Does an Express 5 app run on Workers Free, and what does it need (a compatibility setting, an
  adapter, changes to the code)? Link the Cloudflare page that says so.
- Does the Postgres connection go through Hyperdrive, the same as the full app's?
- Does one small request fit inside the free plan's CPU limit?
- If Express doesn't run, what's the smallest change that gets each API hosted?

A tiny Express app with one route, deployed to a test Worker and removed afterwards, is the
clearest proof, using the same conditions as P4: the `workers.dev` address only and fixture data
only.

**Not in this story.** Hosting either API for real. Changing either team's code.

### P11 · A guide to the content layer's screens on the live site

**Workstream:** Platform. **Status:** Later. Needs P9 and P7. Added 22 November.

**Goal.** The content layer presents their work in the week of 7 December, and they may want to show
it on the live site. They haven't seen the site, so they need a short guide to finding their screens
on it.

**Done when:**
- A one-page guide says where the live site is, how to reach the contributing screens from the home
  page, and what each of their screens looks like inside the site, with a screenshot of each.
- It says which parts use the mocks and which use their real API, so nothing they show is a surprise.
- It goes to the content layer, in an issue upstream tagging them and the sponsor, with the site on
  Monday 7 December.

**Not in this story.** Changing their screens. A guide to the rest of the site.

### P12 · Deploy the landing page and the app from upstream

**Workstream:** Platform. **Status:** Later. Needs P7. Added 22 November.

**Goal.** Your fork belongs to your course and its deploy key ends with the semester, so the public
site has to deploy from `Civum/sagas` before you finish. Your fork keeps deploying
`test.sagasproject.org` until then.

**Done when:**
- The deploy workflows for the landing page and the app go upstream in the second release (Wednesday
  9 December), with the secrets they need listed by name, never by value.
- The sponsor adds those secrets and a production deploy key upstream, and the first deploy from
  `Civum/sagas` puts `sagasproject.org` and `app.sagasproject.org` up in the week of 14 December.
- When the first deploy from upstream runs, tag the sponsor on the pull request or #34, and he
  attaches `app.sagasproject.org` to the Worker in the dashboard.
- Your H1 handoff note says how to deploy from upstream and how to roll back.

**Not in this story.** Real records on the site. Changing either site's code.

### P13 · Upload links for files, on the test bucket (Ema)

**Workstream:** Platform. **Status:** Ready. Added 22 November.

**Goal.** Records with audio, photos or video need somewhere to keep the files. The design is in
`apps/capture-api/README.md` ("Storage"): the browser uploads straight to storage through a short-
lived upload link, and the server never handles the bytes. Building those links is now part of
your integration work (sponsor, 22 November). The storage is Cloudflare R2, which speaks the same
S3 API the code already uses, so the `S3_` settings in `.env.example` work with it.

**Done when:**
- The site can ask for an upload link, upload a file through it, and read the file back through a
  short-lived read link, against the bucket `sagas-media-test`, from localhost and from
  `test.sagasproject.org`.
- The keys come from settings (`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`,
  `S3_SECRET_ACCESS_KEY`, and `S3_REGION` set to `auto`), never committed. The sponsor sent Ema a key
  limited to the test bucket.
- Nothing stores a link. Store the file's key, and make a fresh link each time someone reads it.
- Once you've tried it, the README says whether R2 needs `S3_FORCE_PATH_STYLE` true or false.

**Not in this story.** Real records: the production bucket, `sagas-media`, is the sponsor's.
Processing files after upload. The content layer's own upload screens, beyond what P9 brings in.

### Da8 · A schema for what the site saves

**Workstream:** Data. **Status:** Ready. Replaces Da3.

**Goal.** The site has to save some of what people do, starting with passovers, and later
whatever the other layers produce that the live site keeps. Find what each layer produces that
the site has to save, and write a first migration in `apps/ui-api` with tables for it, starting with
passovers. The shared model is the one in `packages/contracts/src/model.ts`, so take shapes from
its Zod types and don't write your own copies of them. Tables only your layer needs go in a
Postgres schema of your own, beside the shared tables. If the contract is missing something you
need, send it to me as a proposal in the questions issue, because a change to the shared contract
goes to every team.

**Done when** the migration runs against the local database from `pnpm db:up`, it has a table for
passovers, and the list of what else needs saving, by layer, is in the fork.

### Da5 · The map's data and state

**Workstream:** Data. **Status:** Later. Needs Da1. Matches M1.

**Goal.** One read-model call returns what a pin and a list item need, and the
map's state (which site is selected, what area is in view) lives in one place
that the map and the list both use.

**Done when** M1 draws from it, and selecting a site in the list selects it on
the map, and the other way round.

### Da6 · The narrative page's data and state

**Workstream:** Data. **Status:** Later. Needs Da1. Matches N1 and N4.

**Goal.** One read-model call returns what a site's narrative page needs: its
records with who brought them, the claims and their details, and where people
disagree. The page's state (which phrase is open, which record is expanded)
lives in one place. The narrative page workstream builds the interactions;
this story holds the state they use.

**Done when** the corner shop's narrative page renders from it.

### Da7 · Moving between the map and a site

**Workstream:** Data. **Status:** Later. Needs Da5 and Da6. Matches M4.

**Goal.** Opening a site from the map and coming back keeps where the reader
was: the same area in view and the same site selected. A link to a site works
on its own too.

**Done when** it works with the back button, and a shared link opens the
right site.

### Da4 · The hosted database, when the app needs one

**Workstream:** Data, with Platform. **Status:** Later. Starts when the app
needs it.

**Goal.** Da1 puts the read model on a local database. When the published app
needs a hosted one, connect it to the project's hosted Postgres, which exists
but isn't connected to anything yet, and work out with whoever did P4 how the
app reaches it.

**Done when** the published preview reads from the hosted database, with
fixture data loaded by Da2's script. Ask the sponsor for access when it's
time.

**Not in this story.** Any real record.

### M4 · A pin opens its site (Sam)

**Workstream:** Map and discovery. **Status:** Done (#89).

**Goal.** M1, from sprint one, is the map story to start with. It works with
your own free Mapbox token, as `SETUP.md` describes, and without one. After
it, choosing a pin or a list item opens that site's narrative page, with a way
back to the same spot on the map.

**Done when** it works for every fixture site with a mouse, a keyboard and a
phone.

### M5 · The map on a phone

**Workstream:** Map and discovery. **Status:** Later. Needs M1.

**Goal.** The project expects many readers to arrive from a link on their
phone. The map and the list work with a thumb: pins large enough to tap, and
the list reachable without fighting the map.

**Done when** someone who hasn't seen the app can find a named site on a phone
without help.

### N5 · How a narrative page reads the graph (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** How claims are weighed is still open, so this workstream designs how
the page reads as well as building it, and N1 carries on against the stand-in
data in the fixtures. This story is the design half: a short document, in your
own words, on how a reader should experience the claim graph on a narrative
page. Questions to answer or argue: how claims show which matters more without
showing a score; how a chain of extensions reads; how a disagreement looks
next to the detail it's about; how a record shows who brought it; and how a
mention of a date, a place or a person inside a claim might work. Disagreeing
with `PAGE-MODEL.md` is welcome.

**Done when** the document is in the fork, the sponsor has read it, and
anything that would change the shared model is raised in the questions issue.
Where it touches an open question in `docs/DESIGN-QUESTIONS.md`, it links to
it and treats it as open.

**Not in this story.** Showing scores, counts or rankings to readers.

### N4 · Show where a record came from (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** The archivists said where a record came from is what matters most
to them. On a narrative page, each record shows the profile that handed it
over and the collection it came in, with a link to the rest of that
collection.

**Done when** it works on the corner shop with fixture data.

**Not in this story.** Anything about who a profile is.

### De4 · Say where people go to have their story kept (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** The archivists asked why anyone would use this instead of donating
to an archive directly. The landing page answers that before a visitor has to
ask: the project is built around places, it turns up people, records and
leads, and someone who wants their material kept permanently is pointed to an
archive and donates there. It also says that here a contributor can change
their privacy settings, including taking something out of public view. That
choice is decided but not in the contract yet, so the copy describes it as
planned.

**Done when** the passage is in the landing page copy document
(`LANDING-PAGE-COPY.md`), the sponsor has approved it in the questions issue,
and it's on the page.

**Not in this story.** Naming any archive or organisation. A donation form or
any way of sending material anywhere.

### De5 · Say how stories are looked after (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** One of the archivists' questions was how the project is moderated.
The page says what the project has decided: memories are shown as memories,
with their sources; when people disagree, every version stays visible with
its own sources; and contributors choose what's public. None of that is built
yet, so the copy describes how the project works. It doesn't present any of
it as a live feature. Moderation isn't designed, so the copy promises nothing about it.

**Done when** the passage is in the copy document, the sponsor has approved
it, and it's on the page.

**Not in this story.** Any claim about moderation, review or verification
that the project hasn't decided. Scores, rankings or counts.

### De6 · Say who runs the project (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** The archivists' first questions weren't about the idea. They were
about who is behind the project and what the sponsor's company is. The page
answers that without anyone having to ask: who runs it, that it's free, and
that nothing on it is sold.

**Done when** the passage is in the copy document, the sponsor has approved
it, and it's on the page. If the copy names the sponsor's company, the content
test's allow-list gains that name on purpose, in the same pull request.

**Not in this story.** Naming any university, course or person.

### De7 · The components the map and a narrative page need (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** Design the parts the next stories build from: a pin and a site in
the list, a narrative page's header, a memory shown with its source, two
versions of a detail shown side by side when people disagree, and a record
shown with who brought it. Use the design tokens from De1, or start them if
De1 hasn't yet.

**Done when** each component has a design the team can build from, with its
states (empty, loading, a long name, a disagreement), and the team has
reviewed them. Anything the data can't support yet goes to the sponsor in the
questions issue.

**Not in this story.** Scores, rankings or counts.

### De12 · Show the terms (Michael)

**Workstream:** Design. **Status:** Draft. The web-app page is implemented; the landing-page link is a follow-up pending a sponsor request and approval in [#11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11).

**Goal.** Anyone can read the terms before they hand anything over. The landing page and the
full app both lead to them.

**Done when:**
- A page shows `docs/TERMS.md`, read from that file so the two can't drift apart.
- The landing page and the full app both link to it.
- Every page of the full app has a footer that links to the terms, so anyone who types into the site
  or hands something over can find them (sponsor, 19 November). That includes the contributing
  screens once P9 brings them in.

**Not in this story.** Accepting the terms, which is on the capture screen. The wording,
which is the sponsor's.

### De8 · Readable for an older reader (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** The project expects many readers to be older and not technical.
Check the landing page and the components from De7 against that reader: type
size, contrast, how big things are to tap, and whether every label says what
it does.

**Done when** you've written down what you checked and changed, and one person
from outside the team who is over sixty has tried the landing page while you
watched.

**Not in this story.** A full accessibility audit. The landing page's
automated checks already cover the basics.

### De9 · From the landing page to the full app (Michael)

**Workstream:** Design. **Status:** Later. Needs P6 and P7.

**Goal.** Once the full app has a preview at its own address, the landing page
has a way to get there, worded so nobody mistakes the preview for a finished
app.

**Done when** the link and its copy are approved by the sponsor and on the
page.

### De10 · Does the full app have a home page? (Michael)

**Workstream:** Design. **Status:** Ready

**Goal.** Decide what someone sees first in the full app: a home page, or
straight into the map. Say why, with the reader described in the landing page
brief (in the questions issue) in mind.

**Done when** the decision and the reason are in a one-page decision record,
and the team has seen it.

---

## Sprint three, first batch

The map is the next big effort, and the narrative page is the focus after it,
so this batch starts with the map. Each map story comes with its data work and
its design, and they're built to run on data shaped like the real thing. The narrative stories take
the page on to the harder data the fixtures already carry, and narrative work
carries on alongside the map. The sponsor hasn't assigned anything. Pick owners as you
finish your current work.

Some of these use the freight depot, which came with contract 2.4.0. Your fork has it.

### M6 · Neighbourhood shapes on the map

**Workstream:** Map and discovery. **Status:** Ready. Needs M1. The boundary
data is in `packages/fixtures/geo/`.

**Goal.** Places sit inside neighbourhood shapes on the map. The sponsor has
decided that a home is shown at neighbourhood or subdivision level until the people it
affects choose otherwise, and public places are shown exactly. That part isn't
in the contract yet. This story draws the boundaries.

**Done when** the shapes draw on the map, the source and licence are credited
on the map itself, each fixture site falls inside the shape whose boundary
contains its coordinates, and it works on a phone and with or without a
Mapbox token, like M1.

**Not in this story.** Moving a place's pin into its neighbourhood, which is
M8. The boundary data is in `packages/fixtures/geo/`.

### M8 · Show each place inside its neighbourhood

**Workstream:** Map and discovery. **Status:** Ready. Added 18 November. Goes
with M6 and De11.

**Goal.** For now, the map never puts a pin on a place's real coordinates. It
shows each place inside the neighbourhood it's in, with the places in one
neighbourhood spaced evenly inside its shape. A reader learns the neighbourhood
and nothing more precise. This is a stopgap I've chosen so you aren't waiting on
anyone. Later the content layer may give each place a safe area to draw
instead, and we'll decide then whether the map draws from that.

**Done when:**
- Each pin sits inside its place's neighbourhood, at a spot worked out from the
  neighbourhood's shape and the places in it, never from the place's own
  coordinates. How you space them is your choice.
- A pin sits in the same spot every time the map loads. A random offset would
  give the real spot away to anyone who loads the map enough times.
- Zooming in shows nothing more precise.
- The list and a place's page name the neighbourhood, never an address.
- If a place falls outside every neighbourhood, tell me rather than guess.

**Not in this story.** Showing a public place, like a park or a library, at its
exact spot. The contract doesn't say which places are public yet. Drawing from
an area the content layer supplies.

### Da9 · Neighbourhood shapes in the read model

**Workstream:** Data. **Status:** Later. Needs Da5, and the boundary data.
Matches M6.

**Goal.** The read model returns the neighbourhood boundaries, and for each
site, which shape it sits in. The map draws from this rather than from a file
of its own.

**Done when** M6 draws from it, and every fixture site comes back with the
neighbourhood whose boundary contains its coordinates.

### De11 · How the map shows neighbourhoods, and a home inside one (Michael)

**Workstream:** Design. **Status:** Ready.

**Goal.** This is the design half of M6. Design how the shapes look on the
map, how a place sits inside its shape, how the map credits the source and
licence, and how a home shown at neighbourhood level looks different from a
public place shown at its exact spot, so a reader doesn't take a marker inside
the shape as the home's exact spot.

A home shown at neighbourhood level has to follow three rules, so build them
into the design:

- It shows in the same place every time. A random offset that moves on each
  view would give the real spot away to anyone who averaged enough views.
- The list matches the map: a home in the list names its neighbourhood,
  never a street address.
- Nothing on the map or in the list shows a home's address.

**Done when** the mockups are in the fork and the sponsor has seen them.

**Not in this story.** Deciding who can make a home's location exact. That's
still open.

### N6 · The freight depot as a page (Canon)

**Workstream:** Narrative page. **Status:** Ready.

**Goal.** The freight depot (`packages/fixtures/fixtures/freight-depot/events.ts`)
is the fixture with the most cases in it: a recording in French, translations
that disagree, a recording transcribed one part at a time, a link backing an
extension, an upload still processing, and an open report (somebody flagged a
record and nobody has looked at it yet). Render it with the page N1 built, and
find out what the page can't show yet.

**Done when** the freight depot renders at t0 to t3 without errors, and the
pull request lists what's missing, each item linked to a story below or
raised in the questions issue.

**Not in this story.** Deciding how a reported record or an unfinished upload
looks.

### N7 · A claim in another language, with its translations (Canon)

**Workstream:** Narrative page. **Status:** Later. Needs N6 and contract
2.6.0, which includes the change to how translations are stored.

**Goal.** The project expects many of its readers to have family history in
another language. A claim given in French shows its English translation, says
it's a translation, and the reader can open the original words. When two
translations disagree, the page shows both, and neither replaces the original.

**Done when:**

- At t1, the French claim shows that it's waiting for a translation.
- From t2, it shows its translation, labelled, and the reader can open the
  original.
- At t3, the claim shows both of its translations side by side, with the
  dispute on the first one and its reasoning.
- Nothing on the page ranks a claim lower, or marks it as less reliable,
  because it was translated.

**Not in this story.** Translating anything, or deciding which translation is
right.

### N8 · A recording transcribed one part at a time (Canon)

**Workstream:** Narrative page. **Status:** Later. Needs N6 and contract
2.6.0, which includes the change to how transcripts are stored.

**Goal.** Contributors transcribe a long recording a piece at a time. The page
shows which parts can be read, by their start and end times, and marks the
rest as not transcribed yet. A claim that cites a part with no transcript
still shows, and says it's waiting for one.

**Done when:**

- At t1, the claim citing the recording shows, and says it's waiting for a
  transcript.
- From t2, the recording shows its transcribed part, 0:18 to 1:10, and marks
  the rest as not transcribed yet.
- It works from the keyboard.

**Not in this story.** An audio player that follows along with the
transcript.

### N9 · A link record and its preview (Canon)

**Workstream:** Narrative page. **Status:** Later. Needs N6 and contract
2.6.0.

**Goal.** In contract 2.5.0 a link record carries a preview: a title and a
short summary, both typed by the contributor. Sagas fetches nothing from the
linked page. The page shows the preview and the link, says the contributor
wrote the summary, and opens the linked page in a new tab.

**Done when** the freight depot's link, at t2, shows its preview this way.

**Not in this story.** Fetching anything from the linked page, thumbnails, or
checking whether the link still works.

---

## Sprint three, third batch

Added 12 November, after the sponsor saw the app running for the first time. Tag me on any of
them in your issues.

### M7 · Keep the map on Boise

**Workstream:** Map and discovery. **Status:** Ready. Needs M1.

**Goal.** The map opens fitted to the places. Today it opens so far out that
every fixture site sits on one dot, and it can pan and zoom out past Idaho.

**Done when** the map opens fitted to the places, and someone can't pan or zoom out far beyond the
Boise area.

### D4 · A section's claims as a graph

**Workstream:** Design, with Data. **Status:** Ready. A stretch goal, after D2.

**Goal.** A reader can see the claims behind a section of a site's story as a small graph: what
points at what, and where people extend or dispute each other. Choosing a claim in the graph opens
the same explore screen as D2. Today nothing lets a reader see the graph at all; the narrative is
one way in, and this is the other. `pnpm --filter @sagas/graph-api graph:view` draws a developer's
version, if you want to see the shape.

**Done when** a section on a site's page can switch to its graph, every claim behind it shows with
its links, and choosing one opens D2's screen.

**Not in this story.** A graph of a whole site, or of everything.

### De13 · Colour and type from the brand (Michael)

**Workstream:** Design. **Status:** Ready. Sponsor assets are available in
`packages/brand/`; the design record is `apps/web/DE13-BRAND-DESIGN.md`.

**Goal.** The site and the map stop being grey. The landing page, the app and the map share the
brand's colours and type, through your design tokens, so a change happens in one place.

**Done when** the tokens carry the brand, the map and the pages use them, and the contrast still
meets your accessibility rule.

### R1 · Your first release

**Workstream:** Platform. **Status:** Ready. The pull request is open by the end of Wednesday 2 December.

**Goal.** The site's code goes upstream as it is, so it's in one place with the other two layers'
releases, and P12 can deploy `app.sagasproject.org` from upstream. `docs/WORKING-TOGETHER.md`
("Releases at the end of the semester") has the dates, and `docs/GIT.md` ("Sending a release") has
the steps, including the path for a `main` that only changes through a pull request.

**Done when:**
- a pull request from `release-1` on your fork to `Civum/sagas` carries `apps/web`, `apps/landing`,
  `apps/ui-api`, `apps/db-warmer`, `packages/read-model` and `packages/terms` as they are on your
  `main`, plus `pnpm-lock.yaml`;
- the app starts from the release branch, and its own tests pass.

**Not in this story.** The deploy workflows, which come with P12. The `tooling/eslint` changes,
which go upstream as their own small pull request. Fixes go in the second release, on Wednesday 9
December.

### H1 · A handoff note for your work

**Status:** Ready, for the end of the semester.

**Goal.** Whoever picks up your work next, in spring or later, starts from your note instead of
from scratch. Write it in your own words, in `apps/web/HANDOFF.md`.

**Done when** the note says:
- which stories in this backlog you finished, and where the work for each one is;
- which ones you started, and where each one stopped;
- which ones nobody started;
- how to run your app and its tests, and how the site is deployed and run;
- anything the next team should know that isn't written down anywhere else, like known problems,
  or a choice you made and why.

**Not in this story.** Finishing the stories that are left, or rewriting this backlog.

## Epic A — Foundations (the original first sprint)

Five pieces that can run in parallel, one per person. Together they let
everything after this be built by several people at once.

### A1 · Component library for the renderer

**Status:** Ready

**Goal.** The shared building blocks every view uses, so five people build the
same page from the same parts.

**Done when:**

- `src/components/ui` holds the generic pieces the first views need: at least
  text styles, a button, a card or panel, a tag or label, a tooltip, and a
  dialog.
- Colors, spacing and type sizes are defined once, as design tokens (named
  values like `--space-2` or `text-muted`), and components use the tokens rather
  than raw values.
- Every component meets the color contrast level of the Web Content
  Accessibility Guidelines (WCAG) 2.1, level AA, and every interactive one works
  from the keyboard.
- Nothing in `src/components/ui` imports from `@sagas/contracts`. If it needs to
  know what a claim is, it belongs in `src/features`.
- A short `src/components/ui/README.md` says what exists and how to add to it.

**Not in this story.** Sagas-specific components such as a claim or a dispute.
Those come in epic C and are built from these.

**Worth knowing.** `src/components/ui` already follows the shadcn/ui convention
for where primitives live, as its README explains. You are free to use shadcn/ui
or not. Decide as a team and write down why.

### A2 · Front-end test setup

**Status:** Ready

**Goal.** A test can render a component. Today only the pure functions beside
the components are tested.

**Done when:**

- The Vitest setup in `apps/web` is extended so a test can render a React
  component and query what it shows. Testing Library is the usual choice. Pick
  it or something else and say why.
- An automated accessibility check runs in at least one component test. Which
  library does it is your choice. Write down why.
- The existing `IntegrityBadge` and `ConfidenceIndicator` tests still pass, and
  there is one new rendering test for each as an example.
- `pnpm --filter @sagas/web test` runs everything, and the output shows the new
  tests actually ran. A test file outside Vitest's include list is skipped
  silently while the run still reports success, so check the count.

**Not in this story.** End-to-end browser tests. Those can come later.

**Worth knowing.** Test what a component does. "A thin record is never described
as failing" is worth a test. "This div has this class" breaks every time
somebody improves the design.

### A3 · Storybook investigation

**Status:** Ready. Time-boxed to a few days.

**Goal.** Find out whether Storybook is worth adopting here before anybody
depends on it. `/dev` already does part of its job.

**Done when:** a short write-up, in the pull request or a markdown file,
answering:

- What it takes to run Storybook in this repository: Next 15, Tailwind, a pnpm
  workspace. What had to be installed or configured.
- Whether a Mapbox map can render inside it, and what that needs.
- Whether the fixture states and their acceptance criteria can sit beside each
  component the way they do on `/dev`.
- A recommendation: adopt it, or keep `/dev`.

If adopting is cheap, a working setup with one story for `IntegrityBadge` is a
good end point. If it is not, the write-up alone is a complete result.

**Not in this story.** Stories for every component.

### A4 · Mockups for the first tasks

**Status:** Ready

**Goal.** Agree what the first screens look like before building them.

**Done when:** mockups, sketched or in a design tool, for:

- The map with a search bar, and what happens when you pick a result (see B2).
- A site page at `t0` (one contributor, nothing corroborated) and at `t3`
  (several source records with claims, a dispute, a translation).
- One source record and the claims made from it, including a detail that
  somebody disputes.
- A short note with each screen saying what a person sees when they are the
  only contributor at a place.

**Not in this story.** Final visual design. These are for arguing with.

**Read first.** `docs/HOW-THE-LAYERS-FIT.md` and the fixture README section
"What your interface has to handle".

### A5 · Entity relationship model from the reading side

**Status:** Ready

**Goal.** Decide what your database holds, shaped for drawing a map and a page.

**Done when:**

- A diagram of the entities a page needs (sites, sections, source and
  evidence records, claims, the details people point at, disputes, extensions, renderings,
  contributors) and how they relate.
- A note on what is stored ready to draw versus worked out per request. Example:
  whether a site's list of sections is stored or built on each read.
- A first migration in `apps/ui-api` that creates the tables, run against the
  local database started with `pnpm db:up`. There is no migration tool in
  `apps/ui-api` yet, so choosing one is part of this story. Write down why.

**Not in this story.** Loading the fixture data into it (C0), and matching the
other layers' schemas, which is not a goal.

**Worth knowing.** "Conversation" is a working idea that may be dropped, so do
not model it as its own table. Group claims by source record, and take sections
from the shared contract.

---

## Epic B — Finding a place

The map and the list. Concrete work that can start as soon as A1 has a few
components.

### B1 · Mapbox map with the fixture sites as pins(Sam)

**Status:** Ready

**Goal.** Replace the TODO in `src/features/map/MapView.tsx` with a real map.

**Done when:**

- With `NEXT_PUBLIC_MAPBOX_TOKEN` set, the map renders every site from
  `listSites()` as a pin, centered on the sites.
- With no token, `MapUnavailable` still renders the list. Both paths work.
- Pins show at a glance whether a place is thinly or well documented, using the
  band from `IntegrityBadge`. No number is shown.
- Clicking a pin opens that site's page.

**Worth knowing.** `mapbox-gl` is already a dependency. Coordinates are
`[longitude, latitude]`. Each person registers their own free token, and nobody
commits one.

### B2 · Search bar that finds an address and drops a pin (Sam)

**Status:** Later. Needs B1.

**Goal.** Somebody types an address or a place name and the map goes there.

**Done when:**

- A search field on the map suggests matches as you type.
- Choosing one moves the map there and drops a pin.
- The fixture sites in view stay visible as pins after the search, so a site
  near the result is one click away.
- It works from the keyboard and with a screen reader.
- The search only moves the map. It never looks a site up by its address or its
  stored location, so the sites you see afterwards are the pins the map already
  shows (sponsor, 19 November). A search that matched a site's real location
  would let anyone try homes one at a time until one turned out to be a site.

**Part of the story:** find out which Mapbox service does address search, what
its free allowance is, and whether results may be stored. Write down what you
found and where you found it.

**Not in this story.** Creating a new site from the dropped pin. Creating sites
is not part of this layer's work.

### B3 · The list view has everything the map has(Sam)

**Status:** Ready

**Goal.** Somebody who cannot use the map loses nothing.

**Done when:**

- A list view shows every site the map shows, and it is reachable whether or not
  a Mapbox token is set. `MapUnavailable` is where it starts.
- A search field filters the list by site name and other names (`aka`). This
  searches the fixture data, so it works with no Mapbox token. It never matches
  on an address, and the list doesn't show one. M2 says why (changed 18
  November).
- Each entry says in words how well documented the place is.

### B4 · Only load the sites in view

**Status:** Later. Needs A5 and C0.

**Goal.** The map asks only for the sites inside the visible area.

**Done when:** `listSites()` takes a bounding box, the database answers it with
a spatial index, and panning the map loads new sites. See `docs/GIS.md`.

---

## Epic C — The narrative page

How the claims at a site become a page. `apps/web/DIRECTION.md` has what is
decided and what is open. These first stories render what the fixture already
has.

### C0 · Load the fixture states into your database

**Status:** Later. Needs A5.

**Goal.** `packages/read-model` reads from Postgres instead of JSON files.

**Done when:** a seed script loads every fixture state, the read functions query
the database, and `/dev` looks the same as before.

### C1 · Render one source record and its claims

**Status:** Later. Needs a few A1 components and the A4 mockup of one source
record.

**Goal.** The source record and the claims made from it, readable in order.

**Done when:**

- A component takes a source record and its claims and renders them, using A1's
  components.
- Each claim shows who made it and when.
- It renders against all four states on `/dev` without looking broken at `t0`.

### C2 · Disputes on a detail

**Status:** Later. Needs C1.

**Goal.** When somebody disputes one detail of a claim, the disagreement shows
at that detail and the rest of the claim reads as undisputed.

**Done when:**

- `src/features/article/DetailDisputes.tsx` shows every reading of the disputed
  detail, each with its reasoning and who gave it.
- The claim's own reading stays in place in the sentence, and the competing
  readings sit visibly beside it. Nothing marks either as the answer, and there
  is no vote count.
- A dispute of the whole claim still shows, as an objection with its reasoning. It's in the
  claim's `disputes` and not in `detailStatuses`, because it points at no detail. Show it beside
  the claim it disputes, either as another version side by side or in the claims that open under
  the selected phrase.

See "Disagreement usually lands on one detail" in
`packages/fixtures/README.md`. The corner shop site at `t2` has a clean example.

### C3 · Where a claim comes from

**Status:** Later. Needs C1.

**Goal.** Every claim reaches the person who made it, its source record, and any
evidence records attached to it.

**Done when:** `src/features/article/SourcePanel.tsx` shows these, and a claim
whose author is not the person who handed over the record makes that clear.

### C4 · Translations and transcripts side by side

**Status:** Later. Needs C1.

**Goal.** A claim with no English rendering is readable in its original, and a
claim with several renderings shows all of them, credited.

**Done when:** `src/features/article/TranslationPanel.tsx` handles no rendering,
one, and several, as its own comment describes.

---

## Epic D — Suggestion

**Status:** Draft. Starts with a design exercise. Code comes after it.

How a reader is pointed at what to read next and what they could add. The
routing that decides this now sits with this layer, as backlog work, and your statement of
work doesn't change. It doesn't exist yet. It reads profiles and each person's passovers, which the scoring graph
in `packages/fixtures/scoring` carries, so it can run without the scorer. `graphState` only has
totals. This epic designs the interface first. The passover interaction joins this epic once
the design exercise is done. The intelligence layer's matching plugs in later as one more
input.

### D1 · Design exercise: the suggestion interface

**Status:** Draft. Gets detail at the first specification meeting.

**Goal.** A proposal for how the interface suggests content to a reader,
worked through the way a product design exercise is: who the user is, what they
are trying to do, what the system knows, and what the screen does about it.

**The brief.** Think of designing a site like Reddit, with the
constraints this project adds. There are no vote counts and no scores shown to
anyone. Agreement is not evidence. A claim nobody has responded to is not
doubted, it just has not reached anyone who knows. What does a reader see that
makes them want to read on, and makes somebody who knows something want to
add it?

**Done when:** mockups plus a page of reasoning, brought to a specification
meeting. Stories to build it come out of that meeting.

### Da10 · Save each reader's passovers

**Workstream:** Data. **Status:** Ready. Stretch. Needs contract 2.9.0.

**Goal.** A passover is a reader's quick answer to a claim in explore mode: "sounds right", "don't
know" or "don't care". Moving to the next claim answers one, going back undoes the last answer, and
leaving explore mode records nothing. The site saves them in its own database, and this story adds
the table and the two routes that write to it. Take the shape from `passover` in
`packages/contracts/src/model.ts` (2.9.0) and don't write your own copy of it.

**Done when:**
- A migration in `apps/ui-api` adds a `passovers` table, with one column per field of the
  contract's `passover`:

  | Column | Type | Notes |
  | --- | --- | --- |
  | `id` | `uuid` primary key | Made by the database |
  | `claim_id` | `text not null` | The claim the reader answered |
  | `contributor_id` | `text not null` | The reader's guest id |
  | `kind` | `text not null` | `sounds_right`, `dont_know` or `dont_care`, with a check constraint |
  | `session_id` | `text not null` | One visit to explore mode, from opening it to leaving it |
  | `step` | `integer not null` | Where the answer falls in that visit, counting from 1, checked above 0 |
  | `created_at` | `timestamptz not null` | Defaults to now |
  | `undone_at` | `timestamptz` | Empty while the answer stands |

  A unique constraint on `(session_id, step)` keeps two answers off one step. An answer given
  after an undo takes the next step rather than reusing the old one.
- `POST /passovers` takes `claimId`, `contributorId`, `kind`, `sessionId` and `step`, checks them
  against the contract's `passover`, saves the row and answers 201 with it in the contract's shape.
- `POST /passovers/:id/undo` sets `undone_at`. It answers 403 if the `contributorId` sent isn't
  the reader who left it, and 409 if it isn't the last answer in its session (the highest step) or
  is already undone. This semester, back undoes the last answer and nothing before it.
- Nothing counts an undone answer, and no page shows a count of passovers to readers.
- The read model returns one reader's standing passovers, which is what D3 reads.
- `contributorId` is the reader's guest id from the content layer's guest profile
  (`POST /users/guests`). Until that API is hosted, use an id the site makes on the first visit and
  keeps in the browser.
- Tests cover a save, an undo, an undo by someone else, an undo of an older answer, and a second
  undo in a row.

**Not in this story.** The explore screen itself (D2). Suggestion, which reads these rows later.

### Da11 · A site as of any time

**Workstream:** Data. **Status:** Ready. Needs contract 2.7.0.

**Goal.** The claim is the model's central object, and every claim, record and passover carries
its own time. So the read model stores the contributions, and answers "this site as of this
time" from them. The fixtures' t0 to t3 stay as moments to test against, and the database stops
holding one snapshot per moment.

**Done when:**
- The database holds each site's contributions, the fixture events, with their times, and no
  row per state.
- `getSiteState(slug, asOf)` returns the site as of any time, by folding the contributions up to
  it with `reduceToState(events, asOf)` from `@sagas/fixtures`. At each fixture moment's `asOf`
  time, its claims, records and passovers match the fixture state for that moment. The sections
  and the list of what changed since the previous moment still come from the fixture files.
- N3's control steps through times, starting with the four fixture moments.

**Not in this story.** Contributions from the other layers. They arrive with integration, in
the same shape.

### Da12 · Mount the shared mocks (Ema)

**Workstream:** Data. **Status:** Ready. Added 18 November, rewritten 22 November.

**Goal.** Your pages shouldn't wait on another layer. Upstream now has `packages/mock-apis`:
stand-ins for the content layer's API and the intelligence layer's API, on the routes upstream
names, built from the fixtures. Mount them in the site, so every call to another layer goes
through an address you can switch from the mock to the real API when that layer's release is
merged. `packages/mock-apis/README.md` has the few lines it takes.

**Done when:**
- `apps/web` mounts both mocks at `/api/mock/capture` and `/api/mock/graph`, as the README shows.
- The site reads each API's address from a setting, `SAGAS_CAPTURE_API` and `SAGAS_GRAPH_API`,
  pointing at the mocks by default.
- Switching to a real API, or back to the mock, is a change to that setting, made on purpose. It's
  never automatic, so nobody reading the site sees invented places as if they were real ones.
- If the site needs something neither mock has, mock it in your own code in the shape `model.ts`
  gives it, and open an issue upstream tagging me, so it can go into the shared mocks.

**Not in this story.** Changing `packages/mock-apis`, `packages/fixtures` or `packages/contracts`.
Those go upstream.

### D2 · Explore a place one claim at a time

**Workstream:** Design, with Data. **Status:** Ready. It's a stretch goal, and your statement of
work doesn't change. Revised 6 December with the sponsor's design for the screen, so tag me on
anything here you'd change.

**Goal.** In explore mode, a reader meets one claim at a time and decides what to do with it.
Opening a claim or a record on a site's page opens explore mode there.

**The screen.**
- The claim sits in a circle in the middle. The references in its text (a date, a place, a person,
  a record) stand out, each kind in its own colour with a label or icon too, so colour isn't the
  only cue.
- When the claim replies to another, the words it points at sit below it in lighter text, cut
  short with an ellipsis if they're long: Disputing "around 1950", or Extending "the owner,
  Mr. Ferris". A reply to a whole claim says Disputing the whole claim.
- The actions sit around the bottom of the circle, left to right: dispute, then extend. When the
  claim has a dispute, resolve sits between them.
- Each action is a compact symbol with no word beside it. A tooltip says what it does, on hover
  with a mouse and on a long press on a phone, and each symbol has an accessible name for screen
  readers. Suggested tooltips: "Dispute: say what you think is wrong, and why", "Extend: add
  something you know", "Resolve: say what settles the dispute". Which symbols to use is yours to
  design.
- Readers never see passover counts or scores.

**Moving on.**
- On a phone the reader swipes the claim aside, and on a wider screen a carousel arrow moves it.
  Tell the reader which one works where they are.
- When the claim is about halfway into the margin, the three answers appear beside it, top to
  bottom: "sounds right", "don't know", "don't care". The reader picks one and the next claim comes
  in. Let go before picking and the claim comes back.
- Going back (swiping the other way, or the left arrow) brings the last claim back and undoes its
  answer. This semester that's one step: back undoes the last answer and nothing before it.
- Leaving explore mode, or closing the page, records nothing.
- When there are no claims left, tell the reader they've cleared this batch, the way a dating app
  says there's nobody new.

**When there's nothing to explore.** A record or a place with no claims says so, and shows an add
card: slightly transparent, a plus in the middle, a grey border on hover.

**Where the actions go.** Dispute, extend, resolve and the add card open the writing page, with
what they act on in the address: `/write?site=<slug>&claim=<claimId>&as=dispute`, `extend` or
`resolve`, or `/write?site=<slug>&record=<recordId>` from the add card. Who builds that page isn't
settled. Until it exists, the links can lead to an empty page.

**Saving.** Each answer is a passover in the contract's `passover` shape (2.9.0): its claim, the
reader, the kind, the session (one visit to explore mode, counting steps from 1) and the step.
Going back sets `undoneAt`. Da10 saves them, and until it does, keep them for the visit.

For now the next claim can come in a simple order, like the order the claims were made. Choosing
it well is D3.

**Done when:**
- Opening a claim or a record on a site's page opens explore mode there, from the fixture data,
  and the reader can move through the site's claims.
- Each claim shows as described above: its references marked, what it replies to, and the actions
  as symbols with tooltips.
- Only a picked answer becomes a passover, back undoes the last one, and leaving records nothing.
- The end of the batch and the empty states show as described, and every action and the add card
  open the writing page at the right address.

**Not in this story.** Choosing the next claim from someone's passovers (D3). The writing page
itself. Saving passovers for good (Da10).

### D3 · Suggest what to read next, from what someone has already done

**Workstream:** Data. **Status:** Later. Needs Da10, and comes after D2. It's backlog work, and your statement of
work doesn't change. D1 designs what the reader sees, and this decides what goes in it, so the
two can run side by side.

**Goal.** Given one person and one site, a function returns the claims to show them next,
in order, each with a reason.

**Done when:**
- A function takes a site's claims, a profile and that profile's passovers from Da10, and
  returns an ordered list of claims, each with
  a reason.
- It follows rules you write. Which rules are yours to choose. Some examples are not
  showing a claim again after `dont_care`, offering the next claim in that thread after
  `sounds_right`, and favoring contested details or details with few replies, because that's
  where help is needed.
- Tests read as scenarios: given these passovers, the next suggestion is this claim, for
  this reason.

**Not in this story.** Tuning the rules from real passover data, which doesn't exist yet. The intelligence
layer's matching, which plugs in later as one more input.

---

## Epic E — References

**Status:** Draft.

How claims, records and renderings cite each other on the page, and how
somebody links to one claim. See `apps/web/DIRECTION.md`. Stories get written
once C1 and C3 exist.

### E1 · Mark the references in a claim's text

**Workstream:** Design. **Status:** Ready. Added 19 November.

**Goal.** A claim can mark words in its text as a reference: a date, a place, a person or a
record (`claimReference` in `model.ts`). Wherever the site shows a claim's text, a reader should
see which words are references.

**The picture so far** (sponsor, 19 November):
- Underline each reference in its kind's colour, and put a small magnifying glass at its upper
  right. Colour isn't the only cue, so the kind also shows as a label or icon, the way D2
  describes.
- For now the magnifying glass only marks the words as a reference. Choosing it does nothing yet.
- References look different from details, the passages other claims point at, which the place
  page already highlights.

**Done when:**
- Every page that shows a claim's text marks every reference this way: the place page now, and
  explore mode once D2 exists. A reference always gets a magnifying glass, whatever its status.
- It works from the keyboard, and a screen reader reads out each reference's kind.

**Worth knowing.** The fixtures already have date, person and place references, all confirmed.
The contract also allows a `suggested` status. For now, show a suggested reference exactly like a
confirmed one (sponsor, 19 November).

**Not in this story.** A page for a reference that shows how it's used across Sagas, which may
come later. Adding or confirming references while writing a claim. Changing `packages/fixtures`
or `packages/contracts`.
