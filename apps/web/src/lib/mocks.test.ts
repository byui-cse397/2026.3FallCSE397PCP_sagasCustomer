import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

import { copyFixtureMedia } from '../../fixture-media.mjs';
import { FIXTURE_MEDIA, MOCK_CAPTURE_API, mocks } from './mocks';

const copy = mkdtempSync(join(tmpdir(), 'fixture-media-'));
copyFixtureMedia(copy);
afterAll(() => rmSync(copy, { recursive: true, force: true }));

async function get<T>(path: string): Promise<T> {
  const response = await mocks.capture(new Request(new URL(`${MOCK_CAPTURE_API}${path}`, 'http://site.test')));
  expect(response.status).toBe(200);
  return (await response.json()) as T;
}

/** Every photo the capture mock links to, across the fixture places. */
async function photoLinks(): Promise<string[]> {
  const nodes = await get<{ siteId: string }[]>('/map/nodes');
  const pages = await Promise.all(
    nodes.map(({ siteId }) =>
      get<{ records: { images: { url: string }[] }[] }>(`/sites/${encodeURIComponent(siteId)}/records`),
    ),
  );
  return pages.flatMap((page) => page.records.flatMap((record) => record.images.map((image) => image.url)));
}

describe("the capture mock's media", () => {
  it("links every fixture photo to the site's own copy, which has the file", async () => {
    const links = await photoLinks();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.startsWith(`${FIXTURE_MEDIA}/`)).toBe(true);
      expect(existsSync(join(copy, link.slice(FIXTURE_MEDIA.length)))).toBe(true);
    }
  });
});
