import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { routeCaptureCalls, toCaptureApi } from './captureCalls';

const ORIGIN = 'https://test.sagasproject.org';
const MOCK = '/api/mock/capture';

describe('toCaptureApi', () => {
  it("sends their screens' calls to the content layer's API, keeping the path and query", () => {
    expect(toCaptureApi('/api/sites?q=depot', MOCK, ORIGIN)).toBe(`${ORIGIN}/api/mock/capture/sites?q=depot`);
    expect(toCaptureApi('/api/records/submit', MOCK, ORIGIN)).toBe(`${ORIGIN}/api/mock/capture/records/submit`);
    expect(toCaptureApi(`${ORIGIN}/api/map/nodes`, 'https://capture.example.org', ORIGIN)).toBe(
      'https://capture.example.org/map/nodes',
    );
  });

  it('leaves alone calls outside /api/, to the mocks, or to another origin', () => {
    expect(toCaptureApi('/fixture-media/rec-cs-photo/shopfront.jpg', MOCK, ORIGIN)).toBeUndefined();
    expect(toCaptureApi('/contribute/sites/x?_rsc=1', MOCK, ORIGIN)).toBeUndefined();
    expect(toCaptureApi('/api/mock/capture/sites', MOCK, ORIGIN)).toBeUndefined();
    expect(toCaptureApi('/apix/sites', MOCK, ORIGIN)).toBeUndefined();
    expect(toCaptureApi('https://api.mapbox.com/api/styles', MOCK, ORIGIN)).toBeUndefined();
  });
});

describe('routeCaptureCalls', () => {
  const calls: string[] = [];
  const original = vi.fn((input: RequestInfo | URL) => {
    calls.push(input instanceof Request ? input.url : String(input));
    return Promise.resolve(new Response('{}'));
  });

  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal('fetch', original);
    vi.stubGlobal('location', new URL(`${ORIGIN}/contribute`));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('routes calls while their screens are open, and puts fetch back after', async () => {
    const restore = routeCaptureCalls(MOCK);
    await fetch('/api/sites?q=depot', { method: 'POST' });
    await fetch(new Request(`${ORIGIN}/api/records/submit`, { method: 'POST' }));
    await fetch('/fixture-media/rec-cs-sign/sign.jpg');
    restore();
    await fetch('/api/sites');

    expect(calls).toEqual([
      `${ORIGIN}/api/mock/capture/sites?q=depot`,
      `${ORIGIN}/api/mock/capture/records/submit`,
      '/fixture-media/rec-cs-sign/sign.jpg',
      '/api/sites',
    ]);
    expect(globalThis.fetch).toBe(original);
  });
});
