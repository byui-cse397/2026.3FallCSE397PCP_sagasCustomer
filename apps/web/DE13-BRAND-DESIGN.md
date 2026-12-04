# De13 brand design

**Status:** Sponsor approved the brand direction and shared token adoption in
[#75](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/75).
The map uses the web app's Tailwind tokens for Ink, Paper, and Red, with
serif headings and sans-serif controls and list text.

**Story:** De13 — Colour and type from the brand

## Design basis

`packages/brand/README.md` is the source of truth for the sponsor's Sagas
identity, including the palette, contrast ratios, type guidance, and asset
names. The reading-site release copies `apps/web` onto upstream without the
fork's Tailwind tooling changes. `apps/web/tailwind.config.ts` therefore
defines the four brand colors and the web theme locally. The contrast test
imports those same runtime colors. Keep them aligned with the shared brand
specification and use the shared assets directly.

The brand idea is an editor's palette: black ink, white paper, and a red pencil.
The red dots in the mark echo the dotted phrase treatment used when a reader can
open the claims behind a passage.

## Decisions

### Palette

The values below summarize the README for implementation planning; if this
document and the README ever differ, the README wins.

| Token | Value | Use |
|---|---|---|
| Ink | `#141414` | Primary text and dark surfaces |
| Paper | `#FAF8F3` | Page backgrounds and light surfaces |
| Red | `#B3001B` | Links, accents, and primary emphasis on Paper; 6.75:1 contrast |
| Red on ink | `#E0303F` | Marks and large text on Ink only; 4.09:1 contrast |

The reds do not swap backgrounds: `#B3001B` on Ink is 2.57:1, and `#E0303F`
on Paper is 4.24:1. Neither pairing is approved for normal text.

Red remains an emphasis color. It should not become a general background, status
color, disagreement warning, score, or ranking signal.

### Logo assets

- `wordmark.svg` is for light backgrounds.
- `wordmark-on-ink.svg` is for dark backgrounds.
- `mark.svg` is for compact or square contexts.
- The favicon and app-icon files are used for browser and home-screen identity.

Use the files from `packages/brand/` directly. Do not redraw or copy them into
`apps/web` or `apps/landing`. Since `packages/brand/` is currently an asset
folder rather than a package, the eventual app build step may copy or bundle
the selected files from that folder; the mechanism must preserve one source and
must not create hand-maintained duplicates.

### Type

Use a serif for headings and the wordmark, with a plain sans serif for body
text. The wordmark currently uses Georgia-compatible text in the SVG; no web font
is added until its license is checked.

## Impact on the De designs

- **De1:** shared color, spacing, and type tokens should replace the temporary
  neutral landing tokens in one centrally imported source.
- **De7:** components use the brand tokens and logo/icon assets, while
  disagreement remains represented by content and layout rather than red status
  styling.
- **De8:** contrast, focus, text size, and touch targets must be rechecked after
  token adoption; Red on Paper is approved for normal text, while Red on Ink is
  limited to marks and large text.
- **De11:** map pins and lists may use the brand mark and palette, but the
  neighborhood-level privacy rules do not change.
- **De12:** the terms page and shared footer use the same wordmark, type, and
  palette; the terms wording remains the sponsor's document.

## Acceptance checks

- Both apps follow the shared brand specification. The reading site's runtime
  palette and contrast test use one definition in its release-shipped config.
- Logo and favicon assets come from `packages/brand/`.
- Normal text and interactive states meet WCAG 2.1 AA contrast.
- When the tokens land, extend the existing landing contrast tests to cover the
  brand pairs, the web app, links, and keyboard-focus states.
- Red is reserved for emphasis and is not used to imply agreement, disagreement,
  confidence, or score.
- Keyboard focus remains visible, and older-reader touch targets remain intact.

## Map illustration and location

Sam chose Engraved under Stanton's delegation in
[#67](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67)
and #75. Strong silhouettes and restrained hatching suit the archival design
and stay legible at marker size. The illustrations take their ink from the
same tokens as the list. The four integrity bands use border patterns, letters,
and accessible text.

Contract 2.8.0 has no structured place type. The corner shop and Gaskell's
lunch counter use the storefront, and the freight depot uses the depot
illustration. These explicit fixture mappings describe their narrative
subjects. Other fixture sites and new sites use the neutral place symbol.
The two Hays fixtures retain their PR #89 archive names and aliases. Their
public slugs and identifiers omit the street numbers. Public records and
collection labels withhold literal matches of the site's stored street address,
as in M4. Claims and compositions retain the contributor's words and excerpt
offsets. Confirm the policy for historically identifying content with Canon and
Stanton before using real material. The current site names, “1114 Hays Street”
and “1116 Hays Street,” appear in headings, list entries, marker labels and
archive name search even when structured street addresses are withheld.
Issues #67 and #75 cover search policy and branding. Publication of the two
exact names awaits Stanton's explicit decision. If he prefers a non-address
display name, ask him to approve the first suitable alias or a replacement
while keeping stable identifiers and links.

The read model uses original longitude and latitude only to find a unique
neighbourhood association. A shared edge or overlap with multiple matches
leaves the site unmapped. Missing, invalid and unmatched locations also stay
in the list. For each neighbourhood, the read model generates strict interior
candidates on a grid for each polygon, with a scanline fallback for narrow
areas. It chooses a candidate near the geometry's centre first, then
successively maximizes distance to the nearest chosen point. A stable site ID
order determines which place receives each point. Changes to neighbourhood
geometry or membership can redistribute points. There is no guaranteed
minimum separation or exact placement for geographically small areas.

The map and list credit the City of Boise's Neighborhood Associations layer
and link to CC BY 4.0, the open data portal's default license. See
`packages/fixtures/geo/README.md` for the source snapshot. Mapbox attribution
remains on the basemap. M4 restores the map camera and archive filters.
After geographic search, navigation restores the camera from before the first
result. The geographic query, result pin and result-derived camera stay transient.

At the initial fit, the Downtown Boise pin for Gaskell's Lunch Counter
overlapped the North End pin for 1116 Hays Street in desktop Chrome and
390-pixel phone emulation. Their public coordinates stay fixed, and both
places have individual links in the list and on the map. For De11 review,
discuss grouping overlapping pins at low zoom
with a keyboard-operable disclosure, or opening the corresponding list results.
Either approach needs to preserve the six-place list and show individual pins
at their existing display coordinates when zoomed in.

Michael's De11 review is pending for the initial Downtown overlap, boundary
fill, outlines, credit and explanatory copy. His De13 review is also pending
for the Engraved illustrations, integrity patterns, palette, typography,
contrast and visible focus.

The shared capture mock still returns exact structured coordinates and uses
the contract's fixture names. Resolving that exposure requires the shared
mock and contract owners.

## Deferred P7 performance work

The PR #90 review estimated that Boise boundaries add about 170 KB to the
homepage. P7 can evaluate serving the static geometry separately with cache
headers or loading it when the map starts. The review also noted that
`/sites/[slug]` and `/api/sites` recompute display positions per request.
P7 can evaluate caching the full placement set by fixture snapshot and
boundary version before applying request-specific filters. Both are
nonblocking follow-ups.
