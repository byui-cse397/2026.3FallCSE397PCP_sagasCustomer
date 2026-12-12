//bring routing from react router.
import { Link, Route, Routes } from "react-router";

import markUrl from "../../../../packages/brand/mark.svg";
import AudioDemoPage from "../features/audio/AudioDemoPage";
import AudioListPage from "../features/audio/AudioListPage";
// Part of Browser Audio Record #9.
import AudioRecordPage from "../features/audio/AudioRecordPage";
import CreateRecordPage from "./CreateRecordPage";
import Homepage from "./homepage";
import Navbar from "./Navbar";
import PendingTranslationsPage from "./PendingTranslationsPage";
import ProfilePage from "./ProfilePage";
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
    <div className="flex min-h-[calc(100dvh-2rem)] flex-col">
      <Navbar />

      <div className="flex flex-1 flex-col">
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
          {/* Record or upload audio for a place: needs a guest profile and ?siteId= */}
          <Route path="/records/new/audio" element={<AudioRecordPage />} />
          <Route path="/records/:id" element={<RecordPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/profile" element={<ProfilePage />} />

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
      </div>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl shrink-0 items-center gap-2 border-t pt-3 text-sm text-muted-foreground">
        <img src={markUrl} alt="" width={30} height={30} />
        <span>Sagas · Sponsored by Civum, Inc.</span>
      </footer>
    </div>
  );
}
