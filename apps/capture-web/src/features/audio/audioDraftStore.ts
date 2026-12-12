/**
 * Keeps an unsent recording on the contributor's device, so an error never
 * costs them the recording.
 *
 * The page saves here before it sends anything. If the upload fails, the tab
 * closes or the network drops, the recording is still here the next time the
 * page opens, and can be sent again or downloaded. It is removed only after
 * the server has the file.
 *
 * There is one draft per contributor per place. IndexedDB holds it, because a
 * recording is too big for localStorage. If IndexedDB is not available (some
 * private-browsing modes) the page falls back to memory, which survives an
 * upload error but not a reload, and says so (`persistent` is false).
 *
 * The store sits behind a small interface so the logic can be tested in Node
 * with the in-memory version. The IndexedDB version is checked by hand.
 */

/** What is kept for one unsent recording. */
export interface AudioDraft {
  /** The recording or chosen file. */
  blob: Blob;
  /** A normalised audio MIME type, such as `audio/webm`. */
  contentType: string;
  /** The name it will be sent under, and downloaded under. */
  filename: string;
  /** Whether the contributor recorded it or chose a file. */
  source: "recording" | "upload";
  durationSeconds?: number;
  note: string;
  language: string;
  /** Set once the API has made the draft record, so a retry only repeats the upload. */
  created?: { recordId: string; mediaId: string };
  savedAt: string;
}

export interface AudioDraftStore {
  /** False when drafts would not survive a reload. */
  readonly persistent: boolean;
  save(contributorId: string, siteId: string, draft: AudioDraft): Promise<void>;
  load(contributorId: string, siteId: string): Promise<AudioDraft | null>;
  clear(contributorId: string, siteId: string): Promise<void>;
}

/** The key one draft is kept under. */
export function draftKey(contributorId: string, siteId: string): string {
  return `${contributorId}::${siteId}`;
}

/**
 *  Checks that something read back from storage has the shape of a draft, so a
 * damaged or old entry is ignored instead of crashing the page.
 *
 * @param value - Whatever IndexedDB returned for the draft key. It can be
 *   anything, or nothing, so it is typed `unknown`.
 * @returns `true` when it is an object holding the recording (a `Blob`), its
 *   content type, filename, source (`recording` or `upload`), note, language
 *   and save time. Otherwise `false`. When `true`, TypeScript treats `value`
 *   as an `AudioDraft` from then on.
 */
export function isAudioDraft(value: unknown): value is AudioDraft {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  return (
    draft.blob instanceof Blob &&
    typeof draft.contentType === "string" &&
    typeof draft.filename === "string" &&
    (draft.source === "recording" || draft.source === "upload") &&
    typeof draft.note === "string" &&
    typeof draft.language === "string" &&
    typeof draft.savedAt === "string"
  );
}

/**
 * A store that lives only as long as the page. Used in tests and as the
 * fallback when the browser has no IndexedDB (some private-browsing modes).
 *
 * Drafts are kept in a `Map` in memory, one per contributor and place. They
 * survive a failed upload but not a reload or a closed tab, which is why
 * `persistent` is `false` and the page warns the contributor.
 *
 * @returns A draft store with the same `save`, `load` and `clear` as the
 *   IndexedDB one. Each returns a promise so the two can be swapped without
 *   changing the page.
 */
export function createMemoryDraftStore(): AudioDraftStore {
  const drafts = new Map<string, AudioDraft>();
  return {
    persistent: false,
    save(contributorId, siteId, draft) {
      drafts.set(draftKey(contributorId, siteId), draft);
      return Promise.resolve();
    },
    load(contributorId, siteId) {
      return Promise.resolve(
        drafts.get(draftKey(contributorId, siteId)) ?? null,
      );
    },
    clear(contributorId, siteId) {
      drafts.delete(draftKey(contributorId, siteId));
      return Promise.resolve();
    },
  };
}

const DB_NAME = "sagas-capture";
const STORE_NAME = "audio-drafts";

/**
 * Opens the database, making the object store the first time.
 *
 * Opens the browser's IndexedDB database `sagas-capture`, version 1. The first
 * time it is opened on a device (or after the version number goes up),
 * `onupgradeneeded` runs and creates the `audio-drafts` store the drafts are
 * kept in.
 *
 * @returns A promise of the open database. It rejects when the browser will
 *   not open it, for example when storage is blocked or full.
 */
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open storage."));
  });
}

/**
 * Runs one request against the object store and resolves with its result.
 *
 * Opens the database, starts a transaction on the `audio-drafts` store, runs
 * the request, and waits for the transaction to finish. Waiting for the whole
 * transaction (not just the request) means a saved draft is really written
 * before the promise resolves. The database is closed afterwards, whether it
 * worked or not.
 *
 * @param mode - `"readonly"` to read a draft, `"readwrite"` to save or delete
 *   one.
 * @param action - What to do with the store, for example
 *   `(store) => store.get(key)`. It must return the store's request.
 * @returns The request's result: the stored value for a `get`, the key for a
 *   `put`, nothing for a `delete`. Rejects when the transaction fails or is
 *   cancelled.
 */
async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = action(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () =>
        reject(transaction.error ?? new Error("Storage failed."));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error("Storage was cancelled."));
    });
  } finally {
    database.close();
  }
}

/**
 * A store backed by the browser's IndexedDB.
 *
 * Drafts are written to the device, one per contributor and place, so they
 * survive a reload, a closed tab or a restart of the browser. That is why
 * `persistent` is `true`.
 *
 * @returns A draft store whose `save` writes the draft (replacing any earlier
 *   one), `load` reads it back (or `null` when there is none or it is
 *   damaged, checked with `isAudioDraft`), and `clear` deletes it.
 */
export function createIndexedDbDraftStore(): AudioDraftStore {
  return {
    persistent: true,
    async save(contributorId, siteId, draft) {
      await run("readwrite", (store) =>
        store.put(draft, draftKey(contributorId, siteId)),
      );
    },
    async load(contributorId, siteId) {
      const value: unknown = await run("readonly", (store) =>
        store.get(draftKey(contributorId, siteId)),
      );
      return isAudioDraft(value) ? value : null;
    },
    async clear(contributorId, siteId) {
      await run("readwrite", (store) =>
        store.delete(draftKey(contributorId, siteId)),
      );
    },
  };
}

/**
 * The store the page uses: IndexedDB when the browser has it, otherwise memory.
 *
 * @returns The IndexedDB store, which keeps drafts across reloads, or the
 *   in-memory store when `indexedDB` does not exist (some private-browsing
 *   modes, or Node in tests). Check `persistent` to tell which one it is.
 */
export function createAudioDraftStore(): AudioDraftStore {
  return typeof indexedDB === "undefined"
    ? createMemoryDraftStore()
    : createIndexedDbDraftStore();
}
