# Da8 · Questions for the sponsor

Issue title: **Questions for the sponsor**  
Story: Da8 · Data workstream  
Requested answer: before M1/M2 data contracts are finalized

Post this section in the standing Questions for the sponsor issue and mention
the sponsor. These are fixture/read-model gaps found while pairing the
inventory with De7 and the map/narrative work. They are questions, not local
replacements for the shared Zod contract.

1. **What should a map marker's non-numeric site type/icon come from?**
   `Site` and the fixtures have no site-type field. De7 requires a non-numeric
   icon; inventing one in the web app would make screens infer different place
   categories. Choose a contract/read-model field or approve one experience
   derivation.

2. **What map payload should carry documentation styling?**
   `GraphState.integrity` exists per site snapshot, but `listSites()` returns
   only `Site[]`. M1 needs a marker/list presentation input without showing a
   numeric score. Decide whether the map read returns site plus an integrity
   presentation value, or whether M1 makes a separate state read per site.

3. **What is the production meaning of “area in view”?**
   Fixtures return all sites and have no bounds-filtered query. M1 keeps
   viewport bounds, but the read model has no bounds argument. Confirm the
   bounding-box/read-on-move behavior and empty/loading/error semantics so the
   list remains the map's accessible equivalent.

4. **Where do record previews come from?**
   `SourceRecord.media` contains storage keys and derivative metadata, not
   browser URLs or fixture bytes. De7's record and memory components need safe
   preview/link behavior. Provide or approve the media-delivery read/API shape,
   including processing and no-preview states.

5. **How should narrative pages handle sites without composed sections?**
   Only corner-shop has invented sections/compositions, and `t0` intentionally
   has none. Confirm that “records available; no narrative yet” is the product
   state, and whether M2 should receive an explicit narrative status in the
   real read model. This distinguishes an empty story from a failed request.

6. **What labels may the version timeline show?**
   `GraphState` has snapshot labels, `asOf`, and event ids, but no event actor,
   summary, or event timestamp. Choose a read-model event summary or approve a
   timeline that shows only snapshot label/date and links by id.

7. **What is the first supported passover interaction?**
   Claim state exposes aggregate passover counts, while fixtures provide no
   browser identity or write path for `sounds_right`, `dont_know`, or
   `dont_care`. Confirm whether M2 only renders existing values for now, or
   provide the identity/write contract so the UI cannot imply a reaction saved
   when it did not.

