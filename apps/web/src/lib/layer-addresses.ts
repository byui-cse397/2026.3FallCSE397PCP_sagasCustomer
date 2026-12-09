/**
 * The addresses of the other two layers' APIs (Da12). `layer-apis.ts` says
 * how to use them and calls them from server code; these are apart from it so
 * a page that only needs an address doesn't load the mocks too.
 */

export type Layer = 'capture' | 'graph';

/** Where the site mounts each mock (`mocks.ts`), and so the address each setting has by default. */
export const MOCK_CAPTURE_API = '/api/mock/capture';
export const MOCK_GRAPH_API = '/api/mock/graph';

/** The content layer's API, for browser code: `SAGAS_CAPTURE_API`, or the mock. */
export function captureApi(): string {
  return address('SAGAS_CAPTURE_API', process.env.SAGAS_CAPTURE_API, MOCK_CAPTURE_API);
}

/** The intelligence layer's API, for browser code: `SAGAS_GRAPH_API`, or the mock. */
export function graphApi(): string {
  return address('SAGAS_GRAPH_API', process.env.SAGAS_GRAPH_API, MOCK_GRAPH_API);
}

/**
 * The address a setting names. It's either this site's mock or a full
 * `http(s)://` address. Anything else (another relative path, or a host with no
 * `https://`) throws, naming the setting, for browser and server code alike:
 * a browser would resolve it against the page, and the server can't resolve it
 * at all.
 */
function address(name: string, setting: string | undefined, mock: string): string {
  if ('window' in globalThis) {
    throw new Error(
      "The other layers' API addresses are read on the server. Pass the address to browser code as a prop.",
    );
  }
  // Empty or blank counts as unset, so a blank line in a config still means the
  // mock. This is checked before the slashes come off, so `/` isn't mistaken
  // for empty.
  const given = setting?.trim();
  if (!given) return mock;
  // A trailing slash would double up once a path is added.
  const chosen = given.replace(/\/+$/, '');
  if (chosen === mock) return mock;
  if (!URL.canParse(chosen) || !/^https?:$/.test(new URL(chosen).protocol)) {
    throw new Error(`${name} is '${given}'. It needs a full address, https://…, or this site's mock, ${mock}.`);
  }
  return chosen;
}
