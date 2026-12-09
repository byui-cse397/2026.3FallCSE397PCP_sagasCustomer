// What the site uses from the content layer's screens (`apps/capture-web`,
// P9). `next.config.mjs` points `@sagas/capture-web` at their `src/index.ts`,
// and the site's type-check reads this declaration instead of their code.
//
// Their own package type-checks their code, against their own mapbox-gl (3.33
// or later), while the site's map stays on its own version. Read into the
// site's type-check, the two versions' `mapboxgl` types collide in their map.
// If their exports change, this changes with them.
declare module '@sagas/capture-web' {
  import type { ReactNode } from 'react';

  export function App(): ReactNode;
  export function GuestAuthProvider(props: { children: ReactNode }): ReactNode;
}
