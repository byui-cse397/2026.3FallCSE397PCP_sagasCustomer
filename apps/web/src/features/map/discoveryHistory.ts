export interface MapCamera {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
}

export interface DiscoveryVisit {
  version: 1;
  slug: string;
  source: 'pin' | 'list';
  query: string;
  areaFilterEnabled: boolean;
  camera?: MapCamera;
}

const transferKey = 'sagas.discovery.transfer';
const transferLifetime = 5 * 60 * 1000;
const narrativeKey = 'sagas.discovery.narrativeVisit';

function within(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && value >= min && value <= max;
}

function isCamera(value: unknown): value is MapCamera {
  if (!value || typeof value !== 'object' || !('center' in value)) return false;
  const { center } = value;
  return (
    Array.isArray(center) &&
    center.length === 2 &&
    within(center[0], -180, 180) &&
    within(center[1], -90, 90) &&
    'zoom' in value &&
    within(value.zoom, 0, 22) &&
    'bearing' in value &&
    within(value.bearing, -180, 180) &&
    'pitch' in value &&
    within(value.pitch, 0, 85)
  );
}

function parseVisit(visit: unknown): DiscoveryVisit | undefined {
  if (
    !visit ||
    typeof visit !== 'object' ||
    !('version' in visit) ||
    visit.version !== 1 ||
    !('slug' in visit) ||
    typeof visit.slug !== 'string' ||
    !('source' in visit) ||
    (visit.source !== 'list' && visit.source !== 'pin') ||
    !('query' in visit) ||
    typeof visit.query !== 'string' ||
    !('areaFilterEnabled' in visit) ||
    typeof visit.areaFilterEnabled !== 'boolean'
  )
    return;

  const camera = 'camera' in visit ? visit.camera : undefined;
  if (camera !== undefined && !isCamera(camera)) return;

  return {
    version: 1,
    slug: visit.slug,
    source: visit.source,
    query: visit.query,
    areaFilterEnabled: visit.areaFilterEnabled,
    camera: camera && {
      center: [camera.center[0], camera.center[1]],
      zoom: camera.zoom,
      bearing: camera.bearing,
      pitch: camera.pitch,
    },
  };
}

export function visitMatchesNarrative(visit: DiscoveryVisit, pathname: string) {
  const slug = /^\/sites\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!slug) return false;
  try {
    return decodeURIComponent(slug) === visit.slug;
  } catch {
    return false;
  }
}

export function readNarrativeVisit(pathname: string) {
  const state: unknown = window.history.state;
  if (state && typeof state === 'object' && narrativeKey in state) {
    const visit = parseVisit(state[narrativeKey]);
    if (visit && visitMatchesNarrative(visit, pathname)) return visit;
  }
}

export function readDiscoveryVisit(): DiscoveryVisit | undefined {
  const state: unknown = window.history.state;
  if (state && typeof state === 'object' && 'sagasDiscovery' in state) {
    return parseVisit(state.sagasDiscovery);
  }
}

function saveHistoryVisit(fields: Record<string, unknown>) {
  try {
    window.history.replaceState(
      { ...window.history.state, ...fields },
      '',
    );
  } catch {
    // The native link still works when browser history writes are unavailable.
  }
}

export function saveNarrativeVisit(visit: DiscoveryVisit, previousState?: object) {
  // A native fragment entry can have no state, including Next's router state.
  saveHistoryVisit({
    ...(window.history.state === null ? previousState : undefined),
    [narrativeKey]: visit,
  });
}

export function stageDiscoveryVisit(visit: DiscoveryVisit, destination: string) {
  try {
    window.sessionStorage.setItem(
      transferKey,
      JSON.stringify({ visit, destination, expiresAt: Date.now() + transferLifetime }),
    );
  } catch {
    // The destination remains usable when storage is blocked.
  }
}

export function takeDiscoveryVisit(destination: string): DiscoveryVisit | undefined {
  try {
    const saved = window.sessionStorage.getItem(transferKey);
    if (!saved) return;
    window.sessionStorage.removeItem(transferKey);
    const transfer: unknown = JSON.parse(saved);
    const now = Date.now();
    if (
      transfer &&
      typeof transfer === 'object' &&
      'destination' in transfer &&
      transfer.destination === destination &&
      'expiresAt' in transfer &&
      within(transfer.expiresAt, now, now + transferLifetime) &&
      'visit' in transfer
    ) {
      return parseVisit(transfer.visit);
    }
  } catch {
    // Invalid data and blocked storage both leave the destination usable.
  }
}

export function restoreMapVisit() {
  const destination = window.location.pathname + window.location.hash;
  const transfer = takeDiscoveryVisit(destination);
  const saved = readDiscoveryVisit();
  if (saved) return saved;
  if (destination === '/#places' && transfer) {
    saveHistoryVisit({ sagasDiscovery: transfer });
    return transfer;
  }
}

export function saveDiscoveryVisit(visit: DiscoveryVisit, destination: string) {
  saveHistoryVisit({ sagasDiscovery: visit });
  stageDiscoveryVisit(visit, destination);
}

export function isSameTabActivation(event: MouseEvent) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
