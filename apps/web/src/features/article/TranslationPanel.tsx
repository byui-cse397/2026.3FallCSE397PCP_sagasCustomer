import type { ClaimState, Contributor } from '@sagas/contracts';

function languageName(languageCode: string | undefined): string {
  if (!languageCode) return 'the original language';
  return new Intl.DisplayNames(['en'], { type: 'language' }).of(languageCode) ?? 'the original language';
}

/** Shows the original claim while a translation is pending, then every translation together. */
export function TranslationPanel({ claim, contributors }: { claim: ClaimState; contributors?: Map<string, Contributor> }) {
  const originalLanguage = languageName(claim.claim.sourceLanguage);
  if (claim.claim.awaitingTranslation) {
    return (
      <section aria-label="Translation">
        <p className="text-sm">Waiting for an English translation.</p>
        {claim.claim.sourceLanguageText && (
          <details className="mt-2">
            <summary className="cursor-pointer underline">Read the original {originalLanguage}</summary>
            <p className="mt-2 text-sm">{claim.claim.sourceLanguageText}</p>
          </details>
        )}
      </section>
    );
  }
  if (claim.translations.length === 0) return null;

  return (
    <section aria-label="English translations" className="space-y-3">
      <h3 className="font-medium">English translations</h3>
      <ul className="grid gap-3 sm:grid-cols-2">
        {claim.translations.map((translation) => {
          const dispute = claim.translationDisputes.find(
            (item) => item.translationId === translation.id,
          );
          const contributor = contributors?.get(translation.contributorId);
          const contributorName = contributor
            ? contributor.fictional && !contributor.displayName.endsWith('(invented)')
              ? `${contributor.displayName} (invented)`
              : contributor.displayName
            : `contributor ${translation.contributorId}`;
          return (
            <li key={translation.id} className="space-y-2 rounded border border-neutral-200 p-3">
              <p className="text-sm">{translation.text}</p>
              <p className="text-xs text-neutral-600">
                Translation by {contributorName}
              </p>
              {dispute && (
                <aside aria-label="Objection to this translation" className="border-l-2 border-neutral-300 pl-3">
                  <p className="text-sm">This translation is disputed.</p>
                  <p className="text-sm">{dispute.reasoning}</p>
                </aside>
              )}
            </li>
          );
        })}
      </ul>
      {claim.claim.sourceLanguageText && (
        <details>
          <summary className="cursor-pointer underline">Read the original {originalLanguage}</summary>
          <p className="mt-2 text-sm">{claim.claim.sourceLanguageText}</p>
        </details>
      )}
    </section>
  );
}
