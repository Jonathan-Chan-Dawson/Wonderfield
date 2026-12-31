import { BookOpen, Layers } from 'lucide-react';
import { usePreferences } from './hooks/usePreferences';
import { Soundtrack } from './audio';
import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { HashRouter, Link, Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import { WorldsProvider, useWorlds } from './hooks/useWorlds';
import { RewardsProvider } from './hooks/useRewards';

const AppShell = lazy(() => import('./AppShell'));
const StudyLibrary = lazy(() => import('./study/StudyLibrary'));
const Dashboard = lazy(() => import('./pages/DashboardPage'));
const Create = lazy(() => import('./pages/CreateWorldPage'));
const Activity = lazy(() => import('./pages/ActivityPage'));
const MapPage = lazy(() => import('./pages/WorldPage'));
const BeaconStart = lazy(() => import('./map/BeaconStart'));
const ControlsReview = import.meta.env.DEV ? lazy(() => import('./map/ControlsReview')) : null;
const MapReview = import.meta.env.DEV ? lazy(() => import('./map/MapReview')) : null;
const StudyPage = lazy(() => import('./study/StudyPage'));

function HomeRoute() {
  const [query] = useSearchParams();
  return (
    <>
      {query.get('view') !== 'library' && (
        <nav
          aria-label="Direct study"
          className="relative left-1/2 w-screen -translate-x-1/2 flex flex-wrap items-center justify-center gap-x-6 bg-[#10343c] px-2 text-sm font-semibold text-[#fff9e9]"
        >
          <Link className="inline-flex items-center min-h-11 gap-2" to="/study">
            <BookOpen size={17} />
            Definitions
          </Link>
          <Link className="inline-flex items-center min-h-11 gap-2" to="/study?deck=">
            <Layers size={17} />
            Flashcards
          </Link>
        </nav>
      )}
      <Dashboard />
    </>
  );
}

function WorldRoute() {
  const { id } = useParams();
  const world = useWorlds().getWorld(id);
  return world?.expedition ? <StudyPage key={id} world={world} /> : <MapPage key={id} />;
}

export default function App() {
  const preferences = usePreferences();
  return (
    <MotionConfig reducedMotion={preferences.quiet ? 'always' : 'user'}>
      <div className="h-full" data-reduce={preferences.quiet} data-large={preferences.large}>
        <Soundtrack />
        <WorldsProvider>
          <HashRouter>
            <RewardsProvider>
              <Suspense
                fallback={
                  <p role="status" className="p-6">
                    Opening Wonderfield…
                  </p>
                }
              >
                <Routes>
                  <Route element={<AppShell />}>
                    <Route path="/" element={<HomeRoute />} />
                    <Route path="/library" element={<Navigate to="/?view=library" replace />} />
                    <Route path="/beacon" element={<BeaconStart />} />
                    <Route path="/create" element={<Create />} />
                    <Route path="/activity" element={<Activity />} />
                  </Route>
                  {ControlsReview && <Route path="/compare" element={<ControlsReview />} />}
                  {MapReview && <Route path="/map-review" element={<MapReview />} />}
                  <Route path="/study" element={<StudyLibrary />} />
                  <Route path="/world/:id" element={<WorldRoute />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </RewardsProvider>
          </HashRouter>
        </WorldsProvider>
      </div>
    </MotionConfig>
  );
}
