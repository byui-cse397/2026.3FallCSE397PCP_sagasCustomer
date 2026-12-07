/**
 * Runs the fixture data against the contract.
 *
 * This is the half of the acceptance criteria a machine can check today, before either layer
 * exists: it proves the fixtures actually satisfy the shapes in
 * @sagas/contracts, and that every acceptance criterion points at data that really
 * exhibits the situation it claims to.
 *
 * The other half is yours. Import ACCEPTANCE_CRITERIA into your own test file,
 * feed each case's state through your renderer or your API, and assert the
 * requirement holds. That is the part that catches your bugs; this part only
 * catches ours.
 */

import { describe, expect, it } from 'vitest';
import { graphState, passover, pointsAt, site } from '@sagas/contracts';
import { siteFixtures } from '../src';
import { ACCEPTANCE_CRITERIA, loadAllStates, loadSiteState } from './index';

const states = loadAllStates();

describe('fixtures satisfy the contract', () => {
  it.each(states.map((s) => [`${s.site.slug} ${s.asOf}`, s] as const))('%s parses', (_id, state) => {
    expect(() => graphState.parse(state)).not.toThrow();
  });

  it('every claim traces to a contributor present in the state', () => {
    for (const state of states) {
      const known = new Set(state.contributors.map((c) => c.id));
      for (const c of state.claims) expect(known.has(c.claim.contributorId)).toBe(true);
    }
  });

  it('every contributor is flagged fictional', () => {
    for (const state of states) {
      for (const c of state.contributors) expect(c.fictional).toBe(true);
    }
  });

  it('every dispute carries reasoning', () => {
    for (const state of states) {
      for (const c of state.claims) {
        for (const es of c.detailStatuses) {
          for (const d of es.disputes) expect(d.reasoning.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('a detail is words that appear in the claim it belongs to', () => {
    for (const state of states) {
      for (const c of state.claims) {
        for (const es of c.detailStatuses) {
          const { start, end, text } = es.detail.excerpt;
          expect(c.claim.text.slice(start, end), `"${text}" isn't in ${c.claim.id}`).toBe(text);
        }
      }
    }
  });

  it('a dispute targets a detail that exists on the claim it targets', () => {
    for (const state of states) {
      for (const c of state.claims) {
        for (const es of c.detailStatuses) {
          for (const d of es.disputes) {
            const dispute = state.claims.find((x) => x.claim.id === d.claimId)?.claim;
            expect(dispute?.target.claimId).toBe(c.claim.id);
            expect(dispute?.relation).toBe('dispute');
            expect(pointsAt(dispute!, es.detail.excerpt)).toBe(true);
          }
        }
      }
    }
  });

  it('claims awaiting translation keep their original, and their content terms wait', () => {
    for (const state of states) {
      for (const c of state.claims.filter((c) => c.claim.awaitingTranslation)) {
        expect(c.claim.sourceLanguageText).toBeTruthy();
        expect(c.claim.sourceLanguage).not.toBe('en');
        // What depends on the claim's own content isn't counted until it's
        // rendered. What it gets from evidence and behavior still counts.
        expect(c.score.terms.some((t) => t.name === 'extensions')).toBe(false);
      }
    }
  });
});

describe('site types', () => {
  it('gives every fixture place a type from the list', () => {
    for (const s of loadAllStates()) {
      expect(s.site.type, s.site.slug).not.toBe('other');
    }
  });

  it('accepts a place saved without a type, and refuses a type not on the list', () => {
    const { type: _type, ...untyped } = loadAllStates()[0]!.site;
    expect(site.safeParse(untyped).success).toBe(true);
    expect(site.safeParse({ ...untyped, type: 'castle' }).success).toBe(false);
  });
});

describe('passovers', () => {
  const recorded = siteFixtures.flatMap((f) =>
    f.events.flatMap((e) => (e.kind === 'passover_recorded' ? [e] : [])),
  );

  it('every fixture passover has the contract shape, with its place in an explore session', () => {
    expect(recorded.length).toBeGreaterThan(0);
    for (const e of recorded) {
      const parsed = passover.safeParse({
        id: e.passoverId,
        claimId: e.claimId,
        contributorId: e.actorId,
        kind: e.passoverKind,
        createdAt: e.at,
        sessionId: e.sessionId,
        step: e.step,
      });
      expect(parsed.success, e.id).toBe(true);
    }
  });

  it('steps in one session count up from 1 without gaps', () => {
    const bySession = new Map<string, number[]>();
    for (const e of recorded) bySession.set(e.sessionId, [...(bySession.get(e.sessionId) ?? []), e.step]);
    for (const [id, steps] of bySession) {
      expect(steps, id).toEqual(steps.map((_, i) => i + 1));
    }
  });

  it('refuses a passover with no session', () => {
    expect(
      passover.safeParse({ id: 'p', claimId: 'c', contributorId: 'r', kind: 'dont_know', createdAt: '2026-01-01T00:00:00Z' }).success,
    ).toBe(false);
  });
});

describe('acceptance criteria point at data that exhibits them', () => {
  it.each(ACCEPTANCE_CRITERIA.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    const state = loadSiteState(c.site, c.stateId);
    expect(state).toBeTruthy();
    if (c.subject) {
      // A case can be about a claim, the record it came from, or a person.
      const subject =
        state.claims.find((cl) => cl.claim.id === c.subject) ??
        state.records.find((r) => r.id === c.subject) ??
        state.collections.find((col) => col.id === c.subject) ??
        state.contributors.find((p) => p.id === c.subject);
      expect(subject, `${c.subject} not present in ${c.site} ${c.stateId}`).toBeTruthy();
    }
  });

  it('the affirmation-without-independence case really has that shape', () => {
    const shop = loadSiteState('corner-shop', 't1').claims.find((c) => c.claim.id === 'cl-cs-shop');
    expect(shop?.passover.sounds_right).toBeGreaterThan(0);
    expect(shop?.independentRecordCount).toBe(0);
    expect(shop?.confidence).toBe('single_source');
  });

  it('the granular dispute case leaves other details alone', () => {
    const shop = loadSiteState('corner-shop', 't2').claims.find((c) => c.claim.id === 'cl-cs-shop');
    const contested = shop?.detailStatuses.filter((e) => e.disputes.length > 0) ?? [];
    const clean = shop?.detailStatuses.filter((e) => e.disputes.length === 0) ?? [];
    expect(contested).toHaveLength(1);
    expect(clean.length).toBeGreaterThan(0);
  });

  it('every claim points at a record that exists in the same state', () => {
    for (const state of states) {
      const known = new Set(state.records.map((r) => r.id));
      for (const c of state.claims) {
        expect(known.has(c.claim.sourceRecordId), `${c.claim.id} -> ${c.claim.sourceRecordId}`).toBe(true);
      }
    }
  });

  it('a record carries media, text or a link, never a note on its own', () => {
    for (const state of states) {
      for (const r of state.records) {
        expect(r.media.length > 0 || Boolean(r.text?.trim()) || r.link !== undefined, `${r.id} has none`).toBe(true);
      }
    }
  });

  it('every score is its terms added up (contract 2.7.2)', () => {
    const total = (terms: { value: number }[]) => terms.reduce((s, t) => s + t.value, 0);
    for (const state of states) {
      for (const c of state.claims) {
        expect(c.score.score, `${c.claim.id}`).toBeCloseTo(total(c.score.terms), 9);
        for (const d of c.score.details) {
          expect(d.score, `${c.claim.id} ${d.detailId}`).toBeCloseTo(total(d.terms), 9);
        }
      }
    }
  });

  it('standing is counts only, never a score', () => {
    // Guards the rule rather than the numbers: if somebody adds a field to
    // standing that is a rating rather than a tally, this fails.
    const allowed = new Set([
      'contributorId', 'firstContributionAt', 'lastContributionAt',
      'recordsSubmitted', 'claimsAuthored', 'claimsCorroborated',
      'claimsDisputed', 'disputesRaised', 'disputesRaisedWithAlternative',
      'soundsRightGiven', 'translationsContributed', 'transcriptsContributed',
      'flagsRaised',
    ]);
    for (const state of states) {
      for (const st of state.standings) {
        for (const key of Object.keys(st)) {
          expect(allowed.has(key), `unexpected standing field: ${key}`).toBe(true);
        }
      }
    }
  });

  it('every contributor has a standing, including those who authored nothing', () => {
    for (const state of states) {
      expect(state.standings).toHaveLength(state.contributors.length);
    }
  });

});
