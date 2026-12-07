# Capture API — Endpoint Reference

Complete reference for all HTTP routes exposed by `apps/capture-api`, organized by route prefix, including required vs. optional parameters/fields and exact Zod and route-level validation rules.

* **Direct Server Base URL:** `http://localhost:3001` (configurable via `PORT`)
* **Frontend Vite Proxy Prefix:** `/api` (in `apps/capture-web`, `/api/*` proxies to `http://localhost:3001/*`)
* **Content Type:** All JSON request and response bodies use `application/json`.
* **Shared Domain Contracts:** [`packages/contracts/src/model.ts`](../../packages/contracts/src/model.ts)

---

## Zod Validation Behavior & Error Responses

Endpoints that validate JSON payloads with Zod (`POST /sites`, `PUT/PATCH /sites/:id`, `POST /records/submit`, `POST /records/photo/upload`, `POST /users/guests`, `PATCH/PUT /users/guests/:id`) share these behaviors:

1. **Error Format (`400 Bad Request`):** Validation failures return `parsed.error.flatten()`:
   ```json
   {
     "error": {
       "formErrors": [
         "Schema-level .refine() error messages appear here."
       ],
       "fieldErrors": {
         "fieldName": [
           "Field-specific type/enum/constraint errors appear here."
         ]
       }
     }
   }
   ```
   *(Query-param routes using `safeParse` directly—`GET /records/pending-translation` and `GET /records/by-language`—or manual checks return `{ "error": "<message>" }` instead of `flatten()`.)*
2. **`.optional()` vs. `.nullish()` (Important for `null`):**
   * Fields marked `.optional()` accept missing keys or `undefined`, **but reject explicit `null`** (`Expected string/number/object, received null`).
   * The only exception is `media` in `POST /records/submit`, which uses `.nullish().transform((m) => m ?? [])` so omitted, `undefined`, or `null` values normalize to `[]`.
3. **Unknown / Extra Keys:** Standard `z.object(...)` schemas strip unrecognized keys by default rather than throwing an error.
4. **No Automatic String Coercion:** Numbers (such as `coordinates`, `byteSize`, `width`, `height`, `durationSeconds`, `accuracyMeters`, `window.start`, `window.end`) and booleans (`rightToShare`, `studentAccess`) in JSON bodies must be JSON numbers/booleans—strings like `"43.6"` or `"true"` are flagged by Zod.

---

## Table of Contents

1. [Root (`/`)](#1-root-)
2. [Map (`/map`)](#2-map-map)
3. [Sites (`/sites`)](#3-sites-sites)
4. [Records (`/records`)](#4-records-records)
   - [Records Subroutes (`/records/photo`, `/records/audio`, `/records/video`)](#41-records-media-subroutes)
5. [Users & Guest Profiles (`/users` & `/users/guests`)](#5-users--guest-profiles-users--usersguests)

---

## 1. Root (`/`)

Defined in [`src/index.ts`](src/index.ts).

### `GET /health`
Checks whether the API server is running.

* **Parameters:** None
* **Responses:**
  * `200 OK`: `{ "ok": true }`
  * `500 Internal Server Error` (global Express error handler): `{ "error": "Something failed on the server." }`

---

## 2. Map (`/map`)

Defined in [`src/api-routes/map.ts`](src/api-routes/map.ts).

### `GET /map/health`
Health check for the map router.

* **Parameters:** None
* **Responses:** `200 OK` → `{ "ok": true }`

---

### `GET /map/nodes`
Returns map node summaries combining site coordinates from `sites` (PostGIS `geography(Point, 4326)`) with attached non-draft record counts from `records` (`submission <> 'draft'`).

* **Query Parameters:** *(Does not use Zod; validated manually via `parseBounds`.)*
  | Parameter | Type | Required | Constraints | Description |
  |---|---|---|---|---|
  | `west` | `number` (query string) | Optional (all-or-nothing) | Finite number in `[-180, 180]`, `west <= east` | Western longitude bound |
  | `south` | `number` (query string) | Optional (all-or-nothing) | Finite number in `[-90, 90]`, `south <= north` | Southern latitude bound |
  | `east` | `number` (query string) | Optional (all-or-nothing) | Finite number in `[-180, 180]` | Eastern longitude bound |
  | `north` | `number` (query string) | Optional (all-or-nothing) | Finite number in `[-90, 90]` | Northern latitude bound |
* **Validation Rules (What Gets Flagged as `400`):**
  * **Partial bounding box:** Providing 1, 2, or 3 of `west`, `south`, `east`, `north` without all 4.
  * **Empty or non-numeric strings:** Blank/non-finite numeric values (e.g., `west=abc`, `west=`, `NaN`, `Infinity`).
  * **Out-of-range coordinates:** `west` or `east` outside `[-180, 180]`; `south` or `north` outside `[-90, 90]`.
  * **Inverted bounds:** `west > east` or `south > north`.
* **Usage:**
  ```bash
  curl "http://localhost:3001/map/nodes?west=-116.26&south=43.58&east=-116.15&north=43.65"
  ```
* **Responses:**
  * `200 OK`: Array of `MapNode` objects ordered by `name asc`:
    ```json
    [
      {
        "siteId": "11111111-1111-4111-8111-111111111111",
        "name": "Anduiza Hotel and Fronton",
        "coordinates": [-116.20331, 43.61533],
        "recordCount": 3
      }
    ]
    ```
  * `400 Bad Request`: `{ "error": "..." }`

---

### `GET /map/nodes/:siteId/preview`
Returns hover preview metadata for a single site node, including up to 2 servable image references from `image_records` joined with non-draft `records`.

* **Path Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `siteId` | `string` | Required | Site UUID or URL `slug` |
* **Responses:**
  * `200 OK`:
    ```json
    {
      "siteId": "11111111-1111-4111-8111-111111111111",
      "name": "Anduiza Hotel and Fronton",
      "images": [
        {
          "id": "44444444-4444-4444-8444-444444444444",
          "url": "https://...",
          "alt": "Outside the fronton"
        }
      ]
    }
    ```
  * `404 Not Found`: `{ "error": "Site not found." }`

---

## 3. Sites (`/sites`)

Defined in [`src/api-routes/sites.ts`](src/api-routes/sites.ts), backed by [`migrations/014_sites.sql`](migrations/014_sites.sql) and modeled after `site` in `packages/contracts/src/model.ts`.

### `GET /sites/health`
Health check for the sites router.

* **Parameters:** None
* **Responses:** `200 OK` → `{ "ok": true }`

---

### `GET /sites`
Lists all sites or searches places by `name` and nicknames (`aka`). Never searches against `address` to preserve residential location privacy.

* **Query Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `q` | `string` | Optional | Case-insensitive partial match against `name` or `aka` (omitted/empty lists all sites) |
* **Usage:**
  ```bash
  curl "http://localhost:3001/sites?q=Fronton"
  ```
* **Responses:**
  * `200 OK`: Array of `Site` objects ordered by `name asc`:
    ```json
    [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "slug": "anduiza-hotel-and-fronton",
        "name": "Anduiza Hotel and Fronton",
        "aka": ["The Fronton"],
        "coordinates": [-116.20331, 43.61533],
        "address": "620 W Grove St",
        "city": "Boise",
        "coordinatePrecision": "approximate"
      }
    ]
    ```

---

### `GET /sites/:idOrSlug`
Retrieves a single site by UUID or URL `slug`.

* **Path Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `idOrSlug` | `string` | Required | Site UUID or `slug` |
* **Responses:**
  * `200 OK`: Single `Site` object
  * `404 Not Found`: `{ "error": "Site not found." }`

---

### `GET /sites/:idOrSlug/records`
Retrieves a site along with all records linked to it (`site_id = site.id::text or site_id = site.slug`), ordered newest first (`created_at desc`).

* **Path Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `idOrSlug` | `string` | Required | Site UUID or `slug` |
* **Responses:**
  * `200 OK`:
    ```json
    {
      "siteId": "11111111-1111-4111-8111-111111111111",
      "name": "Anduiza Hotel and Fronton",
      "address": "620 W Grove St",
      "records": [
        {
          "id": "22222222-2222-4222-8222-222222222222",
          "text": "Games started after supper.",
          "note": "Oral note",
          "language": "en",
          "capturedAt": "1955-06-01T00:00:00.000Z",
          "createdAt": "2026-12-02T14:00:00.000Z",
          "images": []
        }
      ]
    }
    ```
  * `404 Not Found`: `{ "error": "Site not found." }`

---

### `POST /sites`
Creates a new site or deduplicates/bundles into an existing site if the normalized `address` + `city` matches or coordinates fall within **5 meters** (`ST_DWithin`). When bundled, any new `name` or `aka` aliases are merged into the existing site's `aka` array.

* **Zod Schema:** `newSiteSchema = site.omit({ id: true, slug: true })`
* **JSON Body (all fields required; none are optional):**
  | Field | Zod Type | Required | Description |
  |---|---|---|---|
  | `name` | `z.string()` | Required | Place display name |
  | `aka` | `z.array(z.string())` | Required | Nicknames / aliases (`[]` is valid) |
  | `coordinates` | `z.tuple([z.number(), z.number()])` | Required | GeoJSON order: `[longitude, latitude]` |
  | `address` | `z.string()` | Required | Street/neighborhood label (`""` is valid if unknown) |
  | `city` | `z.string()` | Required | City name |
  | `coordinatePrecision` | `z.enum(['approximate', 'surveyed'])` | Required | Precision level |
* **What Zod Validation Will Flag (`400 { "error": flattened }`):**
  * **Missing or `null` keys:** Every field above (`name`, `aka`, `coordinates`, `address`, `city`, `coordinatePrecision`) must be present and non-`null`.
  * **String type errors:** `name`, `address`, or `city` given as non-strings (numbers, booleans, `null`, objects). *(Note: `site` has no `.min(1)` check on strings, so `""` passes Zod unless handled downstream.)*
  * **`aka` errors:** Must be an array (`[]` allowed), and every element must be a `string`.
  * **`coordinates` tuple errors:** Must be a JSON array of **exactly 2 finite JSON numbers** `[lng, lat]`. Zod flags arrays with length `< 2` or `> 2`, numeric strings like `["-116.2", "43.6"]`, `NaN`, or non-array objects.
  * **`coordinatePrecision` enum errors:** Any value other than `'approximate'` or `'surveyed'`.
  * *(Note: `id` and `slug` are omitted from the schema; if sent, Zod strips them.)*
* **Usage:**
  ```bash
  curl -X POST http://localhost:3001/sites \
    -H "content-type: application/json" \
    -d '{
      "name": "Basque Center",
      "aka": ["Euzkaldunak"],
      "coordinates": [-116.2030, 43.6152],
      "address": "601 Grove St",
      "city": "Boise",
      "coordinatePrecision": "approximate"
    }'
  ```
* **Responses:**
  * `201 Created`: Newly created `Site` JSON with generated UUID `id` and unique `slug`.
  * `200 OK`: Existing canonical `Site` JSON with `"bundled": true` when matched via address or 5m spatial proximity.
  * `400 Bad Request`: Zod `flatten()` error object (`{ "error": { "formErrors": [...], "fieldErrors": {...} } }`).
  * `500 Internal Server Error`: `{ "error": "Failed to create site." }`

---

### `PUT /sites/:id` & `PATCH /sites/:id`
Updates mutable fields on an existing site. If `name` changes, regenerates a unique `slug`. If `coordinates` change, updates the PostGIS `location` point.

* **Zod Schema:** `updateSiteSchema = site.omit({ id: true, slug: true }).partial()`
* **Path Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `id` | `string` (UUID) | Required | Site UUID |
* **JSON Body (all fields optional):**
  | Field | Zod Type | Required | Behavior When Omitted |
  |---|---|---|---|
  | `name` | `z.string().optional()` | Optional | Keeps existing `name` and `slug` |
  | `aka` | `z.array(z.string()).optional()` | Optional | Keeps existing `aka` array |
  | `coordinates` | `z.tuple([z.number(), z.number()]).optional()` | Optional | Keeps existing `coordinates` / PostGIS point |
  | `address` | `z.string().optional()` | Optional | Keeps existing `address` |
  | `city` | `z.string().optional()` | Optional | Keeps existing `city` |
  | `coordinatePrecision` | `z.enum(['approximate', 'surveyed']).optional()` | Optional | Keeps existing `coordinatePrecision` |
* **What Zod Validation Will Flag (`400 { "error": flattened }`):**
  * **Explicit `null`:** `.partial()` makes fields `.optional()`, **not** `.nullable()`. Sending `{ "address": null }` or `{ "aka": null }` fails Zod.
  * **Invalid types/enums/tuple length:** Same per-field rules as `POST /sites` whenever any key is provided with a non-`undefined` value (e.g., 1-element or 3-element `coordinates`, invalid `coordinatePrecision`, non-string element in `aka`, non-object JSON body).
* **Responses:**
  * `200 OK`: Updated `Site` JSON.
  * `400 Bad Request`: Zod `flatten()` error object.
  * `404 Not Found`: `{ "error": "Site not found." }` (returned for both nonexistent UUIDs and non-UUID `:id` strings).
  * `500 Internal Server Error`: `{ "error": "Failed to update site." }`

---

### `DELETE /sites/:id`
Deletes a site by UUID (intended for removing dev/test data).

* **Path Parameters:** `id` (`string`, UUID, Required)
* **Responses:**
  * `200 OK`: `{ "ok": true, "deletedId": "<uuid>" }`
  * `404 Not Found`: `{ "error": "Site not found." }` (including non-UUID `:id`)

---

## 4. Records (`/records`)

Defined in [`src/api-routes/records.ts`](src/api-routes/records.ts), backed by [`migrations/001_records.sql`](migrations/001_records.sql) through [`013_translation_lookup.sql`](migrations/013_translation_lookup.sql).

### Standard `SourceRecord` Response Object
```json
{
  "id": "22222222-2222-4222-8222-222222222222",
  "siteId": "11111111-1111-4111-8111-111111111111",
  "contributorId": "33333333-3333-4333-8333-333333333333",
  "note": "Written from family letters",
  "text": "My grandfather worked at the depot.",
  "language": "en",
  "capturedAt": "1958-06-15T00:00:00.000Z",
  "submission": "submitted",
  "media": [],
  "link": null,
  "parent": null,
  "collectionId": null,
  "choices": {
    "rightToShare": true,
    "studentAccess": true,
    "public": "yes",
    "location": "remove",
    "mentionsPeople": "not_sure"
  },
  "termsVersion": "provisional-0.2",
  "createdAt": "2026-12-02T14:00:00.000Z"
}
```
*(Optional fields stored as `null` in Postgres—such as `note`, `text`, `language`, `capturedAt`, `capturedLocation`, `link`, `parent`, `collectionId`—are omitted when `undefined` or serialized per row mapper.)*

---

### `GET /records/health`
Health check for the records router.

* **Parameters:** None
* **Responses:** `200 OK` → `{ "ok": true }`

---

### `GET /records/pending-translation`
Lists non-English records (`language <> 'en'`, `parent is null`, `submission <> 'draft'`, non-null text/file content) that do not yet have a child record with `parent.role = 'translation'`, ordered newest first (`created_at desc`).

* **Query Parameters:**
  | Parameter | Zod Schema | Required | Allowed Values | Description |
  |---|---|---|---|---|
  | `language` | `languageCode` *(plus route check `!== 'en'`)* | Optional | `'eu'`, `'es'`, `'fr'` | Filter by source language (if omitted, returns all non-English pending records) |
* **What Zod + Route Validation Will Flag (`400`):**
  * When `language` is provided (non-`undefined`): validated via `languageCode.safeParse(req.query.language)` (`z.enum(['en', 'eu', 'es', 'fr'])`) and rejected if `'en'` or outside `['eu', 'es', 'fr']` (including uppercase like `'EU'` or empty string `?language=`) with `{ "error": "language must be one of: eu, es, fr." }`.
* **Responses:**
  * `200 OK`: Array of `{ id, siteId, contributorId, language, text?, note?, capturedAt?, createdAt }`.
  * `400 Bad Request`: `{ "error": "language must be one of: eu, es, fr." }`

---

### `GET /records/counts`
Returns counts of non-draft records grouped by `site_id`.

* **Query Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `siteIds` | `string` | Optional | Comma-separated list of site IDs (`id1,id2,...`) to restrict counts |
* **Validation Notes:** Does not use Zod. Omitting `siteIds` counts across all sites; passing `?siteIds=` (empty string) returns `{}`.
* **Responses:**
  * `200 OK`: Map of `{ "<siteId>": <count> }`

---

### `GET /records`
Looks up either all non-draft records for a site (`?siteId=`) or a single record by UUID (`?id=`).

* **Query Parameters:**
  | Parameter | Type | Required | Precedence / Behavior |
  |---|---|---|---|
  | `siteId` | `string` | Conditional | Checked first; returns `SourceRecord[]` (`submission <> 'draft'`, newest first) for that site |
  | `id` | `string` (UUID) | Conditional | Checked when `siteId` is omitted; returns a single `SourceRecord` |
* **Validation Notes:** Does not use Zod. If neither `siteId` nor a valid existing UUID `id` is provided, responds with `404 Not Found`.
* **Responses:**
  * `200 OK`: `SourceRecord[]` (when `siteId` given) or `SourceRecord` (when `id` given).
  * `404 Not Found`: `{ "error": "Record not found." }`

---

### `GET /records/region`
Searches non-draft records whose linked site (`sites.id::text = records.site_id or sites.slug = records.site_id`) lies within a geographic **bounding box** or **radius**, managed via PostGIS on `sites.location`.

* **Option A — Bounding Box Query Parameters** *(all 4 required together when using bounding box mode)*:
  | Parameter | Type | Required | Constraints |
  |---|---|---|---|
  | `west` | `number` | Required (in bbox mode) | Finite number, `west < east` |
  | `south` | `number` | Required (in bbox mode) | Finite number, `south < north` |
  | `east` | `number` | Required (in bbox mode) | Finite number |
  | `north` | `number` | Required (in bbox mode) | Finite number |
* **Option B — Radius Query Parameters** *(all 3 required together when using radius mode)*:
  | Parameter | Type | Required | Constraints |
  |---|---|---|---|
  | `lng` | `number` | Required (in radius mode) | Finite center longitude (GeoJSON order) |
  | `lat` | `number` | Required (in radius mode) | Finite center latitude |
  | `radiusMeters` | `number` | Required (in radius mode) | Finite positive number (`> 0`) |
* **Validation Rules (Does not use Zod; what gets flagged as `400`):**
  * Missing or incomplete parameter set (neither a full bounding box nor a full radius tuple).
  * Mixing incomplete bounding box parameters with radius parameters or supplying non-finite/non-numeric strings.
  * `west >= east` or `south >= north`.
  * `radiusMeters <= 0`.
* **Usage:**
  ```bash
  curl "http://localhost:3001/records/region?west=-116.3&south=43.5&east=-116.1&north=43.7"
  curl "http://localhost:3001/records/region?lng=-116.20331&lat=43.61533&radiusMeters=2000"
  ```
* **Responses:**
  * `200 OK`: `SourceRecord[]` ordered by `created_at desc`.
  * `400 Bad Request`: `{ "error": "..." }`

---

### `GET /records/by-contributor`
Searches non-draft records authored by guest users matching a display name (`guest_users.id::text = records.contributor_id` and `guest_users.display_name ilike '%' || $1 || '%'`).

* **Query Parameters:**
  | Parameter | Type | Required | Description |
  |---|---|---|---|
  | `displayName` | `string` | Required | Non-empty partial or full display name (case-insensitive) |
* **Validation Rules (Does not use Zod; what gets flagged as `400`):**
  * Missing `displayName` or whitespace-only string returns `400` with `{ "error": "Query parameter displayName is required." }`.
* **Usage:**
  ```bash
  curl "http://localhost:3001/records/by-contributor?displayName=Maite"
  ```
* **Responses:**
  * `200 OK`: `SourceRecord[]` ordered by `created_at desc`.
  * `400 Bad Request`: `{ "error": "Query parameter displayName is required." }`

---

### `GET /records/by-date`
Searches non-draft records by creation timestamp (`created_at`), capture timestamp (`captured_at`), or either.

* **Query Parameters:**
  | Parameter | Type | Required | Default | Description |
  |---|---|---|---|---|
  | `date` | `string` (`YYYY-MM-DD`) | Conditional (required if `from`/`to` omitted) | — | Matches `[dateT00:00:00.000Z, nextDayT00:00:00.000Z)` |
  | `from` | ISO date string | Conditional (required with `to` if `date` omitted) | — | Range start (`from <= to`) |
  | `to` | ISO date string | Conditional (required with `from` if `date` omitted) | — | Range end (exclusive) |
  | `field` | `'created' \| 'captured' \| 'either'` | Optional | `'either'` | Timestamp column(s) evaluated |
* **Validation Rules (Does not use Zod; what gets flagged as `400`):**
  * `field` set to any value other than `'created'`, `'captured'`, or `'either'`.
  * Providing neither `date` nor a complete `from` + `to` pair.
  * Malformed `date` (must parse cleanly as `YYYY-MM-DD`) or unparseable `from`/`to`.
  * Range where `from > to`.
* **Usage:**
  ```bash
  curl "http://localhost:3001/records/by-date?date=2026-12-02&field=created"
  curl "http://localhost:3001/records/by-date?from=1950-01-01T00:00:00Z&to=1960-01-01T00:00:00Z&field=captured"
  ```
* **Responses:**
  * `200 OK`: `SourceRecord[]` ordered by `created_at desc`.
  * `400 Bad Request`: `{ "error": "..." }`

---

### `GET /records/by-language`
Searches non-draft records matching a supported contract `languageCode`.

* **Query Parameters:**
  | Parameter | Zod Schema | Required | Allowed Values | Description |
  |---|---|---|---|---|
  | `language` | `languageCode` | Required | `'en'`, `'eu'`, `'es'`, `'fr'` | Supported ISO 639-1 code |
* **What Zod Validation Will Flag (`400`):**
  * Validated directly with `languageCode.safeParse(req.query.language)` (`z.enum(['en', 'eu', 'es', 'fr'])`).
  * Omitting `language`, passing an empty string, passing uppercase (`'EN'`), or passing any other language code returns `400 { "error": "language must be one of: en, eu, es, fr." }`.
* **Usage:**
  ```bash
  curl "http://localhost:3001/records/by-language?language=eu"
  ```
* **Responses:**
  * `200 OK`: `SourceRecord[]` ordered by `created_at desc`.
  * `400 Bad Request`: `{ "error": "language must be one of: en, eu, es, fr." }`

---

### `GET /records/:id`
Retrieves a single record by UUID path parameter.

* **Path Parameters:** `id` (`string`, UUID, Required)
* **Responses:**
  * `200 OK`: `SourceRecord`
  * `404 Not Found`: `{ "error": "Record not found." }` (including non-UUID `:id`)

---

### `POST /records/submit`
Validates an incoming record against `newSourceRecord` (`packages/contracts/src/model.ts`) and inserts it into `records` with a Postgres-generated UUID `id`.

* **Zod Schema:** `newSourceRecord = sourceRecordFields.omit({ id: true }).refine(...)`

#### Top-Level JSON Body Fields
| Field | Zod Type | Required | Default / Nullability | Description |
|---|---|---|---|---|
| `siteId` | `z.string()` | **Required** | Rejects `undefined`/`null` | Site UUID or slug |
| `contributorId` | `z.string()` | **Required** | Rejects `undefined`/`null` | Contributor / guest profile UUID |
| `note` | `z.string().optional()` | Optional *(Conditionally Required)* | Rejects `null`; **required (non-whitespace)** if `media` contains `'image'` | Caption/context about the artifact |
| `text` | `z.string().optional()` | Optional *(Conditionally Required)* | Rejects `null`; **required (non-whitespace)** if neither `media` nor `link` is present | Written record body |
| `language` | `languageCode.optional()` (`'en' \| 'eu' \| 'es' \| 'fr'`) | Optional *(Conditionally Required)* | Rejects `null`; **required by route** when `parent.role === 'translation'` | ISO language code |
| `capturedAt` | `z.string().optional()` | Optional | Rejects `null` | When the artifact/story originated |
| `capturedLocation` | `capturedLocation.optional()` | Optional | Rejects `null` | Where record was made (see nested table) |
| `submission` | `z.enum(['draft', 'submitted', 'processing', 'awaiting_context', 'published'])` | **Required** | Rejects `undefined`/`null` | Record lifecycle state |
| `media` | `z.array(mediaRef).nullish()` | Optional | `undefined` or `null` transforms to `[]` | Array of homogeneous `MediaRef` items |
| `link` | `linkSource.optional()` | Optional | Rejects `null`; mutually exclusive with non-empty `media` | Web page reference |
| `parent` | `recordParent.optional()` | Optional | Rejects `null` | Supporting record target (`transcript` / `translation` / `description`) |
| `collectionId` | `z.string().optional()` | Optional | Rejects `null` | Collection ID |
| `choices` | `recordChoices` (`z.object(...)`) | **Required** | Rejects `undefined`/`null` | Consent & privacy selections (see nested table) |
| `termsVersion` | `z.string()` | **Required** | Rejects `undefined`/`null` | Terms version string (e.g. `"provisional-0.2"`) |
| `createdAt` | `z.string()` | **Required** | Rejects `undefined`/`null` | Client creation timestamp |

#### Nested Object Schemas
* **`choices` (`recordChoices` — required object, all 5 keys required):**
  * `rightToShare`: **Required**, must be literal boolean `true` (`false` fails Zod).
  * `studentAccess`: **Required**, `boolean`.
  * `public`: **Required**, `'yes' | 'later' | 'no'`.
  * `location`: **Required**, `'keep' | 'distance_only' | 'remove'`.
  * `mentionsPeople`: **Required**, `'no' | 'living' | 'died' | 'not_sure'`.
* **`capturedLocation` (optional object):**
  * `coordinates`: **Required** if `capturedLocation` is present, `[number, number]` (`[lng, lat]`).
  * `method`: **Required** if `capturedLocation` is present, `'placed' | 'geocoded' | 'embedded' | 'inherited'`.
  * `accuracyMeters`: **Optional** `number` (rejects `null`).
* **`link` (`linkSource` — optional object):**
  * `url`: **Required** if `link` is present, `z.string().url()` (must be a valid URL string).
  * `preview`: **Optional** object (`linkPreview`). If present, **both** `title` (`z.string().min(1)`) and `summary` (`z.string().min(1)`) are required non-empty strings.
  * `seenAt`: **Optional** `string` (rejects `null`).
* **`parent` (`recordParent` — optional object):**
  * `role`: **Required** if `parent` is present, `'transcript' | 'translation' | 'description'`.
  * `recordId`: **Optional** `string` (XOR with `claimId`).
  * `claimId`: **Optional** `string` (XOR with `recordId`).
  * `window`: **Optional** `timeWindow` object (`{ start: number >= 0, end: number >= 0 }`).
  * `method`: **Optional** `'human' | 'machine' | 'machine_corrected'`.
* **`media[]` (`mediaRef`):** See full `mediaRef` schema in [`POST /records/photo/upload`](#post-recordsphotoupload).

#### What Zod Validation Will Flag (`400 { "error": flattened }`)
1. **Cross-field record `.refine()` rules (reported in `formErrors`):**
   * **Empty record (`hasContent`):** Must provide at least one of non-empty `media`, non-whitespace `text`, or `link`. Sending only `note` fails with:
     `"A record needs media, text or a link. A note on its own is a caption with nothing to caption."`
   * **Mixed media kinds (`oneKind`):** Every item in `media` must have the exact same `kind`:
     `"One record is one artifact, so every file in its media is the same kind. Files of different kinds are different records."`
   * **Image missing caption (`imageHasNote`):** If any `media` item has `kind === 'image'`, `note` must be non-empty after `.trim()`:
     `"An image record needs a note saying what it shows."`
   * **Link + media conflict (`linkStandsAlone`):** Cannot include `link` when `media.length > 0`:
     `"A web page is its own record, so a record with a link has no media files."`
2. **Nested `.refine()` rules (reported under `fieldErrors.parent`):**
   * **Target XOR (`recordParent`):** Setting both `recordId` and `claimId`, or neither:
     `"A supporting record points at one record or one claim."`
   * **Window without record (`recordParent`):** Setting `window` when `recordId` is omitted (e.g., pointing only at `claimId`):
     `"A time window is a stretch of a recording, so it needs a record to point at."`
   * **Invalid time range (`timeWindow`):** `start < 0`, `end < 0`, or `start >= end`:
     `"A time window has to start before it ends."`
3. **Field-level type, enum, and `null` rejections (reported in `fieldErrors`):**
   * `choices.rightToShare` set to `false` (must literally be `true`).
   * Invalid enum values for `submission`, `language`, `choices.*`, `capturedLocation.method`, `parent.role`, `parent.method`, or `media[].kind`/`processing`.
   * Invalid URL in `link.url`, or empty `""` for `link.preview.title` / `link.preview.summary`.
   * Explicit `null` passed for any `.optional()` field other than `media` (e.g., `note: null`, `language: null`, `link: null`, `parent: null`).
   * *(Note: `id` is omitted from `newSourceRecord`; if supplied by the client, Zod strips it and Postgres generates a fresh UUID.)*

#### Additional Route-Level Validation (`records.ts`, after Zod passes → `400`)
* When `parent?.role === 'translation'`:
  * `language` **must** be present (rejected with `400` even though `language` is `.optional()` in `newSourceRecord`).
  * If `parent.recordId` is set, it must be a valid UUID pointing to an existing row in `records` (otherwise `400`).

* **Usage:**
  ```bash
  curl -X POST http://localhost:3001/records/submit \
    -H "content-type: application/json" \
    -d '{
      "siteId": "11111111-1111-4111-8111-111111111111",
      "contributorId": "33333333-3333-4333-8333-333333333333",
      "text": "My grandfather worked at the freight depot.",
      "language": "en",
      "submission": "submitted",
      "media": [],
      "choices": {
        "rightToShare": true,
        "studentAccess": true,
        "public": "yes",
        "location": "remove",
        "mentionsPeople": "not_sure"
      },
      "termsVersion": "provisional-0.2",
      "createdAt": "2026-12-02T14:00:00.000Z"
    }'
  ```
* **Responses:**
  * `201 Created`: Stored `SourceRecord` JSON.
  * `400 Bad Request`: Zod `flatten()` error or route-level translation validation failure.

---

### 4.1 Records Media Subroutes

#### Photo Subroute (`/records/photo`) — [`src/api-routes/records-photo.ts`](src/api-routes/records-photo.ts)
* **`GET /records/photo/health`** → `200 OK` `{ "ok": true }`
* **`POST /records/photo/upload`**:
  * Validates JSON body against `mediaRef` (`packages/contracts/src/model.ts`) and inserts into `image_records`.
  * **JSON Body (`mediaRef`):**
    | Field | Zod Type | Required | Description |
    |---|---|---|---|
    | `id` | `z.string()` | **Required** | Media reference ID (UUID) |
    | `recordId` | `z.string()` | **Required** | Parent record ID (UUID) |
    | `kind` | `z.enum(['audio', 'video', 'image', 'document', 'text'])` | **Required** | Media kind |
    | `storageKey` | `z.string()` | **Required** | Object storage key |
    | `contentType` | `z.string()` | **Required** | Inspected MIME type (e.g. `image/jpeg`) |
    | `byteSize` | `z.number()` | **Required** | File byte size (JSON number) |
    | `checksum` | `z.string().optional()` | Optional | SHA-256 hex checksum (rejects `null`) |
    | `originalFilename` | `z.string().optional()` | Optional | Original file name (rejects `null`) |
    | `processing` | `z.enum(['uploaded', 'processing', 'ready', 'failed'])` | **Required** | Processing state |
    | `processingError` | `z.string().optional()` | Optional | Error reason if failed (rejects `null`) |
    | `durationSeconds` | `z.number().optional()` | Optional | Media duration in seconds (rejects `null`) |
    | `width` | `z.number().optional()` | Optional | Image/video width in pixels (rejects `null`) |
    | `height` | `z.number().optional()` | Optional | Image/video height in pixels (rejects `null`) |
    | `capturedAt` | `z.string().optional()` | Optional | EXIF/embedded capture timestamp (rejects `null`) |
    | `derivatives` | `z.array(mediaDerivative)` | **Required** | Array of derivative objects (`[]` allowed) |
    | `createdAt` | `z.string()` | **Required** | ISO creation timestamp |
  * **Nested `derivatives[]` (`mediaDerivative`):**
    * `kind`: **Required**, `'thumbnail' | 'waveform' | 'transcode' | 'text_extract'`
    * `storageKey`: **Required**, `string`
    * `contentType`: **Required**, `string`
    * `byteSize`: **Optional**, `number` (rejects `null`)
  * **What Zod Validation Will Flag (`400 { "error": flattened }`):**
    * Omitting or sending `null` for any required field (`id`, `recordId`, `kind`, `storageKey`, `contentType`, `byteSize`, `processing`, `derivatives`, `createdAt`).
    * Sending `null` (instead of omitting) for optional fields (`checksum`, `originalFilename`, `processingError`, `durationSeconds`, `width`, `height`, `capturedAt`, `derivatives[].byteSize`).
    * Non-numeric values (including numeric strings or `NaN`) for `byteSize`, `durationSeconds`, `width`, `height`, or `derivatives[].byteSize`.
    * Invalid enum values for `kind`, `processing`, or `derivatives[].kind`.
    * Invalid `derivatives` item missing `kind`, `storageKey`, or `contentType`.
  * **Responses:** `201 Created` (inserted `image_records` row) or `400 Bad Request` (`{ "error": flattened }`).

#### Audio Subroute (`/records/audio`) — [`src/api-routes/records-audio.ts`](src/api-routes/records-audio.ts)
* **`GET /records/audio/health`** → `200 OK` `{ "ok": true }` *(upload endpoints pending)*

#### Video Subroute (`/records/video`) — [`src/api-routes/records-video.ts`](src/api-routes/records-video.ts)
* **`GET /records/video/health`** → `200 OK` `{ "ok": true }` *(upload endpoints pending)*

---

## 5. Users & Guest Profiles (`/users` & `/users/guests`)

Defined in [`src/api-routes/users.ts`](src/api-routes/users.ts) and [`src/api-routes/users-guests.ts`](src/api-routes/users-guests.ts), backed by [`migrations/015_guest_users.sql`](migrations/015_guest_users.sql) and modeled after `contributor` in `packages/contracts/src/model.ts`.

**Lifecycle & Auto-Cleanup Rule:**
* Unfinished guest accounts (`completed_at is null`) created without a `displayName` are automatically purged **24 hours** after `joined_at` via a background cleanup timer (every 15 minutes) and inline before guest lookups/logins.
* **Token Transport:** Protected guest routes read `loginToken` from (in precedence order):
  1. `Authorization: Bearer <token>` header
  2. `x-guest-token: <token>` header
  3. JSON body field `loginToken`

### Standard `GuestSession` Response Shape
```json
{
  "contributor": {
    "id": "33333333-3333-4333-8333-333333333333",
    "displayName": "Maite Echeverria",
    "institution": "Boise Basque Center",
    "joinedAt": "2026-12-02T14:00:00.000Z",
    "fictional": false,
    "verification": "guest",
    "termsAcceptedVersion": "provisional-0.2"
  },
  "tokenCreatedAt": "2026-12-02T14:00:00.000Z",
  "completed": true,
  "completedAt": "2026-12-02T14:02:00.000Z",
  "loginToken": "<64-char hex token — only returned on POST / and POST /:id/token>"
}
```

---

### `GET /users/health`
Health check for the top-level users router.

* **Parameters:** None
* **Responses:** `200 OK` → `{ "ok": true }`

---

### `GET /users/guests/health`
Health check for the guest users subrouter.

* **Parameters:** None
* **Responses:** `200 OK` → `{ "ok": true }`

---

### `POST /users/guests`
Creates a new guest profile, issuing a Postgres-generated UUID `id`, a 64-character hex `loginToken`, `tokenCreatedAt`, and `joinedAt`.
* If `displayName` is omitted or trims to blank, creates a **pending** account (`completed: false`) subject to 24-hour auto-deletion.
* If a non-empty `displayName` is provided, immediately marks the account complete (`completed: true`).

* **Zod Schema:** `guestProfileInputSchema = contributor.pick({ displayName: true, institution: true, termsAcceptedVersion: true }).partial()`
* **JSON Body (body optional `req.body ?? {}`; all 3 fields optional):**
  | Field | Zod Type | Required | Normalization | Description |
  |---|---|---|---|---|
  | `displayName` | `z.string().optional()` | Optional | Trimmed; empty string stored as `null` | Contributor display name |
  | `institution` | `z.string().optional()` | Optional | Trimmed; empty string stored as `null` | Optional affiliation (e.g. `"County Historical Society"`) |
  | `termsAcceptedVersion` | `z.string().optional()` | Optional | Trimmed; empty string stored as `null` | Terms version accepted (e.g. `"provisional-0.2"`) |
* **What Zod Validation Will Flag (`400 { "error": flattened }`):**
  * Sending non-string values—including explicit `null`, numbers, booleans, arrays, or objects—for `displayName`, `institution`, or `termsAcceptedVersion`.
  * Sending a non-object JSON payload (e.g., `[1, 2]` or `"string"`).
  * *(Empty strings `""` pass Zod here and are normalized to `null` by the route handler, creating a pending profile without failing.)*
  * *(Unrecognized fields are stripped by Zod.)*
* **Usage:**
  ```bash
  curl -X POST http://localhost:3001/users/guests \
    -H "content-type: application/json" \
    -d '{}'
  ```
* **Responses:**
  * `201 Created`: `GuestSession` JSON including `loginToken`.
  * `400 Bad Request`: Zod `flatten()` error object.
  * `500 Internal Server Error`: `{ "error": "Failed to create guest profile." }`

---

### `POST /users/guests/login`
Authenticates an existing browser-stored `loginToken`, purges expired pending accounts, and returns the `GuestSession` (omitting `loginToken`).

* **Token Input (Required via one of):** `Authorization: Bearer <token>`, `x-guest-token` header, or JSON body `{ "loginToken": "<token>" }`. *(Does not use Zod.)*
* **Usage:**
  ```bash
  curl -X POST http://localhost:3001/users/guests/login \
    -H "content-type: application/json" \
    -d '{ "loginToken": "<token>" }'
  ```
* **Responses:**
  * `200 OK`: `GuestSession` JSON (`loginToken` omitted).
  * `401 Unauthorized`: Missing, invalid, or expired token.

---

### `GET /users/guests/me`
Verifies the current session using a `Bearer` or `x-guest-token` header and returns the `GuestSession` (omitting `loginToken`).

* **Headers (Required):** `Authorization: Bearer <token>` or `x-guest-token: <token>`
* **Responses:**
  * `200 OK`: `GuestSession` JSON (`loginToken` omitted).
  * `401 Unauthorized`: Missing, invalid, or expired token.

---

### `GET /users/guests/:id`
Public contributor lookup by UUID. Never exposes `loginToken`.

* **Path Parameters:** `id` (`string`, UUID, Required)
* **Responses:**
  * `200 OK`: Public `Contributor` JSON (`{ id, displayName, institution?, joinedAt, fictional, verification, termsAcceptedVersion? }`).
  * `404 Not Found`: `{ "error": "Guest user not found." }` (when non-UUID, missing, or expired pending account).

---

### `PATCH /users/guests/:id` & `PUT /users/guests/:id`
Completes onboarding or updates profile metadata for a guest user. Requires a valid matching `loginToken` (verified via constant-time `timingSafeEqual`). Sets `completed_at` if not already set.

* **Zod Schema:** `guestProfileInputSchema = contributor.pick({ displayName: true, institution: true, termsAcceptedVersion: true }).partial()`
* **Path Parameters:** `id` (`string`, UUID, Required)
* **Auth (Required):** `Authorization: Bearer <token>`, `x-guest-token` header, or JSON body `loginToken`
* **JSON Body (all fields `.optional()` in Zod; `displayName` conditionally required by handler):**
  | Field | Zod Type | Required | Description |
  |---|---|---|---|
  | `displayName` | `z.string().optional()` | Optional in Zod; **required non-empty** if profile doesn't already have one | Contributor display name |
  | `institution` | `z.string().optional()` | Optional | Optional affiliation (`""` clears/stores `null`) |
  | `termsAcceptedVersion` | `z.string().optional()` | Optional | e.g. `"provisional-0.2"` |
  | `loginToken` | *(read outside Zod)* | Optional if sent in auth header | Alternative transport for the guest token |
* **What Zod vs. Handler Validation Will Flag (`400`):**
  * **Zod flags (`400 { "error": flattened }`):** Passing non-string values (including explicit `null`, numbers, booleans, arrays, objects) for `displayName`, `institution`, or `termsAcceptedVersion`, or sending a non-object JSON body.
  * **Handler flags (`400` after Zod):** Trims all three string fields and converts `""` to `null`. If the effective `displayName` (incoming value, or existing DB `displayName` when `displayName` is omitted) is blank/`null`, rejects with `{ "error": "A display name is required to complete your guest profile." }`.
* **Usage:**
  ```bash
  curl -X PATCH http://localhost:3001/users/guests/<uuid> \
    -H "content-type: application/json" \
    -H "authorization: Bearer <token>" \
    -d '{
      "displayName": "Maite Echeverria",
      "institution": "Boise Basque Center",
      "termsAcceptedVersion": "provisional-0.2"
    }'
  ```
* **Responses:**
  * `200 OK`: Updated `GuestSession` JSON (`completed: true`, `loginToken` omitted).
  * `400 Bad Request`: Zod `flatten()` error or `{ "error": "A display name is required to complete your guest profile." }`.
  * `401 Unauthorized`: Missing `loginToken`.
  * `403 Forbidden`: `{ "error": "Invalid login token for this guest profile." }`
  * `404 Not Found`: `{ "error": "Guest user not found." }`
  * `500 Internal Server Error`: `{ "error": "Failed to update guest profile." }`

---

### `POST /users/guests/:id/token`
Rotates a guest profile's `loginToken` and resets `tokenCreatedAt` to `now()`. Requires the current valid `loginToken`.

* **Path Parameters:** `id` (`string`, UUID, Required)
* **Auth (Required):** `Authorization: Bearer <token>`, `x-guest-token` header, or JSON body `{ "loginToken": "<token>" }`
* **Responses:**
  * `200 OK`: `GuestSession` JSON containing the newly rotated `loginToken`.
  * `401 Unauthorized`: Missing `loginToken`.
  * `403 Forbidden`: Invalid `loginToken`.
  * `404 Not Found`: `{ "error": "Guest user not found." }`
  * `500 Internal Server Error`: `{ "error": "Failed to rotate login token." }`

---

### `DELETE /users/guests/:id`
Deletes a guest profile by UUID. Requires the matching `loginToken`.

* **Path Parameters:** `id` (`string`, UUID, Required)
* **Auth (Required):** `Authorization: Bearer <token>`, `x-guest-token` header, or JSON body `{ "loginToken": "<token>" }`
* **Responses:**
  * `200 OK`: `{ "ok": true, "deletedId": "<uuid>" }`
  * `401 Unauthorized`: Missing `loginToken`.
  * `403 Forbidden`: Invalid `loginToken`.
  * `404 Not Found`: `{ "error": "Guest user not found." }`
