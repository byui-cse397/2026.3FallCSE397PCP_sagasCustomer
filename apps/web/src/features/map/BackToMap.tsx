'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { DiscoveryVisit } from './discoveryHistory';
import {
  isSameTabActivation,
  readNarrativeVisit,
  saveNarrativeVisit,
  stageDiscoveryVisit,
  takeDiscoveryVisit,
  visitMatchesNarrative,
} from './discoveryHistory';

export function BackToMap() {
  const visit = useRef<DiscoveryVisit | null | undefined>(undefined);
  useEffect(() => {
    const { pathname, search } = window.location;
    if (visit.current === undefined) {
      const transfer = takeDiscoveryVisit(pathname);
      if (transfer && visitMatchesNarrative(transfer, pathname)) {
        visit.current = transfer;
        saveNarrativeVisit(transfer);
      } else {
        visit.current = readNarrativeVisit(pathname) ?? null;
      }
    }

    const state: unknown = window.history.state;
    const previousState = state && typeof state === 'object' ? state : undefined;
    function saveFragmentVisit(event: HashChangeEvent) {
      const from = new URL(event.oldURL);
      if (
        from.pathname !== pathname ||
        from.search !== search ||
        window.location.pathname !== pathname ||
        window.location.search !== search ||
        window.location.href !== event.newURL
      ) {
        return;
      }

      // Native Collection and record links create entries in this document.
      // Keep the visit on those entries so each can reload independently.
      const saved = readNarrativeVisit(pathname);
      if (saved) visit.current = saved;
      else if (visit.current) saveNarrativeVisit(visit.current, previousState);
    }
    window.addEventListener('hashchange', saveFragmentVisit);
    return () => window.removeEventListener('hashchange', saveFragmentVisit);
  }, []);

  return (
    <Link
      href="/#places"
      rel="noopener"
      className="inline-flex min-h-11 items-center rounded text-sm text-brand-red underline focus-visible:ring-2 focus-visible:ring-brand-ink"
      onClick={(event) => {
        const { pathname } = window.location;
        const saved = readNarrativeVisit(pathname) ?? visit.current;
        if (
          saved &&
          visitMatchesNarrative(saved, pathname) &&
          isSameTabActivation(event.nativeEvent)
        ) {
          stageDiscoveryVisit(saved, '/#places');
        }
      }}
    >
      Back to map
    </Link>
  );
}
