import { describe, expect, it } from 'vitest';
import { searchEnginesSkip, withNoindex } from './search-engines';

describe('searchEnginesSkip', () => {
  it('skips search engines when the setting is unset, so a forgotten setting keeps the preview out', () => {
    expect(searchEnginesSkip({})).toBe(true);
  });

  it('skips them for the preview, and for any value other than index', () => {
    expect(searchEnginesSkip({ SAGAS_SEARCH_ENGINES: 'skip' })).toBe(true);
    expect(searchEnginesSkip({ SAGAS_SEARCH_ENGINES: '' })).toBe(true);
    expect(searchEnginesSkip({ SAGAS_SEARCH_ENGINES: 'Index' })).toBe(true);
    expect(searchEnginesSkip({ SAGAS_SEARCH_ENGINES: true })).toBe(true);
  });

  it('lets them index a deployment only when it says index', () => {
    expect(searchEnginesSkip({ SAGAS_SEARCH_ENGINES: 'index' })).toBe(false);
  });
});

describe('withNoindex', () => {
  it('tells search engines not to index the page, and changes nothing else', async () => {
    const original = new Response('<p>Hays Bakery</p>', {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 's-maxage=31536000' },
    });

    const response = withNoindex(original);

    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/html; charset=utf-8');
    expect(response.headers.get('Cache-Control')).toBe('s-maxage=31536000');
    expect(await response.text()).toBe('<p>Hays Bakery</p>');
  });

  it('keeps a not-found page a not-found page, and a redirect a redirect', () => {
    expect(withNoindex(new Response('Not found', { status: 404 })).status).toBe(404);

    const redirect = withNoindex(new Response(null, { status: 307, headers: { Location: '/sites/hays-bakery' } }));
    expect(redirect.status).toBe(307);
    expect(redirect.headers.get('Location')).toBe('/sites/hays-bakery');
    expect(redirect.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('replaces any X-Robots-Tag the app set, rather than sending two', () => {
    const response = withNoindex(new Response('ok', { headers: { 'X-Robots-Tag': 'all' } }));
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
  });
});
