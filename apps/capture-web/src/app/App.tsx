//bring routing from react router.
import { Link, Route, Routes } from "react-router";

import markUrl from "../../../../packages/brand/mark.svg";
import wordmarkUrl from "../../../../packages/brand/wordmark.svg";
import AudioDemoPage from "../features/audio/AudioDemoPage";
import AudioListPage from "../features/audio/AudioListPage";
import CreateRecordPage from "./CreateRecordPage";
import Homepage from "./homepage";
import PendingTranslationsPage from "./PendingTranslationsPage";
import RecordPage from "./RecordPage";
import SearchPage from "./SearchPage";
import SiteRecordsPage from "./SiteRecordsPage";
import TranslationPage from "./TranslationPage";

/**
 * Can be thought of as the app's pages or table of contents. Decides which page to
 * show based on URL in address bar.
 */
export default function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-header__brand" aria-label="Sagas home">
          <img src={wordmarkUrl} alt="Sagas" height={34} />
        </Link>
      </header>

      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sites/:siteId" element={<SiteRecordsPage />} />
        <Route path="/translations" element={<PendingTranslationsPage />} />
        <Route path="/translations/:recordId" element={<TranslationPage />} />
        {/*list of sample recordings (audio demo, 74)  */}
        <Route path="/audio-demo" element={<AudioListPage />} />
        {/* Play one recording */}
        <Route path="/audio-demo/:sampleId" element={<AudioDemoPage />} />
        <Route path="/records/new" element={<CreateRecordPage />} />
        <Route path="/records/:id" element={<RecordPage />} />
        <Route path="/search" element={<SearchPage />} />

        <Route
          // Catches every other address and shows "Page not found"
          path="*"
          element={
            <main>
              <h1>Page not found</h1>
              <p>
                {/* Works like an href */}
                <Link to="/">Go to the map</Link>
              </p>
            </main>
          }
        />
      </Routes>

      <footer className="site-footer">
        <img src={markUrl} alt="" width={20} height={20} />
        <span>Sagas · Sponsored by Civum, Inc.</span>
      </footer>
    </>
  );
}
