# 0002 · Keep screen interaction state local to the experience layer

**Date:** 5 December 2026 · **Workstream:** Data · **Story:** Da8  
**Status:** Decided by the team; sponsor questions are listed separately.

## What was decided

Use React state in the owning screen/container, with a small context provider
only where two descendants must share state. Keep server data reads in
`@sagas/read-model` and pass `@sagas/contracts` values as props. The map and
accessible list share one provider for selected site and viewport. The
narrative page owns selected span/detail, open panels, selected snapshot, and
media/translation UI state.

Do not add a client store, duplicate Zod shapes, or persist interaction state
in the database. Use URL state only for addressable navigation such as a site
slug and, later, an explicitly shareable snapshot.

## What else was considered

- **A global store library.** It would coordinate map/list state, but adds a
  dependency and a second model for state currently owned by one screen.
- **An app-wide provider.** It would share values broadly, but couple unrelated
  pages to map and article concerns.
- **URL-only state.** It makes every interaction shareable, but is noisy for
  focus, expanded panels, loading, and transient map movement.
- **Database-backed UI state.** It adds writes and ownership questions for
  preferences that do not describe the archive.

## Why

Map/list selection is the only cross-component interaction identified so far;
a narrow provider handles it without a global state machine. Article state is
local and ephemeral. Keeping reads behind the existing read-model boundary
preserves the server/API split, lets fixtures and the future database use the
same contract types, and avoids copying schemas into the web app. A later flow
that needs cross-route or offline mutation gets a new decision with a concrete
use case.

