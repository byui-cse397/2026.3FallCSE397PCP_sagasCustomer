# Elicitation Data

## Sagas — Experience Layer

| Document control | Value                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                         |
| Sponsor          | Stanton Dobson, Civum                                                                                      |
| Version          | 0.4 — draft for team review                                                                                |
| Prepared         | 2026-12-02; updated 2026-12-11                                                                             |
| Product baseline | Fork `main` at `655e66c` (11 December 2026; course version 5.0, the code of release 2), contract 2.9.0     |
| Standard         | ISO/IEC/IEEE 29148:2018, stakeholder needs and requirements definition (adapted; see §1.2)                 |
| Related          | [SRS](./Sagas-Experience-SRS-draft.md) · [SDD](./SDD.md) · [STP](./STP.md) · [Document index](./README.md) |

## Contents

1. [Introduction](#1-introduction)
2. [Stakeholders](#2-stakeholders)
3. [Elicitation techniques](#3-elicitation-techniques)
4. [Elicitation log](#4-elicitation-log)
5. [Stakeholder requirements](#5-stakeholder-requirements)
6. [Open questions](#6-open-questions)
7. [Records not in the repository](#7-records-not-in-the-repository)
8. [Adding an entry](#8-adding-an-entry)
9. [Change record](#9-change-record)

## 1. Introduction

### 1.1 Purpose

This document records where the experience layer's requirements came from: who
said what, when, through which channel, and which stories and SRS requirements
it produced. A team that picks up Sagas later can trace any requirement back to
the conversation that created it.

### 1.2 Standards approach

ISO/IEC/IEEE 29148:2018 treats elicitation as part of defining stakeholder needs
and requirements: identify stakeholders, elicit their needs, record them, and
keep them traceable to the system requirements. This document is the record of
that activity for one layer. It is adapted: there is no separate Stakeholder
Requirements Specification, and §5 plays that role in summary.

### 1.3 Evidence rule

Only written records are summarized here: the sponsor's documents, issues,
pull requests and comments in the fork. Each entry links to its record.
Summaries are paraphrases; the linked record is authoritative. Things said only
in meetings or by email are listed in §7 until someone adds a written record.

## 2. Stakeholders

| Stakeholder                                  | Interest                                                                                                                                              | Channel                                                     |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Sponsor (Stanton Dobson, Civum)              | Owns the product, the hosted services (Cloudflare, Supabase, the domain), the shared contract and the backlog. Approves public copy and any spending. | Specification meetings; issue #11; backlog pull requests    |
| Course instructor (Bro Clements)             | Documentation that follows the standards, and a project others can pick up.                                                                           | Class; course repository                                    |
| Experience team                              | Builds the reading site and its platform. Roles in §2.1.                                                                                              | Pull requests; Teams                                        |
| Content layer team (another university)      | Contributing screens and the content API, which the site hosts and calls.                                                                             | Release pull requests upstream; meetings week of 16 Nov     |
| Intelligence layer team (another university) | The claim graph and the scorer the site reads.                                                                                                        | Release pull requests upstream; meetings week of 16 Nov     |
| Readers                                      | People who remember a place, community leaders and archivists; many are older and few are technical.                                                  | Through the sponsor's brief (15 Oct) and the De8 review     |
| Archivists                                   | Research use of the archive. Three spoke with the sponsor before sprint two.                                                                          | Through the sponsor (sprint two introduction in BACKLOG.md) |
| Next team                                    | Picks the work up in a later semester.                                                                                                                | H1 hand-off notes; these documents                          |

### 2.1 The experience team

| Person          | Workstream                                       |
| --------------- | ------------------------------------------------ |
| Michael Lingard | Product owner; Design                            |
| Ema Guillen     | Platform (pipeline, hosting, domain, deployment) |
| Canon Heise     | Narrative page                                   |
| Sam Bradshaw    | Map and discovery                                |
| Zane            | Data                                             |

## 3. Elicitation techniques

| Technique                     | How it was used here                                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document analysis             | The sponsor's statement of work, backlog, start guide, page model, fixtures and acceptance cases. SRS v0.1 was extracted from them.                                              |
| Written questions and answers | Issue [#11, "Questions for the sponsor"][i11]. The sponsor prefers writing, so meeting outcomes are also posted there for him to confirm.                                        |
| Specification meetings        | Every other Friday at 4 pm Mountain. Work merged since the last meeting is demonstrated, and new stories are discussed.                                                          |
| Backlog pull requests         | The sponsor adds and rewrites stories through pull requests to `apps/web/BACKLOG.md`. Each one is a dated, reviewable requirements change.                                       |
| Prototype review              | The sponsor reviews running work. After seeing the app run for the first time (week of 9 November) he wrote the third sprint-three batch ([#59][pr59]).                          |
| Technical spikes              | The P4 test Worker measured what the hosting can do; the results set constraints the sponsor then decided on ([#34][i34]).                                                       |
| Usability observation         | De8 asks for one reader over sixty to try the landing page while the team watches. Drafted; the session has not happened ([DE8 record](../apps/web/DE8-OLDER-READER-REVIEW.md)). |
| Review requests in issues     | Design and service choices sent to the sponsor for a decision: [#67][i67] (address search, icons), [#75][i75] (brand).                                                           |

## 4. Elicitation log

Newest last. "Produced" names the stories and SRS requirements the entry led
to. SRS IDs are in [the SRS](./Sagas-Experience-SRS-draft.md).

| Date (2026)  | Event                                           | What was elicited                                                                                                                                                                                                                                                                                                                                       | Produced                                                                                                                         | Record                                             |
| ------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 14 Sep–4 Oct | Sponsor's scaffold and documents                | Layers and ownership, statement of work, sprint one, page model, fixtures with acceptance cases, product limits (no scores, no "settled", agreement is not corroboration).                                                                                                                                                                              | SRS v0.1; sprint one (P1–P3, Da1–Da3, M1–M3, N1–N3, De1–De3)                                                                     | Upstream baseline `e8e6789`; [#3][pr3]             |
| 9 Oct        | Specification meeting                           | P2 hosting and domain proposal approved: Cloudflare Workers Free for the landing page, owned by the sponsor.                                                                                                                                                                                                                                            | P2 done; P3                                                                                                                      | [#8][pr8]; P2 in BACKLOG.md                        |
| 14 Oct       | Answers on #11                                  | The sponsor's Cloudflare is on Workers Free and he is its only dashboard user; `sagasproject.org` at the root with `www` redirecting; Worker `sagas-landing`; token limited to Workers; squash feature PRs, merge commits for upstream syncs; publishing off until copy approval.                                                                       | P3-c ([#19][pr19]); EXP-DEL-03; EXP-CON-05                                                                                       | [#11, 14 Oct][c14oct]                              |
| 15 Oct       | Landing page brief on #11                       | Purpose and audience of the page; say why Sagas exists before how it works; say where it stands; contact `info@civum.io`; avoid product language, "settled", "account", scores and counts, and names of communities or organisations.                                                                                                                   | De2 revision ([#18][pr18]); landing content tests                                                                                | [#11, 15 Oct][c15oct]                              |
| 17–19 Oct    | Copy review and approval                        | Copy approved with one label change ("Illustrative example, invented"); link-preview sentence accepted; an invented corner shop example asked for the next demo.                                                                                                                                                                                        | [#24][pr24], [#25][pr25]; landing page live 19 Oct                                                                               | [#11, 19 Oct][c19oct]                              |
| 23–24 Oct    | Specification meeting; sprint two backlog       | Focus moves to the full app, starting with the map. Some stories come from the sponsor's conversation with three archivists. Owners pick stories and report them in the Friday update.                                                                                                                                                                  | P4–P8, Da4–Da8, M4–M5, N4–N5, De4–De10 ([#28][pr28])                                                                             | [#28][pr28]                                        |
| 30 Oct       | Sprint three, first batch                       | Neighbourhood shapes on the map and the freight depot pages.                                                                                                                                                                                                                                                                                            | M6, Da9, De11, N6–N9 ([#38][pr38])                                                                                               | [#38][pr38]                                        |
| 31 Oct–2 Nov | P4 questions on #11                             | Hosted Postgres is Supabase in us-west-2 with PostGIS, reached through a pooler; database access to follow; traffic figures across the sponsor's Cloudflare setup, not `sagas-landing` alone; a temporary test Worker approved with fixture data and no route. De4–De6 approved with two wording changes.                                               | [#42][pr42]; Da4; De4–De6 recorded in [#47][pr47]                                                                                | [#11, 31 Oct][c31oct]; [#11, 2 Nov][c2nov]         |
| 5–6 Nov      | Sprint three, second batch                      | The read model answers a site as of a time and reads each person's passovers; a terms page.                                                                                                                                                                                                                                                             | Da10, Da11, D2 (first version), De12 ([#51][pr51])                                                                               | [#51][pr51]                                        |
| 6 Nov        | Specification meeting                           | Move to Next.js 16 is fine; Workers Paid ($5) acceptable if Workers hold the whole app; one Supabase project and one shared model, with layer-only tables in a schema of their own; plan on standard pricing.                                                                                                                                           | Decision [0003](../apps/web/docs/decisions/0003-move-to-nextjs-16.md); EXP-DAT-06                                                | [#11, 7 Nov][c7nov] (confirmed [7 Nov][c7novb])    |
| 8–9 Nov      | Hosting decision on #11                         | Cloudflare is the platform for every layer, starting on Workers Free; the database is up (organisation "Sagas", project `sagas-project`); Network Restrictions off, SSL enforced, Free plan, PostGIS in `extensions`; publish once the test Worker passes and Next.js 16 merges.                                                                        | P4 decided; P7; P8 ([#54][pr54]); Da8 rewritten ([#54][pr54]); D2 as the explore screen ([#55][pr55])                            | [#11, 9 Nov][c9nov]; [9 Nov][c9novb]               |
| 10 Nov       | Question from the sponsor                       | Once the site is hosted, the scorer needs each place as a graph; whether the experience layer or the intelligence layer builds it is undecided.                                                                                                                                                                                                         | Open question Q3                                                                                                                 | [#11, 10 Nov][c10nov]                              |
| 12–13 Nov    | Sponsor sees the app running; third batch       | Pins and list entries must open a page (M4, next); keep the map on Boise; explore mode rewritten; graph view as a stretch goal; illustrated icons; brand colour and type; hand-off notes.                                                                                                                                                               | M4, M7, D2, D4, M3 expanded, De13, H1 ([#59][pr59])                                                                              | [#59][pr59]                                        |
| 17–20 Nov    | Test Worker setup on #11                        | Ema given access to the sponsor's Cloudflare; the database paused and the sponsor asked the team to prioritize the keep-alive job; Supabase's CA certificate uploaded by the sponsor.                                                                                                                                                                   | P8 prioritized; Hyperdrive configuration                                                                                         | [#11, 18 Nov][c18nov]; [20 Nov][c20nov]            |
| 19–20 Nov    | Search and privacy review on #67; backlog recap | Search matches a place's name and other names, never its address, and the list shows no address; address search on the map only moves the map; Mapbox free tier with each person's own token; never store search results; each place shown inside its neighbourhood.                                                                                    | M2, B2, B3 changed; M8, Da12, P9, P10, E1, De12 footer ([#68][pr68]); EXP-MAP-03, EXP-MAP-05, EXP-MAP-12, EXP-CON-07, EXP-DAT-07 | [#67, 20 Nov][c67]; [#68][pr68]                    |
| 21–22 Nov    | Small approvals on #11 and #75                  | Landing footer link "Contributor terms" approved; small calls can go ahead without asking; brand assets, palette, type and "Sponsored by Civum, Inc." approved.                                                                                                                                                                                         | De12 footer; De13                                                                                                                | [#11, 22 Nov][c22nov]; [#75][c75]                  |
| 22–23 Nov    | Finishing-the-semester stories                  | Addresses decided: the fork publishes to `test.sagasproject.org`, the public app deploys from upstream to `app.sagasproject.org`; release schedule 2–14 Dec; mocks for the other layers until their releases merge.                                                                                                                                     | P6, P7, P9, P11, P12, P13, Da12 rewritten ([#76][pr76]); R1 ([#82][pr82])                                                        | [#76][pr76]; `docs/WORKING-TOGETHER.md`            |
| 25–27 Nov    | P4 results on #11                               | Stay on Workers Free; size for a handful of visitors; measure a single site's page; look at OpenNext's cache before the R2 cache.                                                                                                                                                                                                                       | P7 sizing; EXP-QUA-05                                                                                                            | [#11, 25 Nov][c25nov]; [27 Nov][c27nov]            |
| 3 Dec        | Releases open upstream; request on #11          | All three first releases are open upstream; P9 can start from the content layer's; the team should read the other two releases and ask on each pull request.                                                                                                                                                                                            | P9 built on Civum/sagas#11's screens ([#104][pr104])                                                                             | [#11, 3 Dec][c3dec]                                |
| 4 Dec        | Public names on #11                             | Sam asked whether the two Hays places keep their street addresses as names. The sponsor: show the descriptor and never the house number, "Hays Shoe Repair" and "Hays Bakery", renamed in the fixtures too; tell equal names apart with (1), (2), (3).                                                                                                  | [#101][pr101]; fixtures renamed upstream (synced in #109); STK-08; EXP-CON-12                                                    | [#11, 4 Dec][c4dec]                                |
| 6 Dec        | Contract 2.9.0                                  | A passover is about a whole claim, with a visit, a step and an undo; readers never see a passover count; a site has an optional type; the content mock gives a neighbourhood and its bounds, never coordinates; the fixtures have media files. The sponsor merged the first releases.                                                                   | Sync #99; `AGENTS.md` ([#100][pr100]); Da10 and D2 rewritten ([#97][pr97]); EXP-CON-01, EXP-DAT-05, EXP-DAT-08; SRS G17          | Root `CHANGELOG.md`, 2.9.0; issue #98              |
| 6 Dec        | Media request on #11                            | Copy the fixtures' media into the site's static files and point the capture mock at it, so photos and recordings show on Workers.                                                                                                                                                                                                                       | Part of P9 ([#104][pr104])                                                                                                       | [#11, 6 Dec][c6dec]                                |
| 7 Dec        | P6 on #11                                       | The sponsor attached `test.sagasproject.org` to the preview's Worker, since Ema's role cannot add a Custom Domain. The preview's Mapbox token has no URL restrictions (Mapbox wanted a payment method); the public site will use the sponsor's own token.                                                                                               | P6 and P7 done (#92, #35)                                                                                                        | [#11, 7 Dec][c7dec]; [7 Dec][c7decb]               |
| 8 Dec        | Release 2 questions on #11                      | The two export lines in `apps/capture-web/src/index.ts` go in release 2, named in its description; the content layer's release (Civum/sagas#13) merges first. P11 can be a guide to browsing places and translating. The sponsor then fixed the mock's guest routes and placed the content layer's pins inside neighbourhoods.                          | Release 2 plan; P11 narrowed; sync [#109][pr109]                                                                                 | [#11, 8 Dec][c8dec]; [8 Dec][c8decb]               |
| 9 Dec        | N6 questions on #11                             | Should a reading page show that a record was reported, or that an upload is still processing? Answered on 11 Dec (below).                                                                                                                                                                                                                               | Q8, answered 11 Dec                                                                                                              | [#11, 9 Dec][c9dec]                                |
| 10 Dec       | P12 on #106                                     | The deploy secrets are already in `Civum/sagas` (added 22 Nov); the sponsor sets the six variables following the README.                                                                                                                                                                                                                                | P12's first deploy ([SIP §8.3](./SIP.md#83-the-public-site-p12))                                                                 | [#106][c106]                                       |
| 11 Dec       | Release 2 cleared on #106                       | The content layer's release has merged, so sync and open release 2. Both deploy switches in `Civum/sagas` go on together after Ema tags the sponsor, and `APP_DOMAIN_ATTACHED` only after the address is attached.                                                                                                                                      | Syncs #111 and #113; release 2 ([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)); P12's first deploy                    | [#106, 11 Dec][c106clear]; [correction][c106order] |
| 11 Dec       | N6 answers on #11                               | A reported record stays off the public place page until someone reviews the report; it is not deleted. An upload still processing stays on the page, shown as being prepared, not as an error. Neither needs to be in release 2. The sponsor recorded the first in `docs/DESIGN-QUESTIONS.md` (`54ecd34`) and asked for one more sync before release 2. | Q8 answered; EXP-REF-07 changed; sync #113                                                                                       | [#11, 11 Dec][c11n6]; [11 Dec][c11last]            |
| 11 Dec       | `/contribute` on #11                            | The content layer could not find their screens on the site. Link to `/contribute` on the preview only, and keep it off `app.sagasproject.org` until the sponsor has reread the contributor terms. He approved a setting of its own, `SAGAS_CONTRIBUTE`, for release 2; a header link can wait until contributing opens to the public.                   | [#114](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/114); EXP-UI-07 changed                             | [#11, 11 Dec][c11link]; [11 Dec][c11ok]            |
| Ongoing      | Upstream contract watch                         | Each new contract version (2.1.0 to 2.9.0) opens an issue; the team syncs on purpose.                                                                                                                                                                                                                                                                   | Upstream sync pull requests                                                                                                      | Issues #2, #21, #32, #46, #52, #65, #77, #84, #98  |

## 5. Stakeholder requirements

What the stakeholders need, in their terms, traced to the SRS. "STK" IDs are
stable; add new ones at the end.

| ID     | Need                                                                                                                                                                                                                            | Source                                     | SRS                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------- |
| STK-01 | Someone who was sent a link understands quickly why Sagas exists and how it works, including older, non-technical readers.                                                                                                      | [#11, 15 Oct][c15oct]; De8                 | EXP-DEL-03; EXP-QUA-01; EXP-QUA-02 |
| STK-02 | Nothing implies the site is ready to use, ranks stories, or declares one reading settled.                                                                                                                                       | [#11, 15 Oct][c15oct]; SOW                 | EXP-CON-01; EXP-NAR-04             |
| STK-03 | No community or organisation is named in public before it agrees.                                                                                                                                                               | [#11, 15 Oct][c15oct]; SOW                 | EXP-CON-04                         |
| STK-04 | The sponsor owns every shared project service and does every sign-up and purchase for them. The one exception: each developer uses a free Mapbox token of their own, and the preview uses one of them ([#67][c67]; `SETUP.md`). | [#11, 14 Oct][c14oct]; SOW                 | EXP-CON-05                         |
| STK-05 | Only the team's pipeline publishes, and only after CI passes.                                                                                                                                                                   | [#11, 14 Oct][c14oct]                      | EXP-DEL-01; EXP-DEL-03             |
| STK-06 | Hosting is free while the site is built, low-cost after, not on Vercel, and sized for a handful of visitors.                                                                                                                    | P4; [#11, 25 Nov][c25nov]                  | EXP-DEL-10; EXP-QUA-05             |
| STK-07 | One hosted database and one shared model for all layers; tables only one layer needs live in that layer's own schema.                                                                                                           | [#11, 7 Nov][c7novb]                       | EXP-DAT-06                         |
| STK-08 | A place's address is never searchable or shown, because some places are homes.                                                                                                                                                  | [#67][c67]; [#68][pr68]                    | EXP-MAP-03; EXP-MAP-12; EXP-CON-07 |
| STK-09 | Map search stays on Mapbox's free tier with each person's own token, and stores no results.                                                                                                                                     | [#67][c67]                                 | EXP-MAP-05; EXP-DAT-07             |
| STK-10 | The free hosted database never pauses, because only the sponsor can resume it.                                                                                                                                                  | [#11, 18 Nov][c18nov]                      | EXP-DEL-12                         |
| STK-11 | Anyone who types into the site or hands something over can find the contributor terms from any page.                                                                                                                            | De12; [#11, 22 Nov][c22nov]                | EXP-UI-01                          |
| STK-12 | The site uses the brand's colour and type, changed in one place.                                                                                                                                                                | [#59][pr59]; [#75][c75]                    | EXP-UI-02; EXP-QUA-03              |
| STK-13 | The site keeps running and deploying after the team's semester ends.                                                                                                                                                            | P12; [#76][pr76]                           | EXP-DEL-14; EXP-DEL-16             |
| STK-14 | Whoever comes next can pick the work up without starting over.                                                                                                                                                                  | H1; course instructor                      | EXP-DEL-16                         |
| STK-15 | The site works before the other layers deliver, and never quietly shows stand-in data in place of real data.                                                                                                                    | Da12; `docs/WORKING-TOGETHER.md`           | EXP-CON-08                         |
| STK-16 | A reader can move through a place one claim at a time and answer each with a passover (stretch goal).                                                                                                                           | D2 ([#55][pr55], [#59][pr59], [#97][pr97]) | EXP-SUG-04                         |
| STK-17 | A place is known by a name locals recognise, never by its house number, and nothing more precise than its neighbourhood reaches the public.                                                                                     | [#11, 4 Dec][c4dec]; contract 2.9.0        | EXP-MAP-12; EXP-CON-07; EXP-CON-12 |

## 6. Open questions

| ID  | Question                                                                                                                                                                                                  | Raised                 | Owner                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ----------------------------- |
| Q3  | Who builds the scoring graph from real data: the experience layer or the intelligence layer?                                                                                                              | [#11, 10 Nov][c10nov]  | Sponsor, with the other teams |
| Q4  | Da1's data-model note (what is stored versus computed, events versus snapshots, where a claim's weight lives) is still to be written.                                                                     | [#26][i26]             | Zane, or H1                   |
| Q5  | Decision [0002](../apps/web/docs/decisions/0002-full-app-home.md) (the app opens on the map) still says team review is pending.                                                                           | 3 Nov                  | Michael, Sam                  |
| Q7  | The De8 usability session with a reader over sixty has not happened.                                                                                                                                      | De8                    | Michael                       |
| Q9  | Does the rule that nothing more precise than the neighbourhood reaches the browser (EXP-CON-12) cover a record's own location and contributors' words that name a street (SRS G17)? Not yet asked on #11. | Document review, 2 Dec | Product owner, to the sponsor |

**Answered since v0.2:**

| ID  | Question                                                                                                                              | Answer                                                                                                                                 | Record                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Q1  | Which of Sam's three icon styles becomes the final map icons (M3)?                                                                    | The sponsor left the pick to Sam; #90 uses the Engraved style (4 Dec)                                                                  | [#67, 21 Nov][c67b]; #90   |
| Q2  | Is the R2 cache with on-demand revalidation worth it, after OpenNext's cache interception is tried?                                   | Not while the site shows fixture data: a place's page now uses about 2 ms of CPU                                                       | [#11, 10 Dec][c10dec]; #34 |
| Q6  | Decision 0004 still said a sponsor decision was pending, though he answered on #67.                                                   | The record now says the sponsor approved it (#90, 4 Dec)                                                                               | [#67][c67]; #90            |
| Q8  | Should the public reading page show that a record has an open report, or that an upload is still processing (EXP-REF-06, EXP-REF-07)? | A reported record stays off the public page until reviewed; a processing upload shows as being prepared; neither in release 2 (11 Dec) | [#11, 11 Dec][c11n6]       |

## 7. Records not in the repository

These were part of elicitation but have no written record in the fork. Until
one is added, nothing here is used as evidence for a requirement.

| Missing record                                                                                       | Who holds it     | What to add                                                |
| ---------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------- |
| Notes from the specification meetings of 9 Oct, 23 Oct, 20 Nov and 4 Dec, and from the one on 11 Dec | Whoever attended | Decisions and new requests, one comment per meeting on #11 |
| Sponsor emails, including those of 5, 6 and 23 Nov                                                   | Recipients       | The decisions in them, posted on #11 or summarized here    |
| The product owner's Friday updates to the sponsor                                                    | Michael          | Dates and who took which story                             |
| The sponsor's conversation with three archivists                                                     | Sponsor          | Only its outcome is in the sprint two introduction         |
| Meetings with the other two layers' teams (week of 16 Nov)                                           | Attendees        | Agreements on hand-offs and interfaces                     |

## 8. Adding an entry

1. Add a row to §4 with the date, the event, a one-sentence summary of what
   was asked or decided, the stories or SRS IDs it produced, and a link to the
   record.
2. If it creates a new need, add an STK row to §5 and the matching requirement
   to the SRS in the same pull request.
3. If it raises a question nobody has answered, add it to §6; move it out when
   it is answered, with the link.

## 9. Change record

| Version | Date       | Change                                                                                                                                                                                  | Approval              |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 0.1     | 2026-12-02 | First elicitation record, from the fork's written records                                                                                                                               | Pending               |
| 0.2     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); the sponsor's Cloudflare and traffic wording kept to his record; Mapbox exception in STK-04 | Pending               |
| 0.3     | 2026-12-11 | Log for 3 to 10 December (releases, public names, contract 2.9.0, media, P6, release 2, N6 questions, P12); STK-17; Q1, Q2 and Q6 answered; Q8 and Q9 added; baseline `05e6603`         | Michael, #88 (11 Dec) |
| 0.4     | 2026-12-11 | Log for 11 December (release 2 cleared, N6 answers, `/contribute`); Q8 answered; baseline `655e66c`                                                                                     | Pending               |

[i11]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11
[i26]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/26
[i34]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34
[i67]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67
[i75]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/75
[pr3]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/3
[pr8]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/8
[pr18]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/18
[pr19]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/19
[pr24]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/24
[pr25]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/25
[pr28]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/28
[pr38]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/38
[pr42]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/42
[pr47]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/47
[pr51]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/51
[pr54]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/54
[pr55]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/55
[pr59]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/59
[pr68]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/68
[pr76]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/76
[pr82]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/82
[c14oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6160570434
[c15oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6181225729
[c19oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6278318879
[c31oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6536741516
[c2nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6572631996
[c7nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6699564780
[c7novb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6699764717
[c9nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6733027441
[c9novb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6733892555
[c10nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6756907908
[c18nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6978625556
[c20nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7029428562
[c22nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7084336497
[c25nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7176635076
[c27nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7209426427
[c67]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67#issuecomment-7029428873
[c67b]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67#issuecomment-7054059589
[c75]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/75#issuecomment-7084336222
[pr97]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/97
[pr100]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/100
[pr101]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/101
[pr104]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/104
[pr109]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/109
[c3dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7379001517
[c4dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7428726025
[c6dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7473483910
[c7dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7501290428
[c7decb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7505106781
[c8dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7534554527
[c8decb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7535011719
[c9dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7569134353
[c10dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7611624617
[c106]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7607087879
[c106clear]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7639746107
[c106order]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7640151635
[c11n6]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7640415116
[c11link]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641224032
[c11ok]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641998716
[c11last]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641570257
