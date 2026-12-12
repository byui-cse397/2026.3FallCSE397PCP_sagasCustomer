---
title: User Manual — Sagas, the reading site
version: 0.6.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# User Manual

## Document Control

- Document identifier: UM-5.0
- Project: Sagas experience layer, for Civum
- Version: 0.6; formerly the User Guide (USR 0.5)
- Student-project version: 5.0, the final course version. It describes the landing page as live at `sagasproject.org`, and the reading site as on the preview at `test.sagasproject.org`, fork `main` `655e66c`
- Playbook baseline: User Manual Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Status: In review. USR 0.4 was approved by Michael Lingard in #88 (11 Dec)
- Owner and author: Ema Guillen
- Reviewers and approvers: Michael Lingard (product owner)
- Source evidence: the site itself, the approved landing page copy (`apps/web/LANDING-PAGE-COPY.md`) and the sponsor's product rules
- Validation: the steps match the System Test Plan's cases for the same features (TC-MAP, TC-NAR, TC-UI)
- Standard: ISO/IEC/IEEE 26514:2022, information for users, adapted inside the template
- Last updated: 2026-12-11
- Related: [SRS](./Sagas-Experience-SRS-draft.md) · [Installation Guide](./INSTALLATION-GUIDE.md) · [Index](./README.md)

> **For the team:** this guide is written for readers, in their words. Keep it
> to what a visitor can do today. When a feature reaches the preview, add its
> section and a screenshot from `test.sagasproject.org`, and move it out of
> "Coming later". The preview is up since 7 December; screenshots are still to
> be added.

## Contents

1. [Purpose and Audience](#1-purpose-and-audience)
2. [Getting Started](#2-getting-started)
3. [User Workflows](#3-user-workflows)
4. [Errors and Support](#4-errors-and-support)
5. [Revision History](#5-revision-history)

## 1. Purpose and Audience

Buildings outlast the people who remember them. Sagas keeps what people know
about a place with that place, so someone who comes looking later can still
find it. Every place has more than one story. Sagas keeps them all side by
side, each one leading back to the records and sources behind it, and it never
declares one of them the winner.

This guide is for anyone reading Sagas: people who remember a place, community
leaders, archivists, and anyone they pass the link to. You do not need to be
technical.

## 2. Getting Started

### 2.1 Before you start

- **Where it is.** The landing page is at <https://sagasproject.org>. The
  reading site is open as a preview at <https://test.sagasproject.org>. Search
  engines are asked to skip it, so share the address directly. The public site
  will be at `app.sagasproject.org`.
- **What you need.** A web browser on a computer, tablet or phone.
- **No login.** There are no logins or passwords: you open the site and read.
- **The examples are invented.** Sagas is an early project and the site is not
  open yet. Every person, story and record you see on the reading site today is
  made up for testing. A notice at the top of each page says so: "Development
  data. Every contributor and claim below is invented." Please do not repeat
  them as real memories.

### 2.2 Ideas you will meet

| Word                  | What it means on Sagas                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Place                 | Somewhere people remember: a shop, a depot, a bench. Stories and records belong to a place.                                                                                                                               |
| Neighbourhood         | The part of Boise a place is in. Sagas shows a place by its neighbourhood, never by its street address, because some of these places are homes.                                                                           |
| Record                | Something a person handed over: a photograph, a note, a recording, a link.                                                                                                                                                |
| Claim                 | What someone reads in a record: "the shop opened in 1948", with who said it.                                                                                                                                              |
| More than one reading | When people remember a detail differently, both readings stay on the page, each with who said it and why.                                                                                                                 |
| How well documented   | Each place says in words how much is known so far: **Thin record**, **Growing record**, **Well documented** or **Richly documented**. This is not a score, and a thin record is not a failed one. Most places start thin. |

Sagas never shows a vote count, a winner or a score for a story. People agreeing
with a story is not the same as someone bringing another record that supports
it, and Sagas does not count agreement as support.

## 3. User Workflows

Each workflow is a set of steps and what you should see.

### 3.1 Reading the landing page

Open <https://sagasproject.org>. From top to bottom:

1. **"Every place has more than one story."** What Sagas is, in a sentence. The
   corner shop picture is labelled "Illustrative example, invented".
2. **Why Sagas exists.** Why stories need keeping with places.
3. **How it works.** Three steps: start with a place, read the story, look
   closer by following a phrase back to its records and sources.
4. **The principle.** Different stories stay visible, each leading back to its
   records and sources.
5. **Where Sagas stands.** An early project, built by student teams at Idaho
   universities, not open yet, with an address to write to.

The "How it works" link at the top jumps to the steps.

### 3.2 Finding a place

The reading site opens on a map of Boise with a list of the same places beside
it. Both show the same places; use whichever suits you. Each place is shown
inside its neighbourhood, never at its exact spot, and the list names the
neighbourhood instead of an address.

#### 3.2.1 Use the list

1. Find the search field above the list ("Search by name or alternate name").
   On a phone, choose **Find a place in the list** to jump to it.
2. Type part of a place's name, or another name people use for it. For
   example, typing `ferris` finds "The corner shop", which many people knew as
   Ferris's, and `bakery` finds "Hays Bakery". Upper or lower case does not
   matter. Street names and addresses are not searched.
3. The list narrows as you type. Each entry says how well documented the place
   is, and which neighbourhood it is in.
4. To see every place again, clear the field.
5. Choose a place to open its page.

If nothing matches, the list says "No places match that search."

#### 3.2.2 Use the map

- Each pin is a place, drawn as a small engraved picture. Its border and
  letter show how well documented the place is, and the same words appear in
  the list.
- The outlines on the map are Boise's neighbourhoods, credited under the map
  ("Neighbourhood boundaries: City of Boise"). Each pin sits somewhere inside
  its neighbourhood; zooming in does not reveal the exact spot.
- The map stays on the Boise area: it does not zoom out or move far beyond it.
- Move the map, then choose **Filter to map area** to list only the places you
  can see. The list says "Showing places in the visible map area." Choose
  **Show all places** to list places anywhere again; your search text stays.
- Select a pin to open that place's page.

#### 3.2.3 Find an address on the map

Use the field labelled "Find an address or place on the map" to move the map
somewhere, such as a street you know.

1. Type the address. Suggestions from the Boise area appear as you type.
2. Choose one with the mouse, or with the arrow keys and Enter.
3. The map moves there and drops a pin on that spot. The places nearby stay on
   the map, so you can see what is around it.

This only moves the map. It never looks a place up by its address.

### 3.3 Reading a place's story

Every place has its own page, opened from its pin or its list entry. The
corner shop's story is also shown below the map on the main page.

#### 3.3.1 Going back to the map

Choose **Back to map** at the top of a place's page, or your browser's Back
button. The map comes back as you left it: the same spot and zoom, your search
text, and the place you opened. You can also share a place's page address; it
opens that place directly.

#### 3.3.2 Sections and records

At the top, a place's page gives its name, its neighbourhood and how well
documented it is. Some places have a story in sections, each with a heading and
a short passage written from what people have shared. Places without sections
list their claims under "Narrative". Below are the records: what was handed
over, who handed it over, and the collection it came in, with a link to the
rest of that collection. A link record shows a short preview written by the
person who shared it, and "Open linked page (opens in a new tab)".

If nobody has shared a story about a place yet, the page lists its records and
says that no claims have been shared yet. That is normal for a new place.

#### 3.3.3 Follow a phrase back to the claims

Some words in a passage are underlined. Each one leads to the claims behind it.

1. Select an underlined phrase (click it, or Tab to it and press Enter).
2. A panel lists the claims behind the phrase, with replies that add to a claim
   shown under it. The words the phrase stands for are highlighted.
3. Close the panel to go back to where you were reading.

#### 3.3.4 When people remember differently

When people disagree about a detail, such as the year the corner shop opened,
both readings appear together, each with who said it and their reasons. The
rest of the story stands. Sagas does not pick a winner.

#### 3.3.5 Other languages and recordings

- **A claim in another language** shows in its own words. Until someone
  translates it, it says "Waiting for an English translation." Once
  translations arrive, they appear under "English translations", each with
  who translated it. If someone thinks a translation is wrong, it says "This
  translation is disputed." with their reasons. Choose **Read the original**
  to see the original words at any time. No translation is marked as the right
  one.
- **A recording** can be transcribed a part at a time. A transcript shows
  which part it covers, for example "Transcript, 0:18 to 1:10", and the
  recording says "Some parts of this recording have not been transcribed yet."
  until all of it is.

#### 3.3.6 The contributor terms

Every page of the reading site has a **Contributor terms** link at the bottom.
It opens the terms that apply to anyone who adds to Sagas.

### 3.4 Using a keyboard or a screen reader

- **The list is the map for a screen reader.** Everything on the map is also
  in the list, with the documentation level and the neighbourhood in words.
- **Tab** moves between the search field, the list, the map's pins, the
  underlined phrases and links. **Enter** opens what has focus.
- After **Back to map**, focus returns to the place you opened.
- Closing a phrase's panel puts focus back on the phrase you opened.
- Clearing the list's search keeps focus in the field.

## 4. Errors and Support

### 4.1 If something does not work

| What you see                                     | What to do                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| No map, only the list                            | The map could not load. The list has every place and works the same way.                    |
| "No places match that search."                   | Try fewer letters, or another name for the place. Clear the field to see every place.       |
| "No places in the visible map area."             | Move the map, or choose **Show all places**.                                                |
| "Map search is unavailable. Try again."          | The address search could not be reached. Wait a moment and try again; the list still works. |
| "Could not find that location. Search again."    | Choose another suggestion, or type the address differently.                                 |
| "That location is outside the Boise map area."   | Sagas covers Boise for now. Search for somewhere in Boise.                                  |
| "Neighbourhood unavailable"                      | The place's neighbourhood could not be worked out. It is still listed and has its page.     |
| "404: This page could not be found." for a place | The address has a typing mistake, or the place is not on Sagas. Go back to the map.         |

### 4.2 Getting help

Write to <info@civum.io> with questions or thoughts, as the landing page says.

### 4.3 Coming later

These are planned and not available yet:

- An "explore" mode that walks through a place's claims one at a time. Moving
  on from a claim says whether it sounds right to you, and going back undoes
  your last answer. Sagas never shows anyone a count of these answers. Saving
  them between visits, linked to a guest profile kept in your browser, is
  planned too, still with no login.
- The screens for sharing a memory or a record. A test version, from the team
  that builds them, is on the preview only: the **Contribute** link at the
  bottom of every page opens it. What you add there is not kept, and
  recording or playing audio does not work there yet. The public site will not
  show these screens until the contributor terms have been reread. This guide
  does not cover those screens yet.
- The public site at `app.sagasproject.org`, run from the project's main
  repository.

## 5. Revision History

| Date       | Version | Description of change                                                                                                                                                                                                                                                                       | Author      | Approval              |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------- |
| 2026-12-02 | USR 0.1 | First user guide: landing page and the reading app at `c0cbc4e`                                                                                                                                                                                                                             | Ema Guillen | Pending               |
| 2026-12-02 | USR 0.2 | After document review: the map walkthrough says what pins can and cannot do yet                                                                                                                                                                                                             | Ema Guillen | Pending               |
| 2026-12-02 | USR 0.3 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); explore answers last for the visit until Da8                                                                                                                                                    | Ema Guillen | Pending               |
| 2026-12-11 | USR 0.4 | The preview is open: a page for every place, Back to map, neighbourhoods on the map and in the list, the phone list button, Hays Shoe Repair and Hays Bakery, translations and partial transcripts, link previews; messages brought up to date; explore mode described as in contract 2.9.0 | Ema Guillen | Michael, #88 (11 Dec) |
| 2026-12-11 | USR 0.5 | Rebased on `655e66c` (course version 5.0): the preview's "Contribute" link; `/contribute` stays off the public site for now                                                                                                                                                                 | Ema Guillen | Pending               |
| 2026-12-11 | 0.6     | Moved to the playbook's User Manual template and renamed from the User Guide; document control fields                                                                                                                                                                                       | Ema Guillen | Pending               |
