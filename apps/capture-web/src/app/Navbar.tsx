import { Link, NavLink } from "react-router";

import wordmarkUrl from "../../../../packages/brand/wordmark.svg";
import { useOptionalGuestAuth } from "./GuestAuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Map", end: true },
  { to: "/search", label: "Search", end: false },
  { to: "/translations", label: "Translate", end: false },
  { to: "/records/new", label: "Add Record", end: false },
] as const;

/**
 * Top navigation bar shown across every page in capture-web.
 * Combines the Sagas wordmark, primary route links, and live guest account state.
 */
export default function Navbar() {
  const auth = useOptionalGuestAuth();

  return (
    <header className="mb-3 shrink-0 border-b pb-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center no-underline"
            aria-label="Sagas home"
          >
            <img
              src={wordmarkUrl}
              alt="Sagas"
              width={90}
              height={32}
              className="h-8 w-[90px] shrink-0"
            />
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive
                    ? "font-semibold text-primary underline underline-offset-4"
                    : "text-foreground no-underline hover:text-primary hover:underline hover:underline-offset-4"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {auth && (
          <div
            className="flex flex-wrap items-center gap-2 text-sm"
            aria-label="Account status"
            aria-live="polite"
          >
            {auth.status === "checking" && (
              <span className="text-muted-foreground">Starting session…</span>
            )}

            {auth.status === "error" && (
              <span className="text-xs text-destructive">
                Guest session unavailable
              </span>
            )}

            {auth.status === "authenticated" && auth.guest && (
              <>
                <span className="text-foreground">
                  Signed in as <strong>{auth.guest.displayName}</strong>
                </span>
                <Link
                  to="/profile"
                  className="rounded border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground no-underline hover:bg-muted"
                >
                  Edit profile
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
