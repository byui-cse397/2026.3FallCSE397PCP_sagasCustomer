# Changelog: the experience layer

What this team has made work, newest first. Add a line in the same pull request
whenever something works that someone could see. Anything here since the last
specification meeting is what gets demoed.

The `CHANGELOG.md` at the root of the repository records the shared contract
and the shared docs. Leave it alone. Upstream changes it, so editing it means a
conflict on a later pull.

## Format

```
## YYYY-MM-DD

- What works now, in a sentence a visitor would understand. (#pull request number, who)
```

## 2026-12-8
- Finishes the tasks for N6-N9 The freight depot as a page, A claim in another language, with its translations, A recording transcribed one part at a time, and A link record and its preview ([#91](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/91), Canon)


## 2026-11-25

- The web app serves stand-ins for the other two layers' APIs at `/api/mock/capture` and `/api/mock/graph`, and finds each API through a setting that points at its stand-in until that layer's release is merged. ([#81](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/81), Ema)

## 2026-11-21

- Every page of the web app, including the terms page and the not-found page, has a footer link to the contributor terms. ([#71](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/71), Michael)

## 2026-11-16

- The map and searchable place list support name and address search, follow the current map area with a reversible filter, keep provisional integrity symbols visible on pins and list entries, and remain usable without a Mapbox token. (#56, Sam)

## 2026-11-14

- Visitors to the web app can open the shared contributor terms from its footer. ([#64](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/64), Michael)

## 2026-11-03

- The landing page’s “How it works” link is taller and easier to tap on a phone. (#47, Michael)

## 2026-10-28

- Selecting an underlined phrase in a corner shop passage shows the claims behind it, strongest first, with extensions under the claim they add to and the phrase's words highlighted. (#33, Canon)
- The `/dev` fixture history control marks the selected state and lets you step through t0 to t3 while the page updates. (#33, Canon)

## 2026-10-23

- The corner shop page shows its sections, its records, and both readings of the disputed date side by side. (#31, Canon)

## 2026-10-19

- The landing page is live at sagasproject.org, with the copy the sponsor approved. (#25, Ema)

## 2026-10-16

- The landing page shows the revised copy as a draft: why Sagas exists before how it works, where the project stands, a way to get in touch, and the corner shop marked as an invented example. (#22, Ema)
- Every merge now builds the landing page and runs a Cloudflare dry run automatically, without publishing anything, so the page can go live as soon as the copy is approved. (#19, Ema)

## 2026-10-14

- The landing page builds and runs locally as a draft: it shows a draft banner, labels invented examples, and refuses a release build until the copy is approved. (#12, Ema with Canon)
