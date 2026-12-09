import { fileURLToPath } from 'node:url';

// Keeps the content layer's stylesheets inside their screens on `/contribute`
// (P9). A plugin of this site's own, so it's named by its full path.
const scopeContribute = fileURLToPath(new URL('./postcss-scope-contribute.cjs', import.meta.url));

export default { plugins: { tailwindcss: {}, autoprefixer: {}, [scopeContribute]: {} } };
