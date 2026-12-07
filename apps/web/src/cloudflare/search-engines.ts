/**
 * Whether search engines may index a deployment, and the header that tells
 * them not to.
 *
 * The preview at `test.sagasproject.org` (P6, P7) shows fixture data, with
 * invented contributors and claims, so search engines skip it. The Worker's
 * entry (`worker.ts`) adds `X-Robots-Tag: noindex` to every response it
 * gives unless the deployment's Wrangler configuration sets
 * `SAGAS_SEARCH_ENGINES` to `index`.
 *
 * Unset, or any other value, means skip, so a deployment that forgets the
 * setting stays out of search results, the same way `/dev` stays off when
 * `SAGAS_DEV_SANDBOX` is forgotten. A site that wants to be found sets
 * `index` on purpose.
 *
 * The header, not a `robots.txt` that disallows everything: a crawler that
 * isn't allowed to fetch a page never sees its `noindex`, and can still list
 * the bare address if another site links to it.
 *
 * Files the Worker never handles (the static assets under `_next/static/` and
 * `public/`) don't get the header. They aren't pages.
 *
 * `next dev` and `next start` don't use the Worker's entry, so local work is
 * unaffected.
 */

/** The setting's name in the Wrangler configuration's `vars`. */
export const SEARCH_ENGINES_SETTING = 'SAGAS_SEARCH_ENGINES';

/** Whether this deployment asks search engines to skip it. */
export function searchEnginesSkip(env: Readonly<Record<string, unknown>>): boolean {
  return env[SEARCH_ENGINES_SETTING] !== 'index';
}

/** The same response, with `X-Robots-Tag: noindex` added. */
export function withNoindex(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
