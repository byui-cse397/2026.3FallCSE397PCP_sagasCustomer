import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';

const rootEnvPath = fileURLToPath(new URL('../../.env', import.meta.url));
const geojsonLoader = fileURLToPath(new URL('./geojson-loader.cjs', import.meta.url));

if (existsSync(rootEnvPath) && process.env.NEXT_PUBLIC_MAPBOX_TOKEN === undefined) {
  const rootEnv = parseEnv(readFileSync(rootEnvPath, 'utf8'));
  if (rootEnv.NEXT_PUBLIC_MAPBOX_TOKEN) {
    process.env.NEXT_PUBLIC_MAPBOX_TOKEN = rootEnv.NEXT_PUBLIC_MAPBOX_TOKEN;
  }
}

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  turbopack: {
    rules: { '*.geojson': { loaders: [geojsonLoader], as: '*.js' } },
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
