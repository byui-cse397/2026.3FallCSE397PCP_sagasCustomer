/**
 * How well supported one claim is.
 *
 * ---
 *
 * WORKED EXAMPLE, like IntegrityBadge. Copy the structure. The styling is a
 * placeholder to replace.
 *
 * ---
 *
 * WHY NO AGREEMENT COUNT IS SHOWN
 *
 * Sagas isn't a site where people vote on what's true. A count of how many
 * people said "sounds right" turns a passover into a vote, and the next reader
 * follows the crowd instead of the evidence (sponsor, 6 December). So the page
 * shows no agreement count at all, not even with a qualifier beside it.
 *
 * Agreement isn't corroboration either. A claim can have five "sounds right"
 * passovers and no independent support, because agreeing doesn't bring a
 * record. Support comes from somebody else putting a record of their own
 * behind the claim.
 *
 * What this shows instead is where the claim stands after scoring: the
 * confidence label, and how many independent records back it. The passover
 * counts in `ClaimState` are for the scorer and for choosing what to show
 * next, never for the page.
 *
 * `cl-cs-shop` at the corner shop's t1 is the case: one "sounds right"
 * passover, zero independent records, still single_source, and the page says
 * only that. Open `pnpm inspect --state t1 cl-cs-shop` and look.
 *
 * Acceptance criterion: affirmation-without-independence.
 *
 * WHY "CONTESTED" IS NOT RED
 *
 * This project reads "contested" as a sign that a claim matters enough for
 * somebody to argue. Nothing here should make it look like a failure, which is
 * why there is no red.
 *
 * TODO for whoever takes this further: a historian probably wants something
 * subtler than a label, which they can take in while skimming a paragraph
 * without the page looking like a dashboard. Margin marks, a weight in the
 * type or something on hover are all options. This version gets the rule right
 * and is not the finished design.
 */

import type { ClaimState } from '@sagas/contracts';

const LABELS: Record<ClaimState['confidence'], string> = {
  single_source: 'One source',
  corroborated: 'Corroborated',
  well_corroborated: 'Well corroborated',
  contested: 'Contested',
};

/**
 * How support should be described. It takes the independent record count and
 * nothing else, so no agreement count can reach the page through it.
 *
 * A pure function, separate from the markup, so the rule can be tested
 * without rendering anything.
 */
export function supportSummary(independentRecordCount: number): string {
  if (independentRecordCount === 0) return 'No other record yet';
  return independentRecordCount === 1
    ? 'Backed by 1 other record'
    : `Backed by ${independentRecordCount} other records`;
}

export function ConfidenceIndicator({ claim }: { claim: ClaimState }) {
  if (claim.claim.awaitingTranslation) {
    return (
      <p className="text-xs text-neutral-600">
        Not yet rendered into English. Nothing can corroborate it until somebody does.
      </p>
    );
  }

  const summary = supportSummary(claim.independentRecordCount);

  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
      <span className="font-medium text-neutral-800">{LABELS[claim.confidence]}</span>
      <span className="text-neutral-400" aria-hidden="true">
        ·
      </span>
      <span className="text-neutral-600">{summary}</span>
    </p>
  );
}
