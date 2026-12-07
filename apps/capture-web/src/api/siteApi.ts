import type { Site } from "@sagas/contracts";

export interface NewSiteInput {
  name: string;
  aka?: string[];
  coordinates: [number, number]; // [longitude, latitude]
  address?: string;
  city?: string;
  coordinatePrecision?: "approximate" | "surveyed";
}

export interface SiteWithBundled extends Site {
  bundled?: boolean;
}

export interface SiteApi {
  createSite(input: NewSiteInput): Promise<SiteWithBundled>;
  getSites(searchQuery?: string): Promise<Site[]>;
  getSite(idOrSlug: string): Promise<Site | null>;
  deleteSite(id: string): Promise<boolean>;
}

type Fetch = typeof fetch;

/**
 * Builds the HTTP client for the Sites API.
 */
export function createSiteClient({
  baseUrl = "/api",
  fetchImpl = (...args: Parameters<Fetch>) => fetch(...args),
}: { baseUrl?: string; fetchImpl?: Fetch } = {}): SiteApi {
  async function getJson<T>(path: string): Promise<T | null> {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      headers: { accept: "application/json" },
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Request to ${path} failed with status ${response.status}.`);
    }
    return (await response.json()) as T;
  }

  return {
    async createSite(input: NewSiteInput): Promise<SiteWithBundled> {
      const payload = {
        name: input.name.trim(),
        aka: input.aka ?? [],
        coordinates: input.coordinates,
        address: input.address?.trim() ?? "",
        city: input.city?.trim() ? input.city.trim() : "Boise",
        coordinatePrecision: input.coordinatePrecision ?? "approximate",
      };

      const response = await fetchImpl(`${baseUrl}/sites`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = `Failed to create site (${response.status})`;
        try {
          const errBody = (await response.json()) as { error?: unknown };
          if (typeof errBody.error === "string") {
            message = errBody.error;
          }
        } catch {
          // ignore parse error
        }
        throw new Error(message);
      }

      return (await response.json()) as SiteWithBundled;
    },

    async getSites(searchQuery?: string): Promise<Site[]> {
      const path = searchQuery?.trim()
        ? `/sites?q=${encodeURIComponent(searchQuery.trim())}`
        : "/sites";
      return (await getJson<Site[]>(path)) ?? [];
    },

    async getSite(idOrSlug: string): Promise<Site | null> {
      return getJson<Site>(`/sites/${encodeURIComponent(idOrSlug)}`);
    },

    async deleteSite(id: string): Promise<boolean> {
      const response = await fetchImpl(`${baseUrl}/sites/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { accept: "application/json" },
      });
      return response.ok;
    },
  };
}

export const siteApi: SiteApi = createSiteClient();
