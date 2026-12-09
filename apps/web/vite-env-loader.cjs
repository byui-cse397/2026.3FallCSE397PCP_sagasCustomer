/**
 * The content layer's screens read their settings the Vite way,
 * `import.meta.env.VITE_…` (P9). Next.js doesn't have those, so in their files
 * each one becomes the site's own setting of the same name,
 * `process.env.NEXT_PUBLIC_…`, which Next.js fills in at build time. Their
 * `vite.config.ts` already sets `VITE_MAPBOX_TOKEN` from
 * `NEXT_PUBLIC_MAPBOX_TOKEN`, so the token is the same value either way.
 *
 * @param {string} source
 * @returns {string}
 */
module.exports = function viteEnv(source) {
  return source.replace(/\bimport\.meta\.env\.VITE_([A-Z0-9_]+)/g, 'process.env.NEXT_PUBLIC_$1');
};
