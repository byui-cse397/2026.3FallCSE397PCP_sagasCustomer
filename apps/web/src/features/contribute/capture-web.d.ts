// What the site uses from the content layer's screens (`@sagas/capture-web`,
// P9), imported as `#capture-web` (see `imports` in `package.json`).
//
// The site's type-check reads this instead of their source. Their code is
// type-checked by their own package, against their own mapbox-gl (3.33 or
// later), while the site's map stays on its own version. Read into the site's
// type-check, the two versions' `mapboxgl` types collide in their map.
import type { ReactNode } from 'react';

export declare function App(): ReactNode;
export declare function GuestAuthProvider(props: { children: ReactNode }): ReactNode;
