import { createCaptureMock, createGraphMock } from '@sagas/mock-apis';

import { MOCK_CAPTURE_API, MOCK_GRAPH_API } from './layer-addresses';

/**
 * The shared mocks of the other two layers' APIs (`packages/mock-apis`), as
 * this site runs them (Da12). The route in
 * `src/app/api/mock/[layer]/[[...path]]/route.ts` serves them to the browser,
 * and `callLayerApi()` in `layer-apis.ts` calls them directly from server code.
 *
 * Each mock keeps what it's sent in memory, and nothing promises that memory is
 * shared. Next.js gives pages and route handlers their own copies of this
 * module, so a place POSTed through the route isn't there for a page reading
 * through `callLayerApi()`, and the reverse (checked under `next start` and in
 * a local Worker, 25 November 2026). A restart, or another running copy of the
 * Worker, starts fresh as well. Every copy starts with the same fixture places
 * and records, so build on those, and treat a write's own response as the only
 * answer it gets. Nothing a mock makes up reaches a database.
 */

export type { Layer } from './layer-addresses';
export { MOCK_CAPTURE_API, MOCK_GRAPH_API };

/**
 * Where the site serves the fixtures' media files itself. On Workers the
 * capture mock can't read files, so it shows placeholders unless its links
 * point at a copy. `fixture-media.mjs` copies the files into `public` under
 * this name when Next.js starts.
 */
export const FIXTURE_MEDIA = '/fixture-media';

export const mocks = {
  capture: createCaptureMock({ basePath: MOCK_CAPTURE_API, mediaBaseUrl: FIXTURE_MEDIA }),
  graph: createGraphMock({ basePath: MOCK_GRAPH_API }),
};
