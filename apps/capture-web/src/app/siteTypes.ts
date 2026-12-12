import type { SiteType } from "@sagas/contracts";

export const SITE_TYPE_OPTIONS: readonly { value: SiteType; label: string }[] =
  [
    { value: "business", label: "Business" },
    { value: "food", label: "Food & dining" },
    { value: "industry", label: "Industry" },
    { value: "transport", label: "Transport" },
    { value: "civic", label: "Civic" },
    { value: "outdoors", label: "Outdoors" },
    { value: "home", label: "Home" },
    { value: "worship", label: "Worship" },
    { value: "other", label: "Other" },
  ];

export function siteTypeLabel(type: SiteType): string {
  return (
    SITE_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type
  );
}
