import express from "express";
import type { Site } from "@sagas/contracts";
import { site } from "@sagas/contracts";
import { pool } from "../db";

const sitesRouter = express.Router();

/** Record and Site IDs are UUIDs. Anything else cannot name an ID. */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Schema for creating a new site without server-assigned id and slug. */
const newSiteSchema = site.omit({ id: true, slug: true });

/** Schema for updating an existing site. */
const updateSiteSchema = site.omit({ id: true, slug: true }).partial();

/**
 * Converts a database row into the canonical contract Site shape.
 * Coordinates are always GeoJSON order: [longitude, latitude].
 */
function toSite(row: Record<string, unknown>): Site {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    aka: Array.isArray(row.aka) ? row.aka.map(String) : [],
    coordinates: [Number(row.lng), Number(row.lat)],
    address: (row.address as string | null) ?? "",
    city: (row.city as string | null) ?? "Boise",
    coordinatePrecision: (row.coordinate_precision ?? "approximate") as "approximate" | "surveyed",
  };
}

/**
 * Generates a clean URL-friendly slug from a place name.
 */
function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "site";
}

/**
 * Ensures slug uniqueness across all sites in the database.
 */
async function getUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const { rows } = await pool.query<{ slug: string }>(
    `select slug from sites where (slug = $1 or slug like $2) and ($3::uuid is null or id <> $3::uuid)`,
    [baseSlug, `${baseSlug}-%`, excludeId ?? null],
  );
  const existingSlugs = new Set(rows.map((r) => r.slug));
  if (!existingSlugs.has(baseSlug)) {
    return baseSlug;
  }
  let counter = 1;
  while (existingSlugs.has(`${baseSlug}-${counter}`)) {
    counter++;
  }
  return `${baseSlug}-${counter}`;
}

////////////////////////////
//  HTTP GET Requests     //
////////////////////////////

sitesRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

/**
 * List all sites or search places by name or nicknames via ?q=
 * Per backlog C13: Never matches against address to protect residential privacy.
 */
sitesRouter.get("/", async (req, res) => {
  const { q } = req.query;

  if (typeof q === "string" && q.trim().length > 0) {
    const term = q.trim();
    const { rows } = await pool.query<Record<string, unknown>>(
      `select id, slug, name, aka,
              ST_X(location::geometry) as lng,
              ST_Y(location::geometry) as lat,
              address, city, coordinate_precision, created_at, updated_at
         from sites
        where name ilike '%' || $1 || '%'
           or exists (select 1 from unnest(aka) a where a ilike '%' || $1 || '%')
        order by name asc`,
      [term],
    );
    res.status(200).json(rows.map(toSite));
    return;
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `select id, slug, name, aka,
            ST_X(location::geometry) as lng,
            ST_Y(location::geometry) as lat,
            address, city, coordinate_precision, created_at, updated_at
       from sites
      order by name asc`,
  );
  res.status(200).json(rows.map(toSite));
});

/**
 * Retrieve a single place by UUID or URL slug.
 */
sitesRouter.get("/:idOrSlug", async (req, res) => {
  const { idOrSlug } = req.params;
  if (typeof idOrSlug !== "string") {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const isUuid = UUID_PATTERN.test(idOrSlug);
  const query = isUuid
    ? `select id, slug, name, aka,
              ST_X(location::geometry) as lng,
              ST_Y(location::geometry) as lat,
              address, city, coordinate_precision, created_at, updated_at
         from sites
        where id = $1::uuid`
    : `select id, slug, name, aka,
              ST_X(location::geometry) as lng,
              ST_Y(location::geometry) as lat,
              address, city, coordinate_precision, created_at, updated_at
         from sites
        where slug = $1`;

  const { rows } = await pool.query<Record<string, unknown>>(query, [idOrSlug]);
  const found = rows[0];

  if (!found) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  res.status(200).json(toSite(found));
});

/**
 * Retrieve all records attached to a site, bundling oral histories and media.
 */
sitesRouter.get("/:idOrSlug/records", async (req, res) => {
  const { idOrSlug } = req.params;
  if (typeof idOrSlug !== "string") {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const isUuid = UUID_PATTERN.test(idOrSlug);
  const siteQuery = isUuid
    ? `select id, slug, name, address from sites where id = $1::uuid`
    : `select id, slug, name, address from sites where slug = $1`;

  const siteResult = await pool.query<Record<string, unknown>>(siteQuery, [idOrSlug]);
  const foundSite = siteResult.rows[0];
  if (!foundSite) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const siteId = String(foundSite.id);

  const recordsResult = await pool.query<Record<string, unknown>>(
    `select id, note, "text", language, captured_at, created_at
       from records
      where site_id = $1 or site_id = $2
      order by created_at desc`,
    [siteId, String(foundSite.slug)],
  );

  const date = (v: unknown) => (v instanceof Date ? v.toISOString() : (v as string | null) ?? undefined);

  res.status(200).json({
    siteId,
    name: String(foundSite.name),
    address: (foundSite.address as string | null) ?? "",
    records: recordsResult.rows.map((row) => ({
      id: String(row.id),
      text: (row.text as string | null) ?? undefined,
      note: (row.note as string | null) ?? undefined,
      language: (row.language as string | null) ?? undefined,
      capturedAt: date(row.captured_at),
      createdAt: date(row.created_at) ?? new Date().toISOString(),
      images: [],
    })),
  });
});

////////////////////////////
//  HTTP POST Requests    //
////////////////////////////

/**
 * Create or bundle a site location.
 *
 * Bundling should help with Map legibility
 * 
 * Deduplication & Bundling:
 * Checks if a site already exists at the same normalized address or within 5 meters
 * using PostGIS ST_DWithin. If found, merges any new nicknames into aka and returns
 * the canonical site (with bundled: true) so all records at this address are bundled.
 */
sitesRouter.post("/", async (req, res) => {
  const parsed = newSiteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, aka, coordinates, address, city, coordinatePrecision } = parsed.data;
  const [lng, lat] = coordinates;

  // 1. Deduplication check using PostGIS geography ST_DWithin (5 meters) and normalized address
  const checkDuplicate = await pool.query<Record<string, unknown>>(
    `select id, slug, name, aka,
            ST_X(location::geometry) as lng,
            ST_Y(location::geometry) as lat,
            address, city, coordinate_precision, created_at, updated_at
       from sites
      where (
              length(trim($1)) > 0
              and lower(trim(address)) = lower(trim($1))
              and lower(trim(city)) = lower(trim($2))
            )
         or ST_DWithin(location, ST_SetSRID(ST_MakePoint($3, $4), 4326)::geography, 5)
      order by (
        case when length(trim($1)) > 0 and lower(trim(address)) = lower(trim($1)) then 0 else 1 end
      )
      limit 1`,
    [address, city, lng, lat],
  );

  const existing = checkDuplicate.rows[0];
  if (existing) {
    const existingAka = new Set(Array.isArray(existing.aka) ? existing.aka.map(String) : []);
    let updated = false;

    if (name !== existing.name && !existingAka.has(name)) {
      existingAka.add(name);
      updated = true;
    }
    for (const alias of aka) {
      if (!existingAka.has(alias)) {
        existingAka.add(alias);
        updated = true;
      }
    }

    if (updated) {
      const mergedAka = Array.from(existingAka);
      await pool.query(`update sites set aka = $1, updated_at = now() where id = $2`, [
        mergedAka,
        existing.id,
      ]);
      existing.aka = mergedAka;
    }

    const siteObj = toSite(existing);
    res.status(200).json({ ...siteObj, bundled: true });
    return;
  }

  // 2. Fresh location: generate unique slug and insert
  const baseSlug = generateSlug(name);
  const slug = await getUniqueSlug(baseSlug);

  const { rows } = await pool.query<Record<string, unknown>>(
    `insert into sites
       (slug, name, aka, location, address, city, coordinate_precision)
     values
       ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326)::geography, $6, $7, $8)
     returning id, slug, name, aka,
               ST_X(location::geometry) as lng,
               ST_Y(location::geometry) as lat,
               address, city, coordinate_precision, created_at, updated_at`,
    [slug, name, aka, lng, lat, address, city, coordinatePrecision],
  );

  const created = rows[0];
  if (!created) {
    res.status(500).json({ error: "Failed to create site." });
    return;
  }

  res.status(201).json(toSite(created));
});

////////////////////////////
//  HTTP PUT / PATCH      //
////////////////////////////

const handleUpdate = async (req: express.Request, res: express.Response) => {
  const { id } = req.params;
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const parsed = updateSiteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  // Verify site exists
  const existing = await pool.query<Record<string, unknown>>(
    `select id, slug, name, aka,
            ST_X(location::geometry) as lng,
            ST_Y(location::geometry) as lat,
            address, city, coordinate_precision
       from sites
      where id = $1::uuid`,
    [id],
  );

  const current = existing.rows[0];
  if (!current) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const data = parsed.data;
  
  const newName = data.name ?? String(current.name);
  const newAka = data.aka ?? (Array.isArray(current.aka) ? current.aka.map(String) : []);
  const newAddress = data.address ?? String(current.address);
  const newCity = data.city ?? String(current.city);
  const newPrecision = data.coordinatePrecision ?? String(current.coordinate_precision);
  const newCoordinates = data.coordinates ?? [Number(current.lng), Number(current.lat)];

  // Update slug if name changed
  let newSlug = String(current.slug);
  if (data.name && data.name !== current.name) {
    newSlug = await getUniqueSlug(generateSlug(newName), id);
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `update sites
        set name = $1,
            slug = $2,
            aka = $3,
            location = ST_SetSRID(ST_MakePoint($4, $5), 4326)::geography,
            address = $6,
            city = $7,
            coordinate_precision = $8,
            updated_at = now()
      where id = $9::uuid
      returning id, slug, name, aka,
                ST_X(location::geometry) as lng,
                ST_Y(location::geometry) as lat,
                address, city, coordinate_precision, created_at, updated_at`,
    [
      newName,
      newSlug,
      newAka,
      newCoordinates[0],
      newCoordinates[1],
      newAddress,
      newCity,
      newPrecision,
      id,
    ],
  );

  const updated = rows[0];
  if (!updated) {
    res.status(500).json({ error: "Failed to update site." });
    return;
  }

  res.status(200).json(toSite(updated));
};

sitesRouter.put("/:id", handleUpdate);
sitesRouter.patch("/:id", handleUpdate);

////////////////////////////
//  HTTP DELETE Request   //
////////////////////////////


/**
 * WARNING: Be extremely careful using this endpoint
 * Should only be used for removing dev test data
 * 
 */
sitesRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const { rows } = await pool.query<{ id: string }>(
    `delete from sites where id = $1::uuid returning id`,
    [id],
  );

  const deleted = rows[0];
  if (!deleted) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  res.status(200).json({ ok: true, deletedId: deleted.id });
});

export { sitesRouter };
