/**
 * Where the site finds the other two layers' APIs (Da12).
 *
 * Each address is a setting:
 *
 * - `SAGAS_CAPTURE_API` is the content layer's API.
 * - `SAGAS_GRAPH_API` is the intelligence layer's API.
 *
 * Unset or empty, each one points at the mock this site mounts (`mocks.ts`),
 * so no page waits on another layer. When the sponsor merges a
 * layer's release, that layer's setting changes to its real API, and changes
 * back to the mock if the real one has a problem. A person makes that switch,
 * on purpose. Nothing here falls back to a mock when a call fails, because a
 * reader could then see invented places as if they were real ones
 * (`packages/mock-apis/README.md`).
 *
 * The settings are read on the server, so they belong to the deployment, like
 * `SAGAS_DEV_SANDBOX`. There are two ways to use them:
 *
 * - **Server code** calls `callLayerApi('capture', '/sites?q=depot')`.
 * - **Browser code** gets `captureApi()` or `graphApi()` from a server
 *   component, as a prop, and fetches `${address}/sites`. The browser doesn't
 *   have the settings, so reading them there would quietly use the mock even
 *   after the switch.
 *
 * Server code never fetches `${captureApi()}/…` itself. The default address is
 * relative (`/api/mock/capture`), which a browser resolves against the page
 * but the server has nothing to resolve it against.
 *
 * The addresses themselves live in `layer-addresses.ts`, which doesn't load
 * the mocks. A page that only hands an address to browser code imports it from
 * there, so the mocks and their fixtures stay out of that page (P9).
 */

import type { Layer } from './layer-addresses';
import { captureApi, graphApi, MOCK_CAPTURE_API, MOCK_GRAPH_API } from './layer-addresses';
import { mocks } from './mocks';

export { captureApi, graphApi, MOCK_CAPTURE_API, MOCK_GRAPH_API };
export type { Layer };

/**
 * Calls another layer's API from server code. `path` starts with a slash and
 * can carry a query: `/sites?q=depot`.
 *
 * While the setting points at the mock, the call goes straight to the mock in
 * this process, with no network and no address of the site's own to know.
 * Otherwise it's an ordinary `fetch` to the real API. Whatever the real API
 * answers comes back as it is, and a call that fails throws. Neither one ever
 * tries the mock instead.
 */
export async function callLayerApi(layer: Layer, path: string, init?: RequestInit): Promise<Response> {
  if (!path.startsWith('/')) throw new Error(`An API path starts with a slash: '/${path}', not '${path}'.`);

  const mock = layer === 'capture' ? MOCK_CAPTURE_API : MOCK_GRAPH_API;
  const base = layer === 'capture' ? captureApi() : graphApi();

  if (base === mock) {
    // The mock only reads the path, so any origin does to make the URL whole.
    return mocks[layer](new Request(new URL(`${base}${path}`, 'http://mock.invalid'), init));
  }
  return fetch(new URL(`${base}${path}`), init);
}
