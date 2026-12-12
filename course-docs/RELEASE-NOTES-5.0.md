---
title: Release Notes REL-5.0 — Sagas experience layer
version: 1.0.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Release Notes REL-5.0

## Document Control

- Document identifier: REL-5.0
- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Release: course version 5.0, the final delivery of Fall 2026 (the Final Project Delivery assignment numbers it 1.7.0), at `655e66c`; tag `course-v5.0`
- Playbook baseline: no release notes template in the playbook; laid out like its other templates, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Status: In review
- Owner and author: Ema Guillen
- Reviewers and approvers: Michael Lingard (product owner)
- Source evidence: `apps/web/CHANGELOG.md`, the [VDDs](./vdd/README.md), and the deploy runs at `655e66c`
- Full description of the release: [VDD 5.0](./vdd/VDD-5.0.md)
- Last updated: 2026-12-11

## Summary

The first semester of the Sagas experience layer: a live landing page, the
reading site on a preview with the sponsor's invented example places, and a
pipeline that publishes both and checks what it published. The code went to
the shared repository `Civum/sagas` in two releases: release 1, merged on
6 December, and release 2, sent on 11 December and waiting for the sponsor's
review.

## For readers

- **The landing page** at <https://sagasproject.org> says what Sagas is and
  why it exists (live since 19 October).
- **The reading site** at <https://test.sagasproject.org> (a preview, with
  invented data only):
  - a map of Boise and a list of the same places, with each place shown
    inside its neighbourhood, never at its exact spot;
  - search by a place's name or another name people use for it, never by its
    address; an address search that only moves the map;
  - a page for each place, and **Back to map** returns to the same view;
  - on a place's page: its sections and records, who gave each claim and the
    collection a record came in, both readings where people remember
    differently, phrases that open the claims behind them, a French claim
    with its translations, a recording transcribed one part at a time, and a
    link record with its preview;
  - how well documented each place is, in words, never as a score;
  - the contributor terms from every page;
  - on the preview only, the content layer's contributing screens at
    `/contribute`, linked from the footer.

How to use it: the [User Manual](./USER-MANUAL.md).

## For maintainers

- CI runs on every pull request and blocks a merge that fails.
- The landing page and the preview publish on every merge, and each deploy
  checks the site it published, its data included.
- The site runs on the sponsor's Cloudflare Workers Free and reads the shared
  Supabase database through Hyperdrive; the warmer keeps the free database
  from pausing.
- The deploy workflows run from `Civum/sagas` as well (P12), for the public
  site at `app.sagasproject.org`.
- The other layers are reached through settings that point at their mocks
  until their APIs run.

How to install and deploy: the [Installation Guide](./INSTALLATION-GUIDE.md).
How to work on it: the [Developer Guide](./DEVELOPER-GUIDE.md).

## Fixed

- **D-01:** search matched, and the list showed, a place's address (fixed in
  4.0).
- **D-02:** full place records, with their address and coordinates, reached
  the browser (fixed in 4.0; verified on the preview on 11 December).
- **K-01:** pins and list entries linked to a page that did not exist (fixed
  in 4.0).

Release 1 upstream still has D-01 and D-02 until release 2 merges.

## Known issues

- The freight depot's claims with a disputed detail show unfinished
  placeholder text ("TODO: …"), and a claim's source type shows as a raw value.
- Map icons are chosen by place, not by the site's type.
- Audio at `/contribute` cannot be saved or played on the preview.
- The preview's Mapbox token has no URL restrictions.
- The public site is not deployed yet; `/contribute` stays off it until the
  sponsor has reread the contributor terms.

The full list, with owners: [VDD 5.0](./vdd/VDD-5.0.md#known-limitations).

## Deploying this release from upstream

After release 2 merges in `Civum/sagas`, its deploy runs are dry runs until
the sponsor turns the switches on, following "The first deploy" in
`apps/web/README.md` ([Installation Guide §4.5.3](./INSTALLATION-GUIDE.md#453-the-public-site-p12)).

## Revision History

| Date       | Version | Description of change        | Author      | Approval |
| ---------- | ------- | ---------------------------- | ----------- | -------- |
| 2026-12-11 | 1.0     | First release notes, for 5.0 | Ema Guillen | Pending  |
