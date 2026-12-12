import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { ContributeScreens } from '@/features/contribute/ContributeScreens';
import { contributeEnabled } from '@/lib/contribute-setting';
import { captureApi } from '@/lib/layer-addresses';

export const metadata = { title: 'Contribute · Sagas' };

/**
 * `/contribute` and everything under it: the content layer's screens for
 * handing something over (P9). Their router takes the rest of the path.
 *
 * This part is a server component, not `'use client'` as P9 sketches it,
 * because `SAGAS_CAPTURE_API` is read on the server and handed to browser
 * code as a prop (`src/lib/layer-apis.ts`). It comes from
 * `layer-addresses.ts`, so this page doesn't load the mocks. It's read when the
 * request arrives, so the setting belongs to the deployment, not the build.
 *
 * It answers 404 unless `SAGAS_CONTRIBUTE` is on (`src/lib/contribute-setting.ts`):
 * the preview serves it, and the public site leaves it off until the sponsor
 * has reread the contributor terms (#11, 11 December).
 */
export default async function ContributePage() {
  // Waiting for the request first keeps the setting the deployment's, as on
  // `/dev`. Checked before it, the build would read it and save a 404.
  await connection();
  if (!contributeEnabled()) notFound();
  return <ContributeScreens api={captureApi()} />;
}
