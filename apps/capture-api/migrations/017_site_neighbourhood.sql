-- Where a place is, as anyone outside the scorer sees it: the neighbourhood its true point falls in
-- and that neighbourhood's bounds as [west, south, east, north]. The sponsor decided that public
-- routes give the neighbourhood or its bounds and never the exact location (4 December), and that
-- creating a site stores both. `location` stays the true point, read only by scoring.
-- Keeping the true point in the same row the public routes read is a stopgap (sponsor, 8 December).
-- The true location is sensitive and the bounds are meant to be shared, so eventually the true
-- location moves to separate, private storage and this table keeps only what's public.
-- A place outside the city's neighbourhoods has a null neighbourhood and the square of about a
-- kilometre around it. Rows saved before this file have nulls here; the API works them out from
-- `location` when it reads them.

alter table sites
  add column if not exists neighbourhood text,
  add column if not exists bounds double precision[]
    check (bounds is null or array_length(bounds, 1) = 4);
