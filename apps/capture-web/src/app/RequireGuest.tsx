import type { ReactNode } from "react";
import { Link } from "react-router";

import type { Contributor } from "@sagas/contracts";

import { useGuestAuth } from "./GuestAuthContext";

interface RequireGuestProps {
  /** Rendered once the automatic guest session is ready. */
  children: (guest: Contributor) => ReactNode;
}

/**
 * Ensures an automatic guest account (`anonymous` by default, or customized)
 * is ready before rendering contribution pages. Does not require users to
 * complete a separate onboarding form before proceeding.
 */
export default function RequireGuest({ children }: RequireGuestProps) {
  const { status, guest, error } = useGuestAuth();

  if (status === "checking") {
    return (
      <main>
        <p role="status">Starting your guest session…</p>
      </main>
    );
  }

  if (status === "error" || !guest) {
    return (
      <main>
        <p role="alert">
          {error ?? "Could not start a guest session. Please reload."}
        </p>
        <p>
          <Link to="/">← Back to the map</Link>
        </p>
      </main>
    );
  }

  return <>{children(guest)}</>;
}
