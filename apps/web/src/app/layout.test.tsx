import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import RootLayout from './layout';

function render() {
  return renderToStaticMarkup(RootLayout({ children: <main>Page content</main> }));
}

describe('root layout', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('makes contributor terms available from every app page', () => {
    const html = render();

    expect(html).toContain('href="/terms"');
    expect(html).toContain('Contributor terms');
  });

  it('links to the contributing screens where SAGAS_CONTRIBUTE is on', () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', 'on');
    vi.stubEnv('NODE_ENV', 'production');

    expect(render()).toContain('href="/contribute"');
  });

  it('leaves the link out where the setting is off', () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', 'off');

    const html = render();
    expect(html).not.toContain('href="/contribute"');
    expect(html).toContain('href="/terms"');
  });

  it("doesn't follow /dev's setting", () => {
    vi.stubEnv('SAGAS_DEV_SANDBOX', 'on');
    vi.stubEnv('SAGAS_CONTRIBUTE', 'off');

    expect(render()).not.toContain('href="/contribute"');
  });

  it('leaves the link out of a production build that leaves the setting unset', () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', undefined);
    vi.stubEnv('NODE_ENV', 'production');

    expect(render()).not.toContain('href="/contribute"');
  });
});
