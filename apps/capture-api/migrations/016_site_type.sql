-- What kind of place a site is, from `siteType` in packages/contracts/src/model.ts (contract
-- 2.9.0), so a map marker can show an icon. Optional: a place saved before types existed keeps
-- null, and readers treat that as "other".

alter table sites
  add column if not exists type text
    check (type in ('business', 'food', 'industry', 'transport', 'civic', 'outdoors', 'home', 'worship', 'other'));
