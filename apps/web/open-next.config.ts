// Settings for the Cloudflare build (`opennextjs-cloudflare build`).
//
// Pages built ahead of time are served from the Worker's static assets. That
// cache is read-only: a page changes only on the next deploy, which suits
// fixture data. Nothing here needs another Cloudflare product (KV, R2, D1).
//
// Cache interception answers a request for a page that is already in that
// cache before the Next.js server starts, which saves CPU time on Workers
// Free. A page that isn't cached still goes through Next.js. It must stay off
// if the app ever uses partial prerendering (PPR). Measured with the P4 test
// Worker, before and after, on #34.
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
