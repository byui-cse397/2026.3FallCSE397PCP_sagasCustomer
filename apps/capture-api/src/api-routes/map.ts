import express from "express";
import { pool } from "../db";

const mapRouter = express.Router();

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PREVIEW_IMAGES = 2;

export interface BoundingBox {
  west: number;
  south: number;
  east: number;
  north: number;
}

export type ParsedBounds =
  | { kind: "none" }
  | { kind: "bbox"; bounds: BoundingBox }
  | { kind: "invalid"; error: string };

/**
 * Parses and validates optional Mapbox bounding-box query parameters
 * (`west`, `south`, `east`, `north`).
 */
export function parseBounds(query: Record<string, unknown>): ParsedBounds {
  const keys = ["west", "south", "east", "north"] as const;
  const raw = keys.map((k) => query[k]);
  const provided = raw.filter((v) => v !== undefined);

  if (provided.length === 0) {
    return { kind: "none" };
  }
  if (provided.length !== keys.length) {
    return {
      kind: "invalid",
      error: "west, south, east, and north must all be provided together.",
    };
  }

  const nums = raw.map((v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : Number.NaN));
  if (nums.some((n) => !Number.isFinite(n))) {
    return { kind: "invalid", error: "Bounding box coordinates must be valid numbers." };
  }

  const [west, south, east, north] = nums as [number, number, number, number];
  if (west < -180 || west > 180 || east < -180 || east > 180) {
    return { kind: "invalid", error: "Longitude bounds must be between -180 and 180." };
  }
  if (south < -90 || south > 90 || north < -90 || north > 90) {
    return { kind: "invalid", error: "Latitude bounds must be between -90 and 90." };
  }
  if (west > east || south > north) {
    return { kind: "invalid", error: "Bounding box requires west <= east and south <= north." };
  }

  return { kind: "bbox", bounds: { west, south, east, north } };
}

/**
 * All API routes for this file are prefixed with "/map".
 *   The API calls that associate with map systems should be defined here. 
 *   This one will be complex as it handles many layers of relationships and data.
 *   Keep this file clean and organized for ease of finding endpoints and maintaining the codebase.
 */

////////////////////////////
//  HTTP GET Requests     //
////////////////////////////

mapRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

/**
 * Returns map nodes combining site locations (from `sites` via PostGIS) with
 * attached non-draft record counts (from `records`).
 * Optional bounding-box filter: `?west=&south=&east=&north=`.
 */
mapRouter.get("/nodes", async (req, res) => {
  const parsedBounds = parseBounds(req.query);
  if (parsedBounds.kind === "invalid") {
    res.status(400).json({ error: parsedBounds.error });
    return;
  }

  const selectColumns = `select s.id as "siteId",
            s.name,
            ST_X(s.location::geometry) as lng,
            ST_Y(s.location::geometry) as lat,
            count(r.id)::int as "recordCount"
       from sites s
       left join records r
         on (r.site_id = s.id::text or r.site_id = s.slug)
        and r.submission <> 'draft'`;

  const { rows } =
    parsedBounds.kind === "bbox"
      ? await pool.query<Record<string, unknown>>(
          `${selectColumns}
            where s.location && ST_MakeEnvelope($1, $2, $3, $4, 4326)::geography
            group by s.id, s.name, s.location
            order by s.name asc`,
          [
            parsedBounds.bounds.west,
            parsedBounds.bounds.south,
            parsedBounds.bounds.east,
            parsedBounds.bounds.north,
          ],
        )
      : await pool.query<Record<string, unknown>>(
          `${selectColumns}
            group by s.id, s.name, s.location
            order by s.name asc`,
        );

  res.status(200).json(
    rows.map((row) => ({
      siteId: String(row.siteId),
      name: String(row.name),
      coordinates: [Number(row.lng), Number(row.lat)] as [number, number],
      recordCount: Number(row.recordCount),
    })),
  );
});

/**
 * Returns hover preview metadata for a single site node, including up to two
 * attached images when servable URLs are present in `image_records`.
 */
mapRouter.get("/nodes/:siteId/preview", async (req, res) => {
  const { siteId } = req.params;
  if (typeof siteId !== "string" || siteId.trim().length === 0) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const isUuid = UUID_PATTERN.test(siteId);
  const siteQuery = isUuid
    ? `select id, slug, name from sites where id = $1::uuid`
    : `select id, slug, name from sites where slug = $1`;

  const siteResult = await pool.query<Record<string, unknown>>(siteQuery, [siteId]);
  const foundSite = siteResult.rows[0];
  if (!foundSite) {
    res.status(404).json({ error: "Site not found." });
    return;
  }

  const resolvedId = String(foundSite.id);
  const resolvedSlug = String(foundSite.slug);

  const imageResult = await pool.query<Record<string, unknown>>(
    `select ir.id,
            ir.storage_key,
            ir.original_filename,
            r.note
       from image_records ir
       join records r on r.id = ir.record_id
      where (r.site_id = $1 or r.site_id = $2)
        and r.submission <> 'draft'
        and ir.storage_key is not null
        and (ir.storage_key like 'http://%' or ir.storage_key like 'https://%' or ir.storage_key like '/%')
      order by r.created_at desc
      limit $3`,
    [resolvedId, resolvedSlug, MAX_PREVIEW_IMAGES],
  );

  const images = imageResult.rows.map((row) => ({
    id: String(row.id),
    url: String(row.storage_key),
    alt:
      (typeof row.note === "string" && row.note.trim()) ||
      (typeof row.original_filename === "string" && row.original_filename.trim()) ||
      `Photo from ${String(foundSite.name)}`,
  }));

  res.status(200).json({
    siteId: resolvedId,
    name: String(foundSite.name),
    images,
  });
});

////////////////////////////
//  HTTP POST Requests    //
////////////////////////////



////////////////////////////
//  HTTP PUT Requests     //
////////////////////////////



////////////////////////////
//  HTTP PATCH Requests   //
////////////////////////////



////////////////////////////
//  HTTP DELETE Requests  //
////////////////////////////


/**
 * DO NOT REMOVE THIS EXPORT. It links this page to index.ts for API routing. Removing this will disconnect this file.
 */
export { mapRouter };