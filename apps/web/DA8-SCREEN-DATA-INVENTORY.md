# Da8 · Screen data and state inventory

**Workstream:** Data  
**Status:** Ready for review  
**Contract:** `@sagas/contracts` 2.4.0  
**Read boundary:** `@sagas/read-model`

This is the hand-off between Data and the people building De7, the map, and
the narrative page. The names below are existing contract types, not new local
schemas. Components receive contract-shaped data as props; they do not read
fixture JSON or the database directly.

## Places map and accessible list — M1 / `MapView`

**Data shown:** `Site[]` from `listSites(stateId)`: `id`, `slug`, `name`,
`aka`, `coordinates` (longitude first), `address`, `city`, and
`coordinatePrecision`. The accessible list and map use the same site identity.
If marker styling uses documentation state, the read model must also provide
the related `GraphState.integrity` presentation input; the current list call
does not.

**State kept:** selected site id/slug; viewport center, zoom, and bounds; map
readiness; and request state (`idle`, `loading`, `ready`, `error`). Empty
results are a valid `ready` state. Map and list share the selected site, and a
selection links to `/sites/:slug`.

**Fixture gap:** fixtures do not provide a site-type/icon field, a
bounds-filtered list response, or a list payload containing integrity beside
each site. These are recorded in the sponsor questions document instead of
copied into a local type.

## Site header — M2 / `SiteHeader`

**Data shown:** `GraphState.site` (`Site`) and `GraphState.integrity`
(`IntegrityScore`): name, address/city, aliases where useful, location
precision where relevant, and the existing non-numeric integrity band. Never
show `overall` as a number or ranking.

**State kept:** none. Loading, error, and empty narrative states belong to the
page shell; the selected site comes from the route/map selection.

**Fixture coverage:** present in every site state. Integrity is explicitly a
fixture stand-in, suitable for component states but not a product promise.

## Records and memories — M2 / `RecordsSection`

**Data shown:** `GraphState.records` (`SourceRecord[]`), joined by
`contributorId` to `GraphState.contributors` (`Contributor[]`) and by claims'
`sourceRecordId`/`evidenceRecordIds`. Render media kind, note/text/link,
submission status, collection context, attribution, and the fictional-data
label. `media.storageKey` is not a browser URL.

**State kept:** expanded record; selected media item; media loading/error; and,
when a source window exists, playback or transcript position. A record is not
failed merely because no claim uses it.

**Fixture gap:** fixtures contain metadata but no usable media bytes or signed
preview URLs. The question document asks how the browser obtains a safe
preview/link.

## Narrative page and passages — M2 / `ArticleView`, `NarrativeSection`

**Data shown:** `GraphState.sections` (`Section[]`) joined to
`GraphState.compositions` (`Composition[]`) by `sectionId`. Render headings,
passage text, and each `CompositionSpan`'s `claimIds` plus optional
`detailIds`. Claims are `GraphState.claims` (`ClaimState[]`), with their
contract-provided contributors and source/evidence records.

**State kept:** selected span/claim/detail; open source/detail panels; selected
narrative snapshot; and loading state for selected supporting records. Span
selection does not mutate the narrative. Missing composition is an explicit
empty state.

**Fixture gap:** only corner-shop has invented sections/compositions at
`t1`–`t3`; `t0` intentionally has none and other sites have no stand-ins.
That gap is asked explicitly so “no narrative yet” is distinguishable from a
failed request.

## Competing detail versions — M2 / `DetailDisputes`

**Data shown:** `ClaimState.detailStatuses` (`DetailStatus[]`) filtered to
statuses with disputes. Show `detail`, `competingValues`, every dispute's
reasoning and proposed value, and contributor/source claim references. Keep
arrival order and equal prominence; counts, weights, and score terms are not
vote tallies or reader-facing rankings.

**State kept:** expanded disputed detail and open reading/source. There is no
global disputed flag: an undisputed detail stays ordinary.

**Fixture coverage:** corner-shop `t2`/`t3` exercises a disputed year and
competing readings. Other dispute shapes are test gaps, not reasons to extend
the contract locally.

## Translation and version history — M2 / `TranslationPanel`,
`VersionTimeline`

**Data shown:** `ClaimState.claim.sourceLanguageText`, `claim.text`,
`claim.awaitingTranslation`, `translations`, and `translationDisputes`.
History uses `GraphState.stateId`, `label`, `asOf`, `eventIdsApplied`, and
`eventIdsSincePrevious`; it must not assume exactly four snapshots.

**State kept:** selected rendering; expanded translation dispute; selected
history snapshot; and timeline expansion. Unrendered original text remains
visible and attributed.

**Fixture gap:** graph state has event ids but no event summary, actor, or event
timestamp for a useful timeline entry. That missing read-model data is a
question, not something the experience layer should recreate.

## Shared ownership rule

`@sagas/read-model` is the only read boundary. The page/server component calls
it and passes contract-shaped values down. Browser interaction state stays in
the experience layer and is not persisted unless a later story adds a write
path. The choice and rationale are in
[`docs/decisions/0002-screen-state-management.md`](docs/decisions/0002-screen-state-management.md).

