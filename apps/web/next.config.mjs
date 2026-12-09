import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';

import { copyFixtureMedia } from './fixture-media.mjs';

const rootEnvPath = fileURLToPath(new URL('../../.env', import.meta.url));
const geojsonLoader = fileURLToPath(new URL('./geojson-loader.cjs', import.meta.url));
const viteEnvLoader = fileURLToPath(new URL('./vite-env-loader.cjs', import.meta.url));
// The content layer's screens (P9), as Turbopack names their files.
const captureWebSource = /^apps\/capture-web\/src\//;

if (existsSync(rootEnvPath) && process.env.NEXT_PUBLIC_MAPBOX_TOKEN === undefined) {
  const rootEnv = parseEnv(readFileSync(rootEnvPath, 'utf8'));
  if (rootEnv.NEXT_PUBLIC_MAPBOX_TOKEN) {
    process.env.NEXT_PUBLIC_MAPBOX_TOKEN = rootEnv.NEXT_PUBLIC_MAPBOX_TOKEN;
  }
}

// The capture mock's media links point at this copy (`fixture-media.mjs`).
copyFixtureMedia();

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  turbopack: {
    // The content layer's screens (P9), straight from their folder rather than
    // as a dependency in `package.json`, so the site's checks don't run their
    // Vite build and `pnpm dev:web` doesn't start their dev server. The
    // site's type-check reads `src/features/contribute/capture-web.d.ts`.
    resolveAlias: { '@sagas/capture-web': '../capture-web/src/index.ts' },
    rules: {
      '*.geojson': { loaders: [geojsonLoader], as: '*.js' },
      // The brand's SVGs import as their URL, the way Vite imports them, so the
      // content layer's screens (P9) show the wordmark. The home page takes a
      // URL as well as an imported image.
      '*.svg': { condition: { path: /^packages\/brand\// }, type: 'asset' },
      // Their settings, read the Vite way, become the site's (`vite-env-loader.cjs`).
      '*.ts': { condition: { path: captureWebSource }, loaders: [viteEnvLoader], as: '*.ts' },
      '*.tsx': { condition: { path: captureWebSource }, loaders: [viteEnvLoader], as: '*.tsx' },
    },
  },
  webpack(config) {
    config.module.rules.push({ test: /\.geojson$/, type: 'asset/source' });
    return config;
  },
  // Workspace packages ship TypeScript source, not build output.
  transpilePackages: ['@sagas/contracts', '@sagas/fixtures', '@sagas/mock-apis', '@sagas/read-model'],
  // Left to the Cloudflare build (OpenNext) to bundle, so it picks the Workers
  // socket that `pg` needs there. Bundled by Next instead, every database call
  // fails in a Worker. Plain Node is unaffected.
  serverExternalPackages: ['pg', 'pg-cloudflare'],
};
