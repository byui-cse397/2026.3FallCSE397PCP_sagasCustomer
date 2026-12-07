/**
 * What the confidence indicator is not allowed to say.
 *
 * Four properties, each one a way this component could mislead a reader
 * without any ordinary test noticing.
 *
 *   1. No agreement count. How many people said "sounds right" never reaches
 *      the page, because a visible count turns a passover into a vote.
 *   2. Agreement is not corroboration. A claim with agreement and no
 *      independent record reads exactly like one with neither.
 *   3. Support is counted in independent records, not heads.
 *   4. Silence is not doubt. A claim nobody has engaged with has not been
 *      questioned, it has not been seen.
 *
 * These assert on the wording, not only on the logic behind it. That is
 * deliberate. The phrasing is what a reader actually sees, so a copy change
 * that breaks one of these should fail here rather than ship.
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, it, expect } from 'vitest';
import { loadSiteState } from '@sagas/fixtures/acceptance';
import { ConfidenceIndicator, supportSummary } from './ConfidenceIndicator';

// The acceptance case affirmation-without-independence: agreement, and no record behind it.
const shop = loadSiteState('corner-shop', 't1').claims.find((c) => c.claim.id === 'cl-cs-shop');
if (!shop) throw new Error('corner shop t1 fixture is missing cl-cs-shop');

const rendered = (sounds_right: number, independentRecordCount = 0): string =>
  renderToStaticMarkup(
    createElement(ConfidenceIndicator, {
      claim: {
        ...shop,
        independentRecordCount,
        passover: { ...shop.passover, sounds_right },
      },
    }),
  );

describe('ConfidenceIndicator', () => {
  it('shows no agreement count, however many people agreed', () => {
    for (const agreed of [1, 2, 5, 20]) {
      const html = rendered(agreed);
      expect(html, `${agreed} agreed`).not.toMatch(/agree|sounds right/i);
    }
  });

  it('reads the same with agreement and without it', () => {
    expect(rendered(5)).toBe(rendered(0));
    expect(rendered(5, 2)).toBe(rendered(0, 2));
  });
});

describe('supportSummary', () => {
  it('never reports corroboration when nobody brought a record', () => {
    expect(supportSummary(0)).not.toMatch(/backed by|corroborat/i);
  });

  it('counts records rather than people when there is real support', () => {
    expect(supportSummary(1)).toMatch(/1 other record/);
    expect(supportSummary(3)).toMatch(/3 other records/);
  });

  it('is honest about silence rather than treating it as doubt', () => {
    const summary = supportSummary(0);
    expect(summary).toMatch(/yet/i);
    expect(summary).not.toMatch(/doubt|unverified|questionable/i);
  });
});
