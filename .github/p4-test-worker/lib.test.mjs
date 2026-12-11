// Tests for lib.mjs: node --test .github/p4-test-worker/lib.test.mjs
// The workflow runs them before it deploys anything.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import {
  collectCpu,
  connectionStatus,
  decide,
  devPageProblem,
  fixturesStatus,
  fromTail,
  fromWorkersLog,
  httpProblem,
  isComplete,
  matchRun,
  percentile,
  placeProblem,
  queryWorkersLogs,
  RESOURCE_LIMIT,
  renderReport,
  sitePageProblem,
  sitesListProblem,
  splitJsonObjects,
  summariseRoute,
  termsPageProblem,
  verifyFull,
} from './lib.mjs';

const T0 = 1_800_000_000_000;
const SCRIPT = 'sagas-app-test';
const VERSION = 'v-live';
const BASE = 'https://sagas-app-test.example.workers.dev';

/** n requests to one path, a second apart, with Ray IDs r0, r1, ... */
function requests(n, path = '/api/sites', route = '/api/sites', offset = 0) {
  return Array.from({ length: n }, (_, i) => ({
    route,
    i,
    path,
    at: T0 + (offset + i) * 1000,
    rayId: `r${offset + i}`,
    problem: null,
  }));
}

/** A Workers Logs event for one request. */
function logEvent({ ray, path = '/api/sites', at, cpu = 2, version = VERSION, script = SCRIPT, outcome = 'ok', id }) {
  return {
    timestamp: at,
    $metadata: { id: id ?? `ev-${ray}`, requestId: `req-${id ?? ray}`, rayId: `${ray}-SEA`, type: 'cf-worker-event' },
    $workers: {
      scriptName: script,
      scriptVersion: { id: version },
      cpuTimeMs: cpu,
      wallTimeMs: cpu + 20,
      outcome,
      event: { request: { url: `${BASE}${path}` } },
    },
  };
}

function eventsFor(reqs, overrides = {}) {
  return reqs.map((r) => logEvent({ ray: r.rayId, path: r.path, at: r.at + 50, ...overrides }));
}

const window = (reqs) => ({ from: reqs[0]?.at ?? T0, to: (reqs.at(-1)?.at ?? T0) + 1000 });

function run(reqs) {
  return { requests: reqs, scriptName: SCRIPT, versionId: VERSION, ...window(reqs) };
}

describe('matchRun', () => {
  /** A Workers Logs event with no `$workers.scriptVersion`. */
  const withoutVersion = (event) => {
    const { scriptVersion: _scriptVersion, ...workers } = event.$workers;
    return { ...event, $workers: workers };
  };

  it('matches records without a script version by Ray ID, and counts them', () => {
    const reqs = requests(10);
    const events = eventsFor(reqs).map((event, i) => (i % 2 === 0 ? withoutVersion(event) : event));
    const invocations = events.map(fromWorkersLog);
    assert.equal(invocations[0].version, null);
    const match = matchRun({ ...run(reqs), invocations });
    assert.equal(isComplete(match, reqs), true);
    assert.equal(match.unversioned, 5);
  });

  it('still refuses another version, and a record with neither a version nor a Ray ID', () => {
    const reqs = requests(4);
    const other = eventsFor(reqs, { version: 'v-old' }).map(fromWorkersLog);
    assert.equal(matchRun({ ...run(reqs), invocations: other }).matches.size, 0);
    const anonymous = eventsFor(reqs)
      .map(withoutVersion)
      .map((event) => ({ ...event, $metadata: { ...event.$metadata, rayId: undefined } }))
      .map(fromWorkersLog);
    const match = matchRun({ ...run(reqs), invocations: anonymous });
    assert.equal(match.matches.size, 0);
    assert.equal(isComplete(match, reqs), false);
  });

  it('matches every request to its own record by Ray ID', () => {
    const reqs = requests(100);
    const match = matchRun({ ...run(reqs), invocations: eventsFor(reqs).map(fromWorkersLog) });
    assert.equal(match.matches.size, 100);
    assert.equal(isComplete(match, reqs), true);
  });

  it('ignores records from another Worker, another version, or outside the run', () => {
    const reqs = requests(10);
    const unrelated = [
      logEvent({ ray: 'r1', at: reqs[1].at + 10, script: 'sagas-landing', id: 'x1', cpu: 50 }),
      logEvent({ ray: 'r2', at: reqs[2].at + 10, version: 'v-before-the-secret', id: 'x2', cpu: 50 }),
      logEvent({ ray: 'r3', at: T0 - 3_600_000, id: 'x3', cpu: 50 }),
      logEvent({ ray: 'bot', path: '/wp-login.php', at: reqs[4].at + 10, cpu: 50 }),
    ];
    const invocations = [...unrelated, ...eventsFor(reqs)].map(fromWorkersLog);
    const match = matchRun({ ...run(reqs), invocations });
    assert.equal(match.matches.size, 10);
    for (const request of reqs) assert.equal(match.matches.get(request).cpuMs, 2);
  });

  it('counts a record that arrives twice once', () => {
    const reqs = requests(5);
    const events = eventsFor(reqs);
    const match = matchRun({ ...run(reqs), invocations: [...events, ...events].map(fromWorkersLog) });
    assert.equal(match.tied, 5);
    assert.equal(match.matches.size, 5);
  });

  it('accepts no record without the request\'s own Ray ID, however the counts line up', () => {
    const reqs = requests(400);
    // 400 records for the same URLs, at the same times, from this Worker and
    // version, but triggered by other requests.
    const foreign = eventsFor(reqs).map((e, i) => {
      e.$metadata.rayId = `elsewhere${i}-SEA`;
      e.$metadata.requestId = `req-elsewhere-${i}`;
      return e;
    });
    const match = matchRun({ ...run(reqs), invocations: foreign.map(fromWorkersLog) });
    assert.equal(match.tied, 400);
    assert.equal(match.matches.size, 0);
    assert.equal(isComplete(match, reqs), false);
  });

  it('leaves a request unmatched when its record has no Ray ID', () => {
    const reqs = requests(3);
    const events = eventsFor(reqs);
    delete events[1].$metadata.rayId;
    const match = matchRun({ ...run(reqs), invocations: events.map(fromWorkersLog) });
    assert.equal(match.matches.size, 2);
    assert.equal(match.matches.has(reqs[1]), false);
  });

  it('trusts neither of two different records that claim the same Ray ID', () => {
    const reqs = requests(2);
    const events = eventsFor(reqs);
    const impostor = logEvent({ ray: 'r0', at: reqs[0].at + 70, id: 'other-invocation', cpu: 1 });
    const match = matchRun({ ...run(reqs), invocations: [...events, impostor].map(fromWorkersLog) });
    assert.equal(match.matches.has(reqs[0]), false);
    assert.equal(match.matches.has(reqs[1]), true);
  });
});

describe('summariseRoute and decide', () => {
  const connected = { connection: 'passes', fixtures: 'loaded' };

  function routeWith(reqs, match) {
    return { key: '/api/sites', requests: reqs.length, expected: reqs.length, problems: {}, cpu: summariseRoute(reqs, match.matches) };
  }

  it('is Rule 4 only when every request has a record and the p99 is under target', () => {
    const reqs = requests(100);
    const match = matchRun({ ...run(reqs), invocations: eventsFor(reqs).map(fromWorkersLog) });
    const route = routeWith(reqs, match);
    assert.equal(route.cpu.complete, true);
    assert.equal(route.cpu.rest, 99);
    assert.match(decide({ ...connected, routes: [route], cpuComplete: true }), /Rule 4/);
  });

  it('decides nothing from partial logs (8 records for 400 requests)', () => {
    const reqs = [
      ...requests(100, '/', '/', 0),
      ...requests(100, '/api/sites', '/api/sites', 100),
      ...requests(100, '/api/sites/freight-depot', '/api/sites/freight-depot', 200),
      ...requests(100, '/dev?site=freight-depot&state=t0', '/dev', 300),
    ];
    const some = eventsFor(reqs.filter((_, i) => i % 50 === 0));
    assert.equal(some.length, 8);
    const match = matchRun({ ...run(reqs), invocations: some.map(fromWorkersLog) });
    const routes = ['/', '/api/sites', '/api/sites/freight-depot', '/dev'].map((key) => {
      const mine = reqs.filter((r) => r.route === key);
      return { key, requests: mine.length, expected: mine.length, problems: {}, cpu: summariseRoute(mine, match.matches) };
    });
    assert.ok(routes.every((r) => r.cpu.complete === false));
    const rule = decide({ ...connected, routes, cpuComplete: false });
    assert.doesNotMatch(rule, /Rule 4|Rule 5/);
    assert.match(rule, /Not decided: CPU incomplete/);
  });

  it('decides nothing from empty logs', () => {
    const reqs = requests(100);
    const match = matchRun({ ...run(reqs), invocations: [] });
    const rule = decide({ ...connected, routes: [routeWith(reqs, match)], cpuComplete: false });
    assert.doesNotMatch(rule, /Rule 4|Rule 5/);
  });

  it('is Rule 5 for an exceededCpu outcome or a p99 at or over 8 ms', () => {
    const reqs = requests(100);
    const exceeded = eventsFor(reqs);
    exceeded[40].$workers.outcome = 'exceededCpu';
    const m1 = matchRun({ ...run(reqs), invocations: exceeded.map(fromWorkersLog) });
    assert.match(decide({ ...connected, routes: [routeWith(reqs, m1)], cpuComplete: true }), /Rule 5.*exceededCpu/s);

    const slow = eventsFor(reqs, { cpu: 9 });
    const m2 = matchRun({ ...run(reqs), invocations: slow.map(fromWorkersLog) });
    assert.match(decide({ ...connected, routes: [routeWith(reqs, m2)], cpuComplete: true }), /Rule 5.*8 ms/s);
  });

  it('decides nothing when no route was requested (REQUESTS=0)', () => {
    const rule = decide({ ...connected, routes: [], cpuComplete: true });
    assert.doesNotMatch(rule, /Rule 4|Rule 5/);
    assert.match(rule, /no routes measured/);
    assert.equal(isComplete({ matches: new Map() }, []), false);
  });

  /**
   * /dev requests, some cut off with Error 1102. `outcomes[i]` is request i's
   * logged outcome, or null for a request with no record.
   */
  function cutOffRoute(outcomes, cutOff = (i) => i >= 95) {
    const reqs = requests(outcomes.length, '/dev?site=freight-depot&state=t0', '/dev').map((r, i) => ({
      ...r,
      problem: cutOff(i) ? RESOURCE_LIMIT : null,
    }));
    const events = reqs
      .map((r, i) => (outcomes[i] ? logEvent({ ray: r.rayId, path: r.path, at: r.at + 50, outcome: outcomes[i] }) : null))
      .filter(Boolean);
    const match = matchRun({ ...run(reqs), invocations: events.map(fromWorkersLog) });
    const cutOffs = reqs.filter((r) => r.problem).length;
    return {
      ...routeWith(reqs, match),
      key: '/dev',
      expected: reqs.length - cutOffs,
      problems: cutOffs ? { [RESOURCE_LIMIT]: cutOffs } : {},
    };
  }
  const hundred = (last5) => Array.from({ length: 100 }, (_, i) => (i >= 95 ? last5 : 'ok'));

  it('decides on requests Cloudflare cut off, even with no CPU records, without naming a cause', () => {
    const rule = decide({ ...connected, routes: [cutOffRoute(Array(100).fill(null))], cpuComplete: false });
    assert.match(rule, /^\*\*Cut off: cause not confirmed\.\*\*.*cut off 5 requests with Error 1102 on `\/dev`/s);
    assert.match(rule, /0 `exceededCpu`, 0 `exceededMemory`, 5 with no confirmed cause/);
    assert.match(rule, /`exceededMemory` means reducing the route's memory use/);
  });

  it('is Rule 5 for cut-offs only when every one matched an exceededCpu invocation', () => {
    const rule = decide({ ...connected, routes: [cutOffRoute(hundred('exceededCpu'))], cpuComplete: true });
    assert.match(rule, /^\*\*Rule 5\.\*\*.*5 `exceededCpu`, 0 `exceededMemory`, 0 with no confirmed cause/s);
  });

  it("keeps a cut-off's cause when other requests on the route have no record, and doesn't offer Paid for memory", () => {
    // Three requests: the first answered and has no record; the other two were cut off, both logged as exceededMemory.
    const route = cutOffRoute([null, 'exceededMemory', 'exceededMemory'], (i) => i > 0);
    assert.equal(route.cpu.complete, false);
    const rule = decide({ ...connected, routes: [route], cpuComplete: false });
    assert.match(rule, /^\*\*Cut off: memory\.\*\*.*0 `exceededCpu`, 2 `exceededMemory`, 0 with no confirmed cause/s);
    assert.match(rule, /Workers Paid doesn't fix it/);
  });

  it('reports mixed causes as they are, with complete records', () => {
    const route = cutOffRoute(['ok', 'exceededCpu', 'exceededMemory'], (i) => i > 0);
    assert.equal(route.cpu.complete, true);
    const rule = decide({ ...connected, routes: [route], cpuComplete: true });
    assert.match(rule, /^\*\*Cut off: causes mixed or not all confirmed\.\*\*.*1 `exceededCpu`, 1 `exceededMemory`, 0 with no confirmed cause/s);
  });

  it('is still Rule 3 when a cut-off comes with a wrong answer', () => {
    const reqs = requests(100, '/dev?site=freight-depot&state=t0', '/dev');
    const match = matchRun({ ...run(reqs), invocations: eventsFor(reqs).map(fromWorkersLog) });
    const route = { ...routeWith(reqs, match), expected: 94, problems: { [RESOURCE_LIMIT]: 5, 'not t0': 1 } };
    assert.match(decide({ ...connected, routes: [route], cpuComplete: true }), /Rule 3/);
  });

  it('puts the connection and the fixtures before any CPU verdict', () => {
    assert.match(decide({ connection: 'pending', fixtures: 'empty', routes: [], cpuComplete: false }), /Rule 2/);
    assert.match(decide({ connection: 'fails', fixtures: 'empty', routes: [], cpuComplete: false }), /Rule 1/);
    assert.match(decide({ connection: 'passes', fixtures: 'empty', routes: [], cpuComplete: false }), /pages and CPU pending/);
  });
});

describe('connectionStatus', () => {
  const ok = { databaseUrl: 'set', connected: true, parameterized: true, readModel: {}, ms: { connect: 3, query: 1 } };
  const refused = { databaseUrl: 'set', connected: false, failure: { kind: 'closed-while-connecting', code: null }, ms: {} };

  it("passes when the app's route passes, whether or not direct does", () => {
    assert.equal(connectionStatus({ route: 'hyperdrive', ...ok, direct: refused }), 'passes');
    assert.equal(connectionStatus({ route: 'direct', ...ok }), 'passes');
  });

  it('fails only when Hyperdrive and direct were both set up, checked and refused', () => {
    assert.equal(connectionStatus({ route: 'hyperdrive', ...refused, direct: refused }), 'fails');
  });

  it('is pending while a route is missing, or only the route the app does not use connects', () => {
    assert.equal(connectionStatus({ route: 'direct', ...refused }), 'pending'); // Hyperdrive not set up
    assert.equal(connectionStatus({ route: 'hyperdrive', ...refused }), 'pending'); // no direct secret
    assert.equal(connectionStatus({ route: 'hyperdrive', ...refused, direct: ok }), 'pending');
    assert.equal(connectionStatus({ route: 'hyperdrive', ...ok, parameterized: false, direct: refused }), 'fails');
    assert.equal(connectionStatus(null), 'pending');
    assert.equal(connectionStatus({ route: 'hyperdrive', databaseUrl: 'missing', connected: false }), 'pending');
    // An answer from before this change has no route: it was the direct one.
    assert.equal(connectionStatus({ ...refused }), 'pending');
  });

  it('reports both routes, and why the direct one failed', () => {
    const base = {
      tested: 'abc123',
      certificate: 'Verify return code: 19 (self-signed certificate in certificate chain)',
      cpu: { complete: false, notes: [] },
      routes: [],
      requestsPerRoute: 100,
      host: 'sagas-app-test.example.workers.dev',
      startedAt: T0,
      finishedAt: T0 + 1000,
      rule: 'x',
    };
    const report = renderReport({
      ...base,
      connection: { last: { route: 'hyperdrive', ...ok, readModel: { public: 24 }, direct: { ...refused, tls: 'verify-full' } } },
    });
    assert.match(report, /Connection: Hyperdrive, the app's route \| \*\*Passes\.\*\*.*24 rows in `public`/);
    assert.match(report, /Connection: direct \| \*\*Failed:\*\* closed-while-connecting\. The database's certificate doesn't chain/);
    assert.match(report, /sslmode=verify-full/);
    assert.doesNotMatch(report, /pending|fails\*\*/);

    const failed = renderReport({ ...base, connection: { last: { route: 'hyperdrive', ...refused, direct: refused } } });
    assert.match(failed, /connection \*\*fails\*\*/);
    const missing = renderReport({ ...base, connection: { last: { route: 'direct', ...refused } } });
    assert.match(missing, /Hyperdrive: not set up/);
    assert.match(missing, /connection is \*\*pending\*\*/);
  });
});

describe('collectCpu', () => {
  const noWait = () => Promise.resolve();

  it('keeps polling while logs arrive, and stops when every request has a record', async () => {
    const reqs = requests(10);
    const all = eventsFor(reqs).map(fromWorkersLog);
    let polls = 0;
    const result = await collectCpu({
      run: run(reqs),
      readLogs: async () => ({ invocations: all.slice(0, ++polls * 4) }),
      readTail: () => ({ problem: 'not used' }),
      wait: noWait,
    });
    assert.equal(result.complete, true);
    assert.equal(result.source, 'Workers Logs');
    assert.equal(polls, 3);
  });

  it('says in the report how many matched records had no script version', async () => {
    const reqs = requests(4);
    const invocations = eventsFor(reqs)
      .map((event, i) => (i === 0 ? { ...event, $workers: { ...event.$workers, scriptVersion: undefined } } : event))
      .map(fromWorkersLog);
    const result = await collectCpu({
      run: run(reqs),
      readLogs: async () => ({ invocations }),
      readTail: () => ({ problem: 'not used' }),
      wait: noWait,
    });
    assert.equal(result.complete, true);
    assert.deepEqual(result.notes, ['Workers Logs: 1 of the matched records had no script version, so they were matched by Ray ID alone']);
  });

  it('falls back to tail when the logs stay partial', async () => {
    const reqs = requests(10);
    const tailEvents = reqs.map((r) => ({
      scriptName: SCRIPT,
      eventTimestamp: r.at + 50,
      cpuTime: 3,
      wallTime: 20,
      outcome: 'ok',
      event: { request: { url: `${BASE}${r.path}`, headers: { 'cf-ray': `${r.rayId}-SEA` } } },
    }));
    const result = await collectCpu({
      run: run(reqs),
      readLogs: async () => ({ invocations: eventsFor(reqs.slice(0, 3)).map(fromWorkersLog) }),
      readTail: () => ({ invocations: tailEvents.map(fromTail) }),
      polls: 2,
      wait: noWait,
    });
    assert.equal(result.complete, true);
    assert.equal(result.source, 'wrangler tail');
    assert.match(result.notes.join(' '), /3 of 10/);
  });

  /** A `wrangler tail` event for one request. */
  const tailEvent = (r, outcome) => ({
    scriptName: SCRIPT,
    eventTimestamp: r.at + 50,
    cpuTime: 3,
    wallTime: 20,
    outcome,
    event: { request: { url: `${BASE}${r.path}`, headers: { 'cf-ray': `${r.rayId}-SEA` } } },
  });
  /** Three /dev requests; the last one was cut off with Error 1102. */
  const cutOffRun = () =>
    requests(3, '/dev?site=freight-depot&state=t0', '/dev').map((r, i) => ({ ...r, problem: i === 2 ? RESOURCE_LIMIT : null }));

  it("keeps a cut-off's cause from the tail when Workers Logs is the source chosen for CPU", async () => {
    const reqs = cutOffRun();
    const result = await collectCpu({
      run: run(reqs),
      // Workers Logs covers the two answered requests; only the tail has the cut-off, as exceededMemory.
      readLogs: async () => ({ invocations: eventsFor(reqs.slice(0, 2)).map(fromWorkersLog) }),
      readTail: () => ({ invocations: [tailEvent(reqs[2], 'exceededMemory')].map(fromTail) }),
      polls: 1,
      wait: noWait,
    });
    assert.equal(result.source, 'Workers Logs');
    const cpu = summariseRoute(reqs, result.match.matches, result.causeMatches);
    assert.deepEqual(cpu.cutOffs, { cpu: 0, memory: 1, unconfirmed: 0 });
    const route = { key: '/dev', requests: 3, expected: 2, problems: { [RESOURCE_LIMIT]: 1 }, cpu };
    assert.match(decide({ connection: 'passes', fixtures: 'loaded', routes: [route], cpuComplete: false }), /^\*\*Cut off: memory\.\*\*/);
  });

  it("leaves a cut-off's cause unconfirmed when the sources disagree", async () => {
    const reqs = cutOffRun();
    const logged = eventsFor(reqs.slice(0, 2)).concat(logEvent({ ray: reqs[2].rayId, path: reqs[2].path, at: reqs[2].at + 50, outcome: 'exceededCpu' }));
    const result = await collectCpu({
      run: run(reqs),
      // Workers Logs has the cut-off as exceededCpu; the tail has the same request as exceededMemory.
      readLogs: async () => ({ invocations: logged.slice(1).map(fromWorkersLog) }),
      readTail: () => ({ invocations: [tailEvent(reqs[2], 'exceededMemory')].map(fromTail) }),
      polls: 1,
      wait: noWait,
    });
    assert.deepEqual(summariseRoute(reqs, result.match.matches, result.causeMatches).cutOffs, { cpu: 0, memory: 0, unconfirmed: 1 });
  });

  it('ignores a source with no outcome for a cut-off, and an outcome of unknown', async () => {
    const reqs = cutOffRun();
    const result = await collectCpu({
      run: run(reqs),
      readLogs: async () => ({ invocations: [logEvent({ ray: reqs[2].rayId, path: reqs[2].path, at: reqs[2].at + 50, outcome: 'exceededCpu' })].map(fromWorkersLog) }),
      readTail: () => ({ invocations: [tailEvent(reqs[2], undefined)].map(fromTail) }),
      polls: 1,
      wait: noWait,
    });
    assert.deepEqual(summariseRoute(reqs, result.match.matches, result.causeMatches).cutOffs, { cpu: 1, memory: 0, unconfirmed: 0 });
  });

  it('calls zero requests incomplete, not complete', async () => {
    const result = await collectCpu({
      run: run([]),
      readLogs: async () => ({ invocations: [] }),
      readTail: () => ({ invocations: [] }),
      polls: 1,
      wait: noWait,
    });
    assert.equal(result.complete, false);
  });

  it('survives a telemetry request that fails, tries tail, and reports incomplete', async () => {
    const reqs = requests(10);
    const failingFetch = () => Promise.reject(new TypeError('fetch failed'));
    const result = await collectCpu({
      run: run(reqs),
      readLogs: () =>
        queryWorkersLogs({ fetchImpl: failingFetch, apiBase: 'https://api.invalid', account: 'a', token: 't', scriptName: SCRIPT, from: 0, to: 1 }),
      readTail: () => ({ problem: 'wrangler tail: 12 events, none with CPU time' }),
      wait: noWait,
    });
    assert.equal(result.complete, false);
    assert.match(result.notes.join(' '), /request failed \(TypeError\)/);
    assert.match(result.notes.join(' '), /none with CPU time/);
  });
});

describe('queryWorkersLogs', () => {
  it('reports a refusal with its Cloudflare error codes, never throwing', async () => {
    const refusing = async () =>
      new Response(JSON.stringify({ success: false, errors: [{ code: 10000 }] }), { status: 403 });
    const result = await queryWorkersLogs({ fetchImpl: refusing, apiBase: 'x', account: 'a', token: 't', scriptName: SCRIPT, from: 0, to: 1 });
    assert.equal(result.problem, 'Workers Logs: HTTP 403, Cloudflare error codes 10000');
  });

  it('pages through the results', async () => {
    const reqs = requests(250);
    const events = eventsFor(reqs);
    const bodies = [];
    const paging = async (_url, init) => {
      const body = JSON.parse(init.body);
      bodies.push(body);
      const start = body.offset ? events.findIndex((e) => e.$metadata.id === body.offset) + 1 : 0;
      const page = events.slice(start, start + body.limit);
      return new Response(JSON.stringify({ success: true, result: { events: { events: page } } }));
    };
    const result = await queryWorkersLogs({ fetchImpl: paging, apiBase: 'x', account: 'a', token: 't', scriptName: SCRIPT, from: 0, to: 1 });
    assert.equal(result.invocations.length, 250);
    assert.equal(bodies.length, 3);
    assert.equal(bodies[1].offsetDirection, 'next');
  });
});

describe('devPageProblem', () => {
  // t0 and t1 share their records' text; their summary lines tell them apart.
  const fixtures = {
    siteName: 'The Freight Depot',
    states: [
      { summary: '3 claim(s) · integrity 19/100 · 7 contributions applied', recordTexts: ['The office at the front.', 'What was on the lot before.'] },
      { summary: '6 claim(s) · integrity 44/100 · 16 contributions applied', recordTexts: ['The office at the front.', 'What was on the lot before.'] },
      { summary: '7 claim(s) · integrity 57/100 · 22 contributions applied', recordTexts: ['The office at the front.', 'What was on the lot before.', 'The dock burned in 1962.'] },
      { summary: '10 claim(s) · integrity 81/100 · 36 contributions applied', recordTexts: ['The office at the front.', 'What was on the lot before.', 'The dock burned in 1962.', "Ana's photo of the sign."] },
    ],
  };
  const escape = (text) => text.replaceAll('&', '&amp;').replaceAll("'", '&#x27;');
  /** A page as React renders it: visible state, then the same data again in the script payload. */
  const page = (label, state, payload = state) =>
    `<h1>The Freight Depot</h1><span>Viewing <!-- -->t${label}</span>` +
    `<p>${escape(fixtures.states[state].summary).replace(' · ', ' ·<!-- --> ')}</p>` +
    fixtures.states[state].recordTexts.map((text) => `<p>${escape(text)}</p>`).join('') +
    `<script>self.__next_f.push([1,${JSON.stringify(JSON.stringify(fixtures.states[payload]))}])</script>`;

  it('passes the right state, apostrophes and React separators included', () => {
    for (const i of [0, 1, 2, 3]) assert.equal(devPageProblem(page(i, i), i, fixtures), null);
  });

  it('fails a page that shows another state under the right label', () => {
    assert.match(devPageProblem(page(0, 1), 0, fixtures), /summary line/);
    assert.match(devPageProblem(page(3, 2), 3, fixtures), /summary line/);
  });

  it('fails content that is only in the script payload', () => {
    const payloadOnly = `<h1>The Freight Depot</h1><span>Viewing t2</span><p>${fixtures.states[2].summary}</p>` +
      `<script>self.__next_f.push([1,${JSON.stringify(fixtures.states[2].recordTexts.join(' '))}])</script>`;
    assert.match(devPageProblem(payloadOnly, 2, fixtures), /1 of t2's records missing|3 of t2's records missing/);
    const labelOnlyInScript = page(2, 2).replace('<span>Viewing <!-- -->t2</span>', '<script>"Viewing t2"</script>');
    assert.match(devPageProblem(labelOnlyInScript, 2, fixtures), /not t2/);
  });

  it('fails records missing from the page, or from a later state', () => {
    const missing = page(3, 3).replace(`<p>${escape("Ana's photo of the sign.")}</p>`, '');
    assert.match(devPageProblem(missing, 3, fixtures), /1 of t3's records missing/);
    const leaked = page(2, 2).replace('</h1>', `</h1><p>${escape("Ana's photo of the sign.")}</p>`);
    assert.match(devPageProblem(leaked, 2, fixtures), /1 records from a later state/);
  });

  it("passes a later record's words that the state already holds elsewhere", () => {
    // N7: at t1 a claim shows the words it was given in; t2's transcript repeats them.
    const words = 'The dock burned in 1962.';
    const shown = page(1, 1).replace('</h1>', `</h1><p>${words}</p>`);
    assert.match(devPageProblem(shown, 1, fixtures), /1 records from a later state/);
    const holds = structuredClone(fixtures);
    holds.states[1].ownTexts = [words];
    assert.equal(devPageProblem(shown, 1, holds), null);
  });
});

describe('verifyFull', () => {
  const BASE_URL = 'postgresql://postgres.ref:p%40ss%3Bw0rd@aws-0-us-west-2.pooler.supabase.com:6543/postgres';

  it('adds verify-full to a string without a mode, leaving the rest exactly as stored', () => {
    const { connectionString, before } = verifyFull(BASE_URL);
    assert.equal(connectionString, `${BASE_URL}?sslmode=verify-full`);
    assert.equal(before, null);
  });

  it('replaces every other mode, keeping the other parameters', () => {
    for (const mode of ['disable', 'allow', 'prefer', 'require', 'verify-ca', 'no-verify']) {
      const { connectionString, before } = verifyFull(`${BASE_URL}?application_name=sagas&sslmode=${mode}&connect_timeout=10`);
      assert.equal(connectionString, `${BASE_URL}?application_name=sagas&connect_timeout=10&sslmode=verify-full`);
      assert.equal(before, mode);
    }
  });

  it('leaves one sslmode, drops ssl=, and keeps libpq mode, where verify-full still checks everything', () => {
    const { connectionString, before } = verifyFull(`${BASE_URL}?sslmode=require&ssl=0&uselibpqcompat=true&sslmode=disable`);
    const query = new URL(connectionString).searchParams;
    assert.deepEqual(query.getAll('sslmode'), ['verify-full']);
    assert.equal(query.has('ssl'), false);
    assert.equal(query.get('uselibpqcompat'), 'true');
    assert.equal(before, 'require, disable');
    assert.equal(verifyFull(`${BASE_URL}?sslmode=whatever`).before, 'another value');
  });

  it('refuses certificate files and strings that are not Postgres URLs, without echoing them', () => {
    const secret = 'p%40ss%3Bw0rd';
    for (const bad of [`${BASE_URL}?sslrootcert=/etc/ca.crt`, `${BASE_URL}?sslkey=k.pem`, `mysql://u:${secret}@h/db`, `u:${secret}@h/db`, '', `${BASE_URL}#frag`]) {
      assert.throws(
        () => verifyFull(bad),
        (error) => error instanceof Error && !error.message.includes(secret) && !error.message.includes('pooler'),
      );
    }
    assert.throws(() => verifyFull(undefined), /empty/);
  });

  it('refuses a # anywhere, even a bare one at the end, and keeps an encoded %23', () => {
    // A bare trailing # has an empty fragment, so `new URL(...).hash` is ''.
    for (const bad of [`${BASE_URL}#`, `${BASE_URL}?sslmode=disable#`, `${BASE_URL}#?sslmode=disable`, 'postgresql://u:p#w@h/db']) {
      assert.throws(() => verifyFull(bad), /#/);
    }
    const encoded = 'postgresql://u:p%23w@h.example.com:6543/postgres';
    assert.equal(verifyFull(encoded).connectionString, `${encoded}?sslmode=verify-full`);
  });

  it('gives pg itself a string that checks the certificate and the host, however the input was written', () => {
    // The pinned pg's own parser, from apps/web's dependencies.
    const fromWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url));
    const { parse } = createRequire(fromWeb.resolve('pg'))('pg-connection-string');
    const inputs = [
      BASE_URL,
      `${BASE_URL}?`,
      `${BASE_URL}?sslmode=disable`,
      `${BASE_URL}?ssl=0`,
      `${BASE_URL}?ssl=false&sslmode=no-verify`,
      `${BASE_URL}?sslmode=require&uselibpqcompat=true`,
      `${BASE_URL}?sslmode=prefer&uselibpqcompat=true&application_name=sagas`,
      `${BASE_URL}?ss%6Cmode=disable`,
      `${BASE_URL}?a=1?sslmode=disable`,
      `${BASE_URL}?sslmode=disable&&sslmode=allow`,
      'postgresql://u:p%zz w@h.example.com:5432/postgres?sslmode=disable',
      'postgres://u:%2F%3F%40@h.example.com/db?sslmode=verify-ca',
    ];
    for (const input of inputs) {
      const config = parse(verifyFull(input).connectionString);
      assert.equal(config.sslmode, 'verify-full', input);
      assert.equal(typeof config.ssl, 'object', input);
      assert.notEqual(config.ssl.rejectUnauthorized, false, input);
      assert.equal(config.ssl.checkServerIdentity, undefined, input);
    }
  });
});

describe('helpers', () => {
  it('splits the indented JSON wrangler tail prints, braces inside strings included', () => {
    const text = `${JSON.stringify({ a: '{not a brace}' }, null, 4)}\nnoise\n${JSON.stringify({ b: 2 }, null, 4)}`;
    assert.deepEqual(splitJsonObjects(text), [{ a: '{not a brace}' }, { b: 2 }]);
  });

  it('takes the nearest-rank percentile', () => {
    const values = Array.from({ length: 99 }, (_, i) => i + 1);
    assert.equal(percentile(values, 99), 99);
    assert.equal(percentile(values, 50), 50);
    assert.equal(percentile([], 99), null);
  });
});

describe('a failed read-model count', () => {
  // What the connection check returns when Hyperdrive connects and runs the
  // $1 query, the count then fails on a missing column, and direct is refused.
  const answer = {
    route: 'hyperdrive',
    databaseUrl: 'set',
    tls: 'not set',
    connected: true,
    parameterized: true,
    ms: { connect: 4, query: 2 },
    readModelFailure: { kind: 'database', code: '42703' },
    direct: { databaseUrl: 'set', tls: 'verify-full', connected: false, failure: { kind: 'closed-while-connecting', code: null }, ms: {} },
  };

  it('leaves the connection passing, and only the fixtures unknown', () => {
    assert.equal(connectionStatus(answer), 'passes');
    assert.equal(fixturesStatus(answer), 'unknown');
    const rule = decide({ connection: 'passes', fixtures: 'unknown', routes: [], cpuComplete: false });
    assert.match(rule, /Connection passes; pages and CPU pending/);
    assert.match(rule, /couldn't be counted/);
    assert.doesNotMatch(rule, /Rule 1|Render/);
  });

  it('is reported beside the passing connection', () => {
    const report = renderReport({
      tested: 'abc123',
      certificate: 'Verify return code: 19 (self-signed certificate in certificate chain)',
      cpu: { complete: false, notes: [] },
      routes: [],
      requestsPerRoute: 100,
      host: 'sagas-app-test.example.workers.dev',
      startedAt: T0,
      finishedAt: T0 + 1000,
      rule: 'x',
      connection: { last: answer },
    });
    assert.match(report, /Hyperdrive, the app's route \| \*\*Passes\.\*\*.*count failed, database \(code 42703\); the connection result above stands/);
    assert.doesNotMatch(report, /connection \*\*fails\*\*/);
  });

  it('tells loaded, empty and unknown apart', () => {
    assert.equal(fixturesStatus({ readModel: { public: 24, sagas: 0 } }), 'loaded');
    assert.equal(fixturesStatus({ readModel: { public: 0 } }), 'empty');
    assert.equal(fixturesStatus({ readModel: {} }), 'empty');
    assert.equal(fixturesStatus(null), 'empty');
  });
});

describe('termsPageProblem', () => {
  const markdown = readFileSync(new URL('../../docs/TERMS.md', import.meta.url), 'utf8');
  const escape = (text) => text.replaceAll('&', '&amp;').replaceAll("'", '&#39;').replaceAll('"', '&quot;');
  /** The document as the page shows it, one element per line, the way @sagas/terms renders it. */
  const article = (source) =>
    source
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => {
        const heading = /^(#{1,6})\s+(.+)$/.exec(line);
        const html = escape(heading ? heading[2] : line).replace(/`([^`]+)`/g, '<code>$1</code>');
        return heading ? `<h${heading[1].length}>${html}</h${heading[1].length}>` : `<p>${html}</p>`;
      })
      .join('\n');
  // Next.js repeats the content in its script payload.
  const page = (body) =>
    `<html><head><title>Contributor terms · Sagas</title></head><body><main>${body}</main>` +
    `<script>self.__next_f.push([1,${JSON.stringify(markdown)}])</script></body></html>`;

  it('passes the page that shows the whole document', () => {
    assert.equal(termsPageProblem(page(article(markdown)), markdown), null);
  });

  it('fails a page whose text is only in the script payload, such as an error page', () => {
    assert.match(termsPageProblem(page('<h1>Internal Server Error</h1>'), markdown), /heading missing/);
  });

  it('fails a missing heading, headings out of order, and another version', () => {
    const headings = [...markdown.matchAll(/^#{1,6}\s+.+$/gm)].map((m) => m[0]);
    assert.ok(headings.length > 2);
    const without = markdown.replace(headings[2], '');
    assert.match(termsPageProblem(page(article(without)), markdown), /heading missing or out of order/);
    const swapped = markdown.replace(headings[1], 'SWAP').replace(headings[2], headings[1]).replace('SWAP', headings[2]);
    assert.match(termsPageProblem(page(article(swapped)), markdown), /out of order/);
    const older = markdown.replace(/^Version `[^`]+`/m, 'Version `provisional-0.1`');
    assert.match(termsPageProblem(page(article(older)), markdown), /not version/);
  });
});

describe('httpProblem', () => {
  const cloudflarePage =
    '<html><head><title>Worker exceeded resource limits</title><script>window._cf_chl = 1;</script></head><body>' +
    '<h1><span class="cf-error-type">Error</span> <span class="cf-error-code">1102</span></h1>' +
    '<h2 class="cf-subheadline">Worker exceeded resource limits</h2><p>Ray ID: a6551102eb85fd25</p></body></html>';

  it("names a request Cloudflare cut off (Error 1102), in each of Cloudflare's forms", () => {
    assert.equal(httpProblem(503, 'error code: 1102'), RESOURCE_LIMIT);
    assert.equal(httpProblem(503, 'error code: 1102\n'), RESOURCE_LIMIT);
    assert.equal(httpProblem(503, cloudflarePage), RESOURCE_LIMIT);
    assert.equal(httpProblem(503, '<span class="cf-error-code">1102</span>'), RESOURCE_LIMIT);
    assert.equal(httpProblem(503, '<h2 class="cf-subheadline">Worker  exceeded <!-- -->resource limits</h2>'), RESOURCE_LIMIT);
  });

  it('keeps every other answer as its status, the code or the words outside rendered markup included', () => {
    assert.equal(httpProblem(503, 'Service Unavailable'), 'HTTP 503');
    assert.equal(httpProblem(503, null), 'HTTP 503');
    assert.equal(httpProblem(500, 'error code: 1102'), 'HTTP 500');
    assert.equal(httpProblem(500, cloudflarePage), 'HTTP 500');
    assert.equal(httpProblem(503, 'Service unavailable. Support reference: 1102'), 'HTTP 503');
    assert.equal(httpProblem(503, 'Ray ID: a6551102eb85fd25'), 'HTTP 503');
    assert.equal(httpProblem(503, 'error code: 1102 (see support reference 7)'), 'HTTP 503');
    const maintenance = (extra) => `<html><body><h1>Down for maintenance</h1>${extra}</body></html>`;
    assert.equal(httpProblem(503, maintenance('<script>log("Worker exceeded resource limits")</script>')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<!-- <h2>Worker exceeded resource limits</h2> -->')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<!-- <span class="cf-error-code">1102</span> -->')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<template><h2>Worker exceeded resource limits</h2></template>')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<p>Worker exceeded resource limits</p>')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<section hidden><h2>Worker exceeded resource limits</h2></section>')), 'HTTP 503');
    assert.equal(httpProblem(503, maintenance('<div hidden=""><div><span class="cf-error-code">1102</span></div></div>')), 'HTTP 503');
  });
});

describe('the place routes since M6–M8', () => {
  const fixture = JSON.parse(readFileSync(new URL('../../packages/fixtures/states/freight-depot.t3.json', import.meta.url), 'utf8'));
  const names = ['1114 Hays Street', '1116 Hays Street', "Gaskell's Lunch Counter", 'The Freight Depot', 'The Hoefer bench', 'The corner shop'];
  const expected = {
    slug: 'freight-depot',
    claimIds: fixture.claims.map((claimState) => claimState.claim.id).sort(),
    recordIds: fixture.records.map((record) => record.id).sort(),
  };
  /** What GET /api/sites/freight-depot answers: the public state plus its discovery entry. */
  const answer = () => ({
    ...fixture,
    site: { id: 'site-freight-depot', slug: 'freight-depot', name: 'The Freight Depot' },
    records: fixture.records.map((record) => ({ ...record, text: record.text?.replace(/\d+/g, '█') })),
  });

  it('passes the list by names, whatever the public slugs and order', () => {
    const sites = [...names].reverse().map((name, i) => ({ id: `site-${i}`, slug: `public-${i}`, name }));
    assert.equal(sitesListProblem({ sites }, names), null);
  });

  it('fails a list with a place missing or added, or no list', () => {
    const sites = names.map((name) => ({ name }));
    assert.match(sitesListProblem({ sites: sites.slice(1) }, names), /^places /);
    assert.match(sitesListProblem({ sites: [...sites, { name: 'Somewhere else' }] }, names), /Somewhere else/);
    assert.equal(sitesListProblem({ error: 'Site not found.' }, names), 'no list of places');
  });

  it('passes the place with masked text and a field the hosted rows still have', () => {
    const stale = answer();
    stale.claims[0] = { ...stale.claims[0], contested: true };
    assert.equal(placeProblem(stale, expected), null);
  });

  it('fails another place, a missing claim or a missing record', () => {
    assert.equal(placeProblem({ ...answer(), site: { slug: 'corner-shop' } }, expected), 'not freight-depot');
    assert.equal(placeProblem({ ...answer(), claims: answer().claims.slice(1) }, expected), 'claims differ from the fixture');
    assert.equal(placeProblem({ ...answer(), records: answer().records.slice(1) }, expected), 'records differ from the fixture');
    assert.equal(placeProblem({ error: 'Site not found.' }, expected), 'not freight-depot');
  });

  it("passes a place's page by its <h1>, apostrophes and React separators included", () => {
    const payload = `<script>self.__next_f.push([1,${JSON.stringify("<h1>Gaskell's Lunch Counter</h1>")}])</script>`;
    assert.equal(sitePageProblem(`<header><h1>Gaskell&#x27;s <!-- -->Lunch Counter</h1></header>${payload}`, "Gaskell's Lunch Counter"), null);
    assert.equal(sitePageProblem(`<h1 class="title">The Freight Depot</h1>`, 'The Freight Depot'), null);
    const notHidden = '<div class="hidden" aria-hidden="true" data-hidden><input hidden><h1>The Freight Depot</h1></div>';
    assert.equal(sitePageProblem(notHidden, 'The Freight Depot'), null);
  });

  it('fails a page whose heading is something else, even with the name in a link or the script payload', () => {
    const payload = `<script>self.__next_f.push([1,${JSON.stringify('<h1>The Freight Depot</h1>')}])</script>`;
    const notFound = `<h1>Page not found</h1><nav><a href="/sites/freight-depot">The Freight Depot</a></nav>${payload}`;
    assert.equal(sitePageProblem(notFound, 'The Freight Depot'), 'headed "Page not found", not The Freight Depot');
    assert.equal(sitePageProblem(`<p>The Freight Depot</p>${payload}`, 'The Freight Depot'), 'no page heading');
    assert.match(sitePageProblem('<h1>The Freight Depot, and more</h1>', 'The Freight Depot'), /^headed/);
    assert.equal(
      sitePageProblem('<h1>Page not found</h1><!-- <h1>The Freight Depot</h1> -->', 'The Freight Depot'),
      'headed "Page not found", not The Freight Depot',
    );
    assert.equal(sitePageProblem('<template><h1>The Freight Depot</h1></template>', 'The Freight Depot'), 'no page heading');
    assert.equal(
      sitePageProblem('<h1>Page not found</h1><div hidden><div><p>x</p></div><h1>The Freight Depot</h1></div>', 'The Freight Depot'),
      'headed "Page not found", not The Freight Depot',
    );
    assert.equal(sitePageProblem('<section HIDDEN="until-found"><h1>The Freight Depot</h1></section>', 'The Freight Depot'), 'no page heading');
  });
});
