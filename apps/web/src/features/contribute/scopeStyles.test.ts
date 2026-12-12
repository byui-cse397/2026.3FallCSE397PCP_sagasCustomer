import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { describe, expect, it } from 'vitest';

import scopeContribute from '../../../postcss-scope-contribute.cjs';

const CSS = ':root { --ink: #141414 } body { padding: 2rem } main, h1 { margin: 0 } .story-list a:hover { color: red } @keyframes spin { from { opacity: 0 } }';

async function process(from: string): Promise<string> {
  const result = await postcss([scopeContribute()]).process(CSS, { from });
  return result.css;
}

const THEIR_SOURCE = fileURLToPath(new URL('../../../../capture-web/src/', import.meta.url));
const SITE_TAILWIND = fileURLToPath(new URL('../../../tailwind.config.ts', import.meta.url));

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

  // Their stylesheet is Tailwind, built here with the site's Tailwind config,
  // which drops a `@layer components` class unless the files it scans name it.
  it('keep every component class their screens use', async () => {
    const file = path.join(THEIR_SOURCE, 'app/globals.css');
    const source = await readFile(file, 'utf8');

    const components = new Set<string>();
    postcss.parse(source).walkAtRules('layer', (layer) => {
      if (layer.params !== 'components') return;
      layer.walkRules((rule) => {
        for (const [, name] of rule.selector.matchAll(/\.([\w-]+)/g)) if (name) components.add(name);
      });
    });

    const files = (await readdir(THEIR_SOURCE, { recursive: true })).filter(
      (name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name),
    );
    const screens = (await Promise.all(files.map((name) => readFile(path.join(THEIR_SOURCE, name), 'utf8')))).join('\n');
    const named = (name: string) => new RegExp(`(^|[^\\w-])${name}($|[^\\w-])`);
    const used = [...components].filter((name) => named(name).test(screens));
    expect(used.length).toBeGreaterThan(0);

    const result = await postcss([tailwindcss(SITE_TAILWIND), scopeContribute()]).process(source, { from: file });
    const missing = used.filter((name) => !new RegExp(`\\.sagas-contribute [^{]*\\.${name}(?![\\w-])`).test(result.css));
    expect(missing).toEqual([]);
  });
});
