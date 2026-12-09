/**
 * Sends the content layer's screens' API calls to `SAGAS_CAPTURE_API` (P9).
 *
 * Their screens make their API clients once, with `/api` as the address
 * (`apps/capture-web/src/api`), because their Vite server forwards `/api` to
 * their Express API. In this site `/api` belongs to Next.js, and `/api/sites`
 * is already ours, so their calls would reach the wrong routes. Until their
 * screens take an address (asked on their release pull request), the
 * contributing page routes every same-origin call under `/api/` to the
 * content layer's API while their screens are open, and nothing else.
 */

/**
 * Where a call their screens make should go, as a full address: `api` plus the
 * rest of the path after `/api`, with the query. `undefined` means leave the
 * call alone: another origin, a path outside `/api/`, or one of this site's
 * mocks, which is already an address the site chose.
 */
export function toCaptureApi(url: string, api: string, origin: string): string | undefined {
  const parsed = new URL(url, origin);
  if (parsed.origin !== origin) return undefined;
  if (!parsed.pathname.startsWith('/api/') || parsed.pathname.startsWith('/api/mock/')) return undefined;
  return new URL(`${api}${parsed.pathname.slice('/api'.length)}${parsed.search}`, origin).href;
}

/**
 * Wraps `fetch` so calls under `/api/` go to `api`, and returns the function
 * that puts the original back. Only one contributing page is open at a time.
 */
export function routeCaptureCalls(api: string): () => void {
  const original = globalThis.fetch;
  const routed: typeof fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const target = toCaptureApi(url, api, globalThis.location.origin);
    if (target === undefined) return original(input, init);
    return original(input instanceof Request ? new Request(target, input) : target, init);
  };
  globalThis.fetch = routed;
  return () => {
    if (globalThis.fetch === routed) globalThis.fetch = original;
  };
}
