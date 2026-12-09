import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import scopeContribute from '../../../postcss-scope-contribute.cjs';

const CSS = ':root { --ink: #141414 } body { padding: 2rem } main, h1 { margin: 0 } .story-list a:hover { color: red } @keyframes spin { from { opacity: 0 } }';

async function process(from: string): Promise<string> {
  const result = await postcss([scopeContribute()]).process(CSS, { from });
  return result.css;
}

describe("the content layer's stylesheets on the site", () => {
  it('apply only inside their screens, never to the page around them', async () => {
    const css = await process('/repo/apps/capture-web/src/app/globals.css');
    expect(css).toContain('.sagas-contribute { --ink: #141414 }');
    expect(css).toContain('.sagas-contribute { padding: 2rem }');
    expect(css).toContain('.sagas-contribute main, .sagas-contribute h1 { margin: 0 }');
    expect(css).toContain('.sagas-contribute .story-list a:hover { color: red }');
    expect(css).toContain('from { opacity: 0 }');
    expect(css).not.toMatch(/(^|\}\s*)(body|:root|main)\b/);
  });

  it("leave the site's own stylesheets as they are", async () => {
    expect(await process('/repo/apps/web/src/app/globals.css')).toBe(CSS);
  });
});
