import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { GraphState } from '@sagas/contracts';
import { loadSiteState } from '@sagas/fixtures/acceptance';
import { ArticleView } from './ArticleView';
import { ClaimView } from './ClaimView';

function renderArticle(stateId: 't0' | 't1' | 't2' | 't3', records?: GraphState['records']) {
  const state = loadSiteState('corner-shop', stateId);
  return renderToStaticMarkup(
    <ArticleView state={records ? { ...state, records } : state} />,
  );
}

describe('ArticleView', () => {
  it("renders the freight depot at every fixture moment", () => {
    for (const stateId of ["t0", "t1", "t2", "t3"] as const) {
      const state = loadSiteState("freight-depot", stateId);
      const page = renderToStaticMarkup(<ArticleView state={state} />);
      expect(page).toContain("The Freight Depot");
      expect(page).toContain("Records");
      if (stateId === "t1") {
        expect(page).toContain("Waiting for an English translation.");
        expect(page).toContain("Waiting for a transcript of the cited part.");
      }
    }
  });

  it("shows the French claim, its available translations, and a translation objection", () => {
    const t1 = loadSiteState("freight-depot", "t1");
    const waiting = t1.claims.find((item) => item.claim.id === "cl-fd-ines");
    expect(waiting).toBeDefined();
    if (!waiting) return;
    const waitingPage = renderToStaticMarkup(<ArticleView state={t1} />);
    expect(waitingPage).toContain("Waiting for an English translation.");
    expect(waitingPage).toContain("Read the original French");
    expect(waitingPage).toContain("Mon grand-père travaillait au quai.");
    expect(waitingPage).not.toContain("less reliable");
    expect(waitingPage).not.toContain("One source");
    expect(waitingPage).not.toContain("agrees");

    const t2 = loadSiteState("freight-depot", "t2");
    const translated = t2.claims.find((item) => item.claim.id === "cl-fd-ines");
    expect(translated).toBeDefined();
    if (!translated) return;
    const translatedPage = renderToStaticMarkup(<ArticleView state={t2} />);
    expect(translatedPage).toContain("My grandfather worked on the dock.");
    expect(translatedPage).toContain("Translation by Mara (invented)");
    expect(translatedPage).toContain("Read the original French");
    expect(translatedPage).not.toContain("One source");
    expect(translatedPage).not.toContain("agrees");

    const t3 = loadSiteState("freight-depot", "t3");
    const competing = t3.claims.find((item) => item.claim.id === "cl-fd-ines");
    expect(competing).toBeDefined();
    if (!competing) return;
    const competingPage = renderToStaticMarkup(<ArticleView state={t3} />);
    expect(competingPage).toContain("My grandfather worked on the dock.");
    expect(competingPage).toContain("My grandfather worked at the platform.");
    expect(competingPage).toContain("Translation by Mara (invented)");
    expect(competingPage).toContain("Translation by Pau (invented)");
    expect(competingPage).toContain("sm:grid-cols-2");
    expect(competingPage).toContain("This translation is disputed.");
    expect(competingPage).toContain("The first rendering suggests a harbour.");
    expect(competingPage).not.toContain("One source");
    expect(competingPage).not.toContain("agrees");
  });

  it("shows transcript coverage and the link preview from t2", () => {
    const state = loadSiteState("freight-depot", "t2");
    const page = renderToStaticMarkup(<ArticleView state={state} />);
    const transcript = state.records.find(
      (record) => record.parent?.role === "transcript",
    );
    expect(transcript).toBeDefined();
    if (!transcript) return;
    const transcriptCard = new RegExp(
      `<li id="record-${transcript.id}"[\\s\\S]*?<\\/li>`,
    ).exec(page)?.[0];
    expect(transcriptCard).toContain("Transcript, 0:18 to 1:10");
    expect(transcriptCard).toContain(transcript.text);
    expect(page).toContain("Other parts of this recording are not transcribed yet.");
    const t1 = loadSiteState("freight-depot", "t1");
    expect(
      t1.records.some((record) => record.parent?.role === "transcript"),
    ).toBe(false);
    const claim = t1.claims.find((item) => item.claim.id === "cl-fd-ines");
    expect(claim).toBeDefined();
    if (!claim) return;
    const claimPage = renderToStaticMarkup(
      <ClaimView claim={claim} records={t1.records} />,
    );
    expect(claimPage).toContain("Waiting for a transcript of the cited part.");
  });

  it("shows the freight depot link preview and opens its URL in a new tab", () => {
    const state = loadSiteState("freight-depot", "t2");
    const link = state.records.find((record) => record.id === "rec-fd-07");
    expect(link?.link?.preview).toBeDefined();
    if (!link?.link?.preview) return;

    const page = renderToStaticMarkup(<ArticleView state={state} />);
    const linkCard = new RegExp(`<li id="record-${link.id}"[\\s\\S]*?<\\/li>`).exec(page)?.[0];

    expect(linkCard).toContain(link.link.preview.title);
    expect(linkCard).toContain(link.link.preview.summary);
    expect(linkCard).toContain("Summary written by Pau (invented).");
    expect(linkCard).toContain(`href="${link.link.url}"`);
    expect(linkCard).toContain('target="_blank"');
    expect(linkCard).toContain('rel="noopener noreferrer"');
  });

  it('renders sections in state order with their headings and passages', () => {
    const page = renderArticle('t3');
    const readablePage = page.replace(/<[^>]*>/g, '');
    const shopHeading = readablePage.indexOf('The shop on the corner');
    const shopPassage = readablePage.indexOf('The shop stood on the corner');
    const signHeading = readablePage.indexOf('The sign');
    const signPassage = readablePage.indexOf('A sign reading FERRIS GROCERY');

    expect(shopHeading).toBeGreaterThanOrEqual(0);
    expect(shopPassage).toBeGreaterThan(shopHeading);
    expect(signHeading).toBeGreaterThan(shopPassage);
    expect(signPassage).toBeGreaterThan(signHeading);
  });

  it('shows both disputed date readings with attribution and the supplied reasoning', () => {
    const page = renderArticle('t2');

    // Contract 2.6.0: the first reading is the claim's own words, not a normalized value.
    expect(page).toContain('Different readings of “around 1950”');
    expect(page).toContain('1956 or later');
    expect(page).toContain('Ray Okafor (invented)');
    expect(page).toContain('Owen Pike (invented)');
    expect(page).toContain('It can&#x27;t be 1950. The awning in the photo went up in 1956.');
    expect(page).not.toContain('vote');
    expect(page).not.toContain('>1<');
  });

  it('keeps t0 records visible and explains that no claims have been shared yet', () => {
    const page = renderArticle('t0');

    expect(page).toContain('Records');
    expect(page).toContain('My grandmother&#x27;s shop, I think.');
    expect(page).toContain('Provided by June Alder (invented)');
    expect(page).toContain('No claims have been shared about this site yet.');
    expect(page).toContain('Its records are listed above.');
    expect(page).not.toContain('TODO');
  });

  it('shows a valid page when there are no sections, claims, or records', () => {
    const page = renderArticle('t0', []);

    expect(page).toContain('The corner shop');
    expect(page).toContain('No records have been shared yet.');
    expect(page).toContain('No claims have been shared about this site yet.');
    expect(page).not.toContain('TODO');
  });
});
