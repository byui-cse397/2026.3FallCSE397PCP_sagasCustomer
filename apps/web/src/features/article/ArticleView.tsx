import type {
  ClaimState,
  Composition,
  Contributor,
  DetailStatus,
  GraphState,
  Section,
  SourceRecord,
} from '@sagas/contracts';
import { SiteHeader } from '../site/SiteHeader';
import { ClaimView } from './ClaimView';
import { PhraseClaims } from './PhraseClaims';


function contributorName(
  contributor: Contributor | undefined,
  contributorId: string,
): string {
  if (!contributor) return `contributor ${contributorId}`;
  const name = contributor.displayName;
  return contributor.fictional && !name.endsWith("(invented)")
    ? `${name} (invented)`
    : name;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function hasUntranscribedParts(record: SourceRecord, records: SourceRecord[]): boolean {
  const transcripts = records.filter(
    (candidate) =>
      candidate.parent?.role === "transcript" &&
      candidate.parent.recordId === record.id,
  );
  if (transcripts.length === 0) return true;
  if (transcripts.some((transcript) => !transcript.parent?.window)) return false;

  const duration = Math.max(
    0,
    ...record.media.map((media) => media.durationSeconds ?? 0),
  );
  if (duration === 0) return true;

  const windows = transcripts
    .flatMap((transcript) => transcript.parent?.window ? [transcript.parent.window] : [])
    .sort((a, b) => a.start - b.start);
  let coveredUntil = 0;
  for (const window of windows) {
    if (window.start > coveredUntil) return true;
    coveredUntil = Math.max(coveredUntil, window.end);
  }
  return coveredUntil < duration;
}

/** Renders one section and the disputed readings named by its composition. */
function NarrativeSection({
  section,
  composition,
  claims,
  contributors,
  records,
}: {
  section: Section;
  composition: Composition | undefined;
  claims: Map<string, ClaimState>;
  contributors: Map<string, Contributor>;
  records: SourceRecord[];
}) {
  const details = new Map<string, DetailStatus>();
  const claimAuthors = new Map<string, Contributor>();

  for (const span of composition?.spans ?? []) {
    for (const claimId of span.claimIds) {
      const claim = claims.get(claimId);
      if (!claim) continue;
      claimAuthors.set(claim.contributor.id, claim.contributor);

      const relevantDetails = span.detailIds
        ? claim.detailStatuses.filter((status) => span.detailIds?.includes(status.detail.id))
        : claim.detailStatuses;

      for (const status of relevantDetails) {
        if (status.disputes.length > 0) details.set(status.detail.id, status);
      }
    }
  }

  return (
    <section aria-labelledby={`section-${section.id}`} className="space-y-3">
      <h2 id={`section-${section.id}`} className="text-lg font-semibold">
        {section.heading}
      </h2>
      {composition ? (
        <>
          <PhraseClaims composition={composition} claims={claims} records={records} contributors={contributors} />
          {claimAuthors.size > 0 && (
            <p className="text-xs text-neutral-600">
              Based on claims by{' '}
              {[...claimAuthors.values()]
                .map((contributor) =>
                  contributor.fictional
                    ? `${contributor.displayName} (invented)`
                    : contributor.displayName,
                )
                .join(', ')}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-neutral-600">There is no passage for this section yet.</p>
      )}

      {[...details.values()].map((status) => (
        <aside
          key={status.detail.id}
          aria-label={`Different readings of “${status.detail.excerpt.text}”`}
          className="space-y-2 rounded border border-neutral-300 p-3"
        >
          <h3 className="text-sm font-medium">
            Different readings of “{status.detail.excerpt.text}”
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {status.competingValues.map((reading) => {
              // Contract 2.6.0: a dispute names the words that replace this detail in `to`.
              const reason = status.disputes.find(
                (dispute) => dispute.to?.text === reading.value,
              )?.reasoning;
              const names = reading.contributorIds
                .map((id) => {
                  const contributor = contributors.get(id);
                  return contributor
                    ? `${contributor.displayName}${contributor.fictional ? ' (invented)' : ''}`
                    : `Contributor ${id}`;
                })
                .join(', ');

              return (
                <li key={reading.value} className="space-y-1 rounded bg-neutral-50 p-3">
                  <p className="font-medium">{reading.value}</p>
                  <p className="text-xs text-neutral-600">Given by {names}</p>
                  {reason && <p className="text-sm">{reason}</p>}
                </li>
              );
            })}
          </ul>
        </aside>
      ))}
    </section>
  );
}

/** Records remain visible whether or not a site has composed sections. */
function RecordsSection({
  records,
  claims,
  contributors,
}: {
  records: SourceRecord[];
  claims: ClaimState[];
  contributors: Map<string, Contributor>;
}) {
  const recordRoles = new Map<string, Set<string>>();
  for (const { claim } of claims) {
    const sourceRoles = recordRoles.get(claim.sourceRecordId) ?? new Set<string>();
    sourceRoles.add('Source record');
    recordRoles.set(claim.sourceRecordId, sourceRoles);

    for (const { recordId } of claim.evidence) {
      const evidenceRoles = recordRoles.get(recordId) ?? new Set<string>();
      evidenceRoles.add('Evidence record');
      recordRoles.set(recordId, evidenceRoles);
    }
  }

  return (
    <section aria-labelledby="site-records" className="space-y-3">
      <h2 id="site-records" className="text-lg font-semibold">
        Records
      </h2>
      {records.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {records.map((record) => {
            const contributor = contributors.get(record.contributorId);
            const description = record.note ?? record.text;

            return (
              <li id={`record-${record.id}`} key={record.id} className="space-y-1 rounded border border-neutral-200 p-3">
                <p className="text-sm font-medium">
                  {record.media.map((media) => media.kind).join(', ') || 'Written record'}
                </p>
                <p className="text-xs text-neutral-600">
                  {[...(recordRoles.get(record.id) ?? ['Nothing claimed yet'])].join(' · ')}
                </p>
                {description && <p className="text-sm">{description}</p>}
                {record.link && (
                  <div className="space-y-1 text-sm">
                    {record.link.preview && (
                      <>
                        <p className="font-medium">{record.link.preview.title}</p>
                        <p>{record.link.preview.summary}</p>
                        <p className="text-xs text-neutral-600">
                          Summary written by {contributorName(contributor, record.contributorId)}.
                        </p>
                      </>
                    )}
                    <a className="underline" href={record.link.url} target="_blank" rel="noopener noreferrer">
                      Open linked page in a new tab
                    </a>
                  </div>
                )}
                {record.parent?.role === "transcript" && record.parent.window && (
                  <p className="text-sm">
                    Transcript, {formatTime(record.parent.window.start)} to {formatTime(record.parent.window.end)}
                  </p>
                )}
                {record.media.some((media) => media.kind === "audio") && (
                  <p className="text-sm">
                    {hasUntranscribedParts(record, records)
                      ? records.some((candidate) => candidate.parent?.role === "transcript" && candidate.parent.recordId === record.id)
                        ? "Other parts of this recording are not transcribed yet."
                        : "No part of this recording has been transcribed yet."
                      : "The full recording has been transcribed."}
                  </p>
                )}
                <p className="text-xs text-neutral-600">
                  Brought by {contributorName(contributor, record.contributorId)}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-neutral-600">No records have been shared yet.</p>
      )}
    </section>
  );
}

/** The site narrative, rendered from the read model's site state. */
export function ArticleView({ state }: { state: GraphState }) {
  const claims = new Map(state.claims.map((claim) => [claim.claim.id, claim]));
  const contributors = new Map(
    state.contributors.map((contributor) => [contributor.id, contributor]),
  );
  const compositions = new Map(
    state.compositions.map((composition) => [composition.sectionId, composition]),
  );

  return (
    <main className="space-y-6">
      <SiteHeader state={state} />
      <RecordsSection records={state.records} claims={state.claims} contributors={contributors} />
      {state.sections.length > 0 ? (
        <div className="space-y-6">
          {state.sections.map((section) => (
            <NarrativeSection
              key={`${state.asOf}:${section.id}`}
              section={section}
              composition={compositions.get(section.id)}
              claims={claims}
              contributors={contributors}
              records={state.records}
            />
          ))}
        </div>
      ) : (
        <section
          aria-labelledby="site-narrative-status"
          className="space-y-2 rounded border border-neutral-200 bg-neutral-50 p-4"
        >
          <h2 id="site-narrative-status" className="text-lg font-semibold">
            Narrative
          </h2>
          {state.claims.length > 0 ? (
            <ul className="space-y-4">
              {state.claims.map((claim) => (
                <li key={claim.claim.id} className="rounded border border-neutral-200 bg-white p-3">
                  <ClaimView claim={claim} records={state.records} contributors={contributors} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-700">
              No claims have been shared about this site yet. Its records are listed above.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
