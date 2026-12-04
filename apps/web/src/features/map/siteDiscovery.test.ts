import { expect, it } from 'vitest';

import { siteHref } from './siteDiscovery';

it('encodes a site slug as one path segment', () => {
  expect(siteHref({ slug: 'some site/é?' })).toBe('/sites/some%20site%2F%C3%A9%3F');
});
