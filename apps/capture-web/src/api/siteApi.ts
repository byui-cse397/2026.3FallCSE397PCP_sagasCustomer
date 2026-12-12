import type { Site, SiteType } from "@sagas/contracts";

export interface NewSiteInput {
  name: string;
  type?: SiteType;
  aka?: string[];
  coordinates: [number, number]; // [longitude, latitude]
  address?: string;
  city?: string;
  coordinatePrecision?: "approximate" | "surveyed";
}

export interface UpdateSiteInput {
  name?: string;
  type?: SiteType;
  aka?: string[];
  coordinates?: [number, number];
  address?: string;
  city?: string;
  coordinatePrecision?: "approximate" | "surveyed";
}

export interface SiteWithBundled extends Site {
  bundled?: boolean;
}

export interface SiteApi {
  createSite(input: NewSiteInput): Promise<SiteWithBundled>;
  updateSite(id: string, input: UpdateSiteInput): Promise<Site>;
  getSites(searchQuery?: string): Promise<Site[]>;
  getSite(idOrSlug: string): Promise<Site | null>;
  deleteSite(id: string): Promise<boolean>;
}

type Fetch = typeof fetch;

async function readSiteError(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const errBody = (await response.json()) as { error?: unknown };
    if (typeof errBody.error === "string" && errBody.error.trim()) {
      return errBody.error;
    }
  } catch {
    // ignore parse error
  }
  return fallback;
}

/**
 * Builds the HTTP client for the Sites API.
 */
export function createSiteClient({
  baseUrl = "/api",
  fetchImpl = (...args: Parameters<Fetch>) => fetch(...args),
}: { baseUrl?: string; fetchImpl?: Fetch } = {}): SiteApi {
  async function getJson<T>(path: string): Promise<T | null> {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(
        `Request to ${path} failed with status ${response.status}.`,
      );
    }
    return (await response.json()) as T;
  }

  return {
    async createSite(input: NewSiteInput): Promise<SiteWithBundled> {
      const payload = {
        name: input.name.trim(),
        ...(input.type ? { type: input.type } : {}),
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
        throw new Error(
          await readSiteError(
            response,
            `Failed to create site (${response.status})`,
          ),
        );
      }

      return (await response.json()) as SiteWithBundled;
    },

    async updateSite(id: string, input: UpdateSiteInput): Promise<Site> {
      const payload = {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.aka !== undefined ? { aka: input.aka } : {}),
        ...(input.coordinates !== undefined
          ? { coordinates: input.coordinates }
          : {}),
        ...(input.address !== undefined
          ? { address: input.address.trim() }
          : {}),
        ...(input.city !== undefined ? { city: input.city.trim() } : {}),
        ...(input.coordinatePrecision !== undefined
          ? { coordinatePrecision: input.coordinatePrecision }
          : {}),
      };

      const response = await fetchImpl(
        `${baseUrl}/sites/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error(
          await readSiteError(
            response,
            `Failed to update site (${response.status})`,
          ),
        );
      }

      return (await response.json()) as Site;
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
      const response = await fetchImpl(
        `${baseUrl}/sites/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: { accept: "application/json" },
        },
      );
      return response.ok;
    },
  };
}

export const siteApi: SiteApi = createSiteClient();
