import { connection } from 'next/server';

import { ContributeScreens } from '@/features/contribute/ContributeScreens';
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
 */
export default async function ContributePage() {
  await connection();
  return <ContributeScreens api={captureApi()} />;
}
