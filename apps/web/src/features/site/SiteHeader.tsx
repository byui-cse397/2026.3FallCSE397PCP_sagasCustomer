import type { IntegrityScore } from "@sagas/contracts";

import { IntegrityBadge } from "./IntegrityBadge";

export function SiteHeader({
  name,
  integrity,
  neighbourhood,
}: {
  name: string;
  integrity: IntegrityScore;
  neighbourhood?: string;
}) {
  return (
    <header>
      <h1>{name}</h1>
      <p>{neighbourhood ?? "Neighbourhood unavailable"}</p>
      <IntegrityBadge integrity={integrity} />
    </header>
  );
}
