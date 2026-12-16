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

## 2026-12-12

- The full app is public at https://app.sagasproject.org, deployed from `Civum/sagas` on every merge, with fixture data only. (#107, Ema)

## 2026-12-11

- On the preview, the footer links to the contributing screens at `/contribute`; the public site leaves them off, under a setting of their own, until the sponsor has reread the terms. (#114, Ema)

## 2026-12-09

- N6: The freight depot page renders across all four fixture moments. (#105, Canon)
- N7: French claims keep their original words alongside labelled translations and disputes. (#105, Canon)
- N8: Recordings show the transcript windows available and the parts still waiting. (#105, Canon)
- N9: Link records show contributor-written previews and open the link in a new tab. (#105, Canon)

## 2026-12-08

- The content layer's contributing screens open inside the site at `/contribute`, and the places' records there show their real photos instead of placeholders. (#104, Ema)

## 2026-12-07

- M5 makes the searchable place list easier to reach on a phone and gives map pins touch feedback. (#101, Sam)
- The map, list and place pages use Hays Shoe Repair and Hays Bakery, with numbered labels for places that share a public name. (#101, Sam)
- Boise map and place requests reuse neighbourhood discovery for each loaded state. (#101, Sam)
- The full app is online as a preview at https://sagas-app-preview.stanton-5e3.workers.dev, with fixture data only, and every merge to main publishes it again. (#93, Ema)
- The preview also answers at https://test.sagasproject.org, the address the sponsor attached to it. (#35, Ema)

## 2026-12-03

- Choosing a pin or a place in the list opens that place's page, and Back to map returns to the same spot. (#89, Sam)
- M6 draws Boise neighbourhood boundaries on the map and credits the City of Boise. (#90, Sam)
- M7 fits the map to the archive pins and keeps navigation within the Boise area. (#90, Sam)
- B2 suggests locations within Boise and returns from a narrative to the map position before the geographic search. (#90, Sam)
- M8 places pins within their neighbourhoods and shows neighbourhood names in the list and narrative. (#90, Sam)
- M3 and De13 give the map and list matching engraved icons, readable record labels and the Sagas palette. (#90, Sam)

## 2026-12-01

- N4–N5: Records link to their collections, and the narrative graph reading is documented. (#80, Canon)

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
