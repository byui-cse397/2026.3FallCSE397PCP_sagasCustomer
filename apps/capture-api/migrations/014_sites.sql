-- Sites / places table modeled after `site` in packages/contracts/src/model.ts.
-- Uses PostGIS geography(Point, 4326) for meter-accurate spatial operations (see docs/GIS.md).

create table if not exists sites (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  name                text not null,
  aka                 text[] not null default '{}',
  location            geography(Point, 4326) not null,
  address             text not null default '',
  city                text not null default 'Boise',
  coordinate_precision text not null default 'approximate' check (coordinate_precision in ('approximate', 'surveyed')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Spatial GIST index on PostGIS geography column (see docs/GIS.md)
create index if not exists sites_location_idx on sites using gist (location);

-- Search and lookup indices
create index if not exists sites_name_idx on sites (lower(name));
create index if not exists sites_slug_idx on sites (slug);
create index if not exists sites_address_city_idx on sites (lower(trim(address)), lower(trim(city))) where address <> '';
create index if not exists sites_created_at_idx on sites (created_at desc);
