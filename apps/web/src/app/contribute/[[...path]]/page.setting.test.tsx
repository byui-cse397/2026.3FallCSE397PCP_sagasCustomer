import type * as NextServer from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Records whether a request got as far as the content layer's screens. A
// vi.doMock factory runs when its module is first imported after
// vi.resetModules(), so a flag that stays false means nothing rendered them.
const loaded = { screens: false };

function watchScreens() {
  loaded.screens = false;
  // Outside a request, `connection()` throws. Here it stands for the request
  // arriving, which is when the page reads the setting.
  vi.doMock('next/server', async (importOriginal) => ({
    ...(await importOriginal<typeof NextServer>()),
    connection: () => Promise.resolve(),
  }));
  vi.doMock('@/features/contribute/ContributeScreens', () => {
    loaded.screens = true;
    return { ContributeScreens: ({ api }: { api: string }) => <div data-api={api}>screens</div> };
  });
}

async function requestContributePage() {
  const { default: ContributePage } = await import('./page');
  return ContributePage();
}

/** The digest Next.js gives the error a page throws, such as `notFound()`'s 404. */
async function refusal(request: Promise<unknown>): Promise<string> {
  try {
    await request;
    return 'rendered';
  } catch (error) {
    return typeof error === 'object' && error !== null && 'digest' in error
      ? String(error.digest)
      : 'error';
  }
}

describe('/contribute with SAGAS_CONTRIBUTE', () => {
  beforeEach(() => {
    vi.resetModules();
    watchScreens();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('answers 404 when the setting is off, as on the public site', async () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', 'off');

    expect(await refusal(requestContributePage())).toMatch(/404/);
  });

  it("stays off when only /dev's setting is on", async () => {
    vi.stubEnv('SAGAS_DEV_SANDBOX', 'on');
    vi.stubEnv('SAGAS_CONTRIBUTE', 'off');

    expect(await refusal(requestContributePage())).toMatch(/404/);
  });

  it('is off in a production build that leaves the setting unset', async () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', undefined);
    vi.stubEnv('NODE_ENV', 'production');

    expect(await refusal(requestContributePage())).toMatch(/404/);
  });

  it('shows the content layer\'s screens when the setting is on, as on the preview', async () => {
    vi.stubEnv('SAGAS_CONTRIBUTE', 'on');
    vi.stubEnv('NODE_ENV', 'production');

    expect(await refusal(requestContributePage())).toBe('rendered');
    expect(loaded.screens).toBe(true);
  });
});
