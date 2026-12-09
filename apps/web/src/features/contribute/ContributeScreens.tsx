'use client';

import 'mapbox-gl/dist/mapbox-gl.css';
// Their stylesheet, as their `main.tsx` loads it. `postcss.config.mjs` scopes
// it to `.sagas-contribute`, so it can't restyle the rest of the site.
import '../../../../capture-web/src/app/globals.css';
import './contribute.css';

import { App, GuestAuthProvider } from '@sagas/capture-web';
import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router';

import { routeCaptureCalls } from './captureCalls';

/**
 * The content layer's contributing screens (`apps/capture-web`), inside the
 * site under `/contribute` (P9). Their own routes work underneath it, like
 * `/contribute/sites/…`, and their screens stay theirs: this only mounts them
 * the way their `main.tsx` does.
 *
 * `api` is `SAGAS_CAPTURE_API`, from the server (`captureApi()`). Their API
 * calls go there (`captureCalls.ts`), set up before their screens mount, so
 * even their first call does. Their screens use the browser's address bar and
 * storage, so they render in the browser only.
 */
export function ContributeScreens({ api }: { api: string }) {
  const [routedTo, setRoutedTo] = useState<string>();

  useEffect(() => {
    const restore = routeCaptureCalls(api);
    setRoutedTo(api);
    return restore;
  }, [api]);

  return (
    <div className="sagas-contribute">
      {routedTo === api ? (
        <BrowserRouter basename="/contribute">
          <GuestAuthProvider>
            <App />
          </GuestAuthProvider>
        </BrowserRouter>
      ) : (
        <p role="status">Loading the contributing screens…</p>
      )}
    </div>
  );
}
