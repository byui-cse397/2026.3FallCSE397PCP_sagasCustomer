import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Copies the fixtures' media files into the site's static files.
 *
 * The fixtures have real photos, recordings and documents behind their media,
 * in `packages/fixtures/media/records`. The capture mock serves them under
 * Node, but on Workers it can't read files and shows placeholders. So
 * `next.config.mjs` calls this every time Next.js starts (dev, build, start),
 * and `src/lib/mocks.ts` points the mock's media links at the copy
 * (`FIXTURE_MEDIA`, `/fixture-media`). The sponsor asked for this on #11
 * (7 December 2026).
 *
 * The copy isn't committed (`apps/web/.gitignore`), so the fixtures stay the
 * only source and an upstream change reaches the site on the next build.
 */

const source = fileURLToPath(new URL('../../packages/fixtures/media/records', import.meta.url));

/** Served at `/fixture-media`, the `FIXTURE_MEDIA` in `src/lib/mocks.ts`. */
const publicCopy = fileURLToPath(new URL('./public/fixture-media', import.meta.url));

/** Replaces the copy with the fixtures' current files. */
export function copyFixtureMedia(destination = publicCopy) {
  rmSync(destination, { recursive: true, force: true });
  cpSync(source, destination, { recursive: true });
}
