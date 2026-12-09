import type { ReactNode } from 'react';
import { isExcerpt } from '@sagas/contracts';
import type { ClaimState, Contributor, SourceRecord } from '@sagas/contracts';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { DetailDisputes } from './DetailDisputes';
import { SourcePanel } from './SourcePanel';
import { TranslationPanel } from './TranslationPanel';

/**
 * One claim, with everything the community has done to it.
 *
 * This is the composition: text, how well supported it is, where people
 * disagree, how it's been rendered, and who said it. Replace the pieces one at
 * a time.
 */
export function ClaimView({ claim, detailIds, records = [], contributors }: { claim: ClaimState; detailIds?: string[]; records?: SourceRecord[]; contributors?: Map<string, Contributor> }) {
  const text = claim.claim.awaitingTranslation
    ? claim.claim.sourceLanguageText ?? claim.claim.text
    : claim.translations.length > 0
      ? undefined
      : claim.claim.text;

  return (
    <article>
      {text !== undefined && <p>{highlightDetails(text, claim, detailIds)}</p>}
      <DetailDisputes claim={claim} />
      <TranslationPanel claim={claim} contributors={contributors} />
      <ConfidenceIndicator claim={claim} />
      <RecordingCitation claim={claim} records={records} />
      <SourcePanel claim={claim} />
    </article>
  );
}

function RecordingCitation({ claim, records }: { claim: ClaimState; records: SourceRecord[] }) {
  const target = claim.claim.target;
  if (!target.recordId) return null;
  const windows = target.details.flatMap((detail) =>
    isExcerpt(detail.at) ? [] : [detail.at],
  );
  if (windows.length === 0) return null;

  const transcriptRecords = records.filter(
    (record) => record.parent?.role === 'transcript' && record.parent.recordId === target.recordId,
  );
  const covered = windows.some((window) =>
    transcriptRecords.some((record) => {
      // A transcript with no window covers the whole recording (`recordParent` in the contract).
      const transcriptWindow = record.parent?.window;
      return !transcriptWindow || (transcriptWindow.start <= window.start && transcriptWindow.end >= window.end);
    }),
  );
  return (
    <p className="text-sm">
      {covered ? 'A transcript is available for the cited part.' : 'Waiting for a transcript of the cited part.'}
    </p>
  );
}

/**
 * Highlight the selected details, merging overlaps.
 *
 * Since contract 2.6.0 a detail's excerpt carries its own positions in the claim
 * text, so repeated words ("1950" twice) are told apart. An excerpt whose words
 * aren't at those positions in the text shown (an untranslated claim showing its
 * original words, say) is left unmarked rather than marking the wrong words.
 */
function highlightDetails(text: string, claim: ClaimState, detailIds: string[] = []): ReactNode {
  const ranges = detailIds
    .flatMap((id) => {
      const excerpt = claim.detailStatuses.find((status) => status.detail.id === id)?.detail
        .excerpt;
      if (!excerpt) return [];
      return text.slice(excerpt.start, excerpt.end) === excerpt.text
        ? [{ start: excerpt.start, end: excerpt.end }]
        : [];
    })
    .sort((a, b) => a.start - b.start);

  const merged: { start: number; end: number }[] = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range.start < last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  if (merged.length === 0) return text;

  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const { start, end } of merged) {
    parts.push(text.slice(cursor, start), <mark key={start}>{text.slice(start, end)}</mark>);
    cursor = end;
  }
  parts.push(text.slice(cursor));
  return parts;
}
