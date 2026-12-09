# 0004 · Address and place search

**Date:** 19 November 2026 · **Workstream:** Map and discovery · **Story:** B2 (#11)
**Status:** Approved by Stanton in #67

## Current implementation

The map currently uses the Mapbox Search Box API:

- `GET https://api.mapbox.com/search/searchbox/v1/suggest?q=...&session_token=...&access_token=...`
  supplies interactive address/place suggestions.
- `GET https://api.mapbox.com/search/searchbox/v1/retrieve/{mapbox_id}?session_token=...&access_token=...`
  supplies the selected feature and coordinates.

The implementation uses a UUIDv4 session token, groups `/suggest` calls with
the matching `/retrieve`, and keeps the session separate for each concurrent
search.

Official Mapbox sources, reviewed 19 November 2026:

- [Search Box API endpoints and interactive search](https://docs.mapbox.com/api/search/search-box/)
- [Search Box API session billing and limits](https://docs.mapbox.com/api/search/search-box/#session-billing)
- [Mapbox Search pricing](https://www.mapbox.com/pricing#search)
- [Geocoding API temporary/permanent storage](https://docs.mapbox.com/api/search/geocoding/#storing-geocoding-results)
- [Mapbox Terms of Service](https://www.mapbox.com/legal/tos)

## Costs and session rules

The [Search Box API reference](https://docs.mapbox.com/api/search/search-box/#session-billing)
ends a session after one matching `/retrieve`, 180 seconds without a
`/retrieve`, or 50 successive `/suggest` calls.

The app uses the shorter inactivity limit of 120 seconds, measured from
the latest `/suggest`. A selection after the 50th `/suggest` still uses the
same token for `/retrieve`. A 51st `/suggest` starts a new session.
Concurrent sessions use distinct tokens.

The [Mapbox pricing page](https://www.mapbox.com/pricing#search), checked on
3 December 2026, lists 500 free sessions per month at the introductory
pay-as-you-go rate, then $3.00 per 1,000 sessions through 100,000 sessions.
The sponsor approved free-tier use in #67.

Search Box API `/category`, `/reverse`, and `/forward` are billed per request.
The current implementation uses the interactive session endpoints.

## Retention and storage

Search Box API restrictions say returned data is available only for temporary
use; the implementation does not persist search responses or cache query
results. It keeps only short-lived in-browser state needed to show suggestions
and drop the selected pin.

Mapbox also distinguishes Temporary and Permanent Geocoding API results:
Temporary results cannot be cached, while Permanent results may be cached and
stored indefinitely, subject to a valid card or enterprise contract and
personal/business use restrictions. Search Box API is not identical to
Permanent Geocoding, so this distinction must not be used to grant blanket
storage rights.

## Alternative comparison

Temporary Geocoding v6 (`/search/geocode/v6/forward`) is suitable for a
stand-alone lookup or one-off address search, but it is not the API's
session-based interactive autocomplete flow. It supports `autocomplete=true`
and counts each autocomplete keystroke as a request. The current pricing page
lists 100,000 free temporary geocoding requests per month, then $0.75 per
1,000 through 500,000, $0.60 through 1,000,000, and $0.45 through 5,000,000.
Temporary results cannot be cached.

## Decision

Keep Search Box `/suggest` and `/retrieve` for transient general geographic
search on the free tier. Search results move the map and use a square marker.
The archive name filter remains independent. Each teammate uses their own
token. Stanton will supply his token when the feature moves upstream.
Provider responses and the camera they produce are excluded from saved
return-to-map state. Approved in [#67](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67).

The suggest request sends the same Boise bounding box used by the map. The app
checks retrieved coordinates against that box before showing the result. After
geographic search, Back to map uses the camera from before the first result.
