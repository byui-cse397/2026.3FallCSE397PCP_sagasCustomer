// Reads every read-model response the preview serves, so two copies of the
// same build can be compared: one run locally against the build's database
// (this commit's fixtures), and the deployed one, which reads the hosted
// database (P7). If they differ, the hosted database doesn't hold this
// commit's fixtures. Used by .github/workflows/deploy-app.yml.
//
//   node snapshot.mjs read <base URL> <output file>
//     Reads /api/sites, then /api/sites/<slug>?state=<t0..t3> for every place,
//     and writes each path's HTTP status and body, with object keys sorted so
//     key order never counts as a difference. Two copies broken the same way
//     must never count as a match, so the read fails unless every response is
//     HTTP 200. Every fixture place has all four moments (24 states, 6 x 4),
//     and the place route answers 404 for any error, so a 404 can't be told
//     apart from a broken state.
//
//   node snapshot.mjs compare <expected file> <deployed file>
//     Prints "same 0 <n>" or "differ <k> <n> <first paths>", and exits 0 either way,
//     so the workflow can put the result in its summary before failing.
import { readFileSync, writeFileSync } from 'node:fs';

const STATES = ['t0', 't1', 't2', 't3'];

function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sorted(value[key])]),
    );
  }
  return value;
}

async function read(base, path) {
  const response = await fetch(new URL(path, base));
  const text = await response.text();
  let body;
  try {
    body = sorted(JSON.parse(text));
  } catch {
    body = text;
  }
  return { status: response.status, body };
}

const [command, ...args] = process.argv.slice(2);

if (command === 'read') {
  const [base, out] = args;
  const snapshot = { '/api/sites': await read(base, '/api/sites') };
  const list = snapshot['/api/sites'];
  if (list.status !== 200 || !Array.isArray(list.body?.sites)) {
    console.error(`::error::${base}/api/sites answered HTTP ${list.status}, not a list of places.`);
    process.exit(1);
  }
  for (const { slug } of list.body.sites) {
    for (const state of STATES) {
      const path = `/api/sites/${encodeURIComponent(slug)}?state=${state}`;
      snapshot[path] = await read(base, path);
    }
  }
  const refused = Object.entries(snapshot).filter(([, { status }]) => status !== 200);
  if (refused.length > 0) {
    const list = refused.map(([path, { status }]) => `${path} (HTTP ${status})`).join(', ');
    console.error(`::error::${base}: ${refused.length} read-model responses weren't usable: ${list}.`);
    process.exit(1);
  }
  writeFileSync(out, JSON.stringify(snapshot));
  console.log(`Read ${Object.keys(snapshot).length} responses (${list.body.sites.length} places) from ${base}, all HTTP 200.`);
} else if (command === 'compare') {
  const [expectedFile, deployedFile] = args;
  const expected = JSON.parse(readFileSync(expectedFile, 'utf8'));
  const deployed = JSON.parse(readFileSync(deployedFile, 'utf8'));
  const paths = [...new Set([...Object.keys(expected), ...Object.keys(deployed)])].sort();
  const differ = paths.filter((path) => JSON.stringify(expected[path]) !== JSON.stringify(deployed[path]));
  console.log(
    differ.length === 0
      ? `same 0 ${paths.length}`
      : `differ ${differ.length} ${paths.length} ${differ.slice(0, 3).join(' ')}`,
  );
} else {
  console.error('Usage: node snapshot.mjs read <base URL> <output file> | compare <expected> <deployed>');
  process.exit(2);
}
