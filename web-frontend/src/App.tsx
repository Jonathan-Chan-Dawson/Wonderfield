import { usePreferences } from './hooks/usePreferences';
import { Soundtrack } from './audio';
import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { WorldsProvider, useWorlds } from './hooks/useWorlds';
import { RewardsProvider } from './hooks/useRewards';

const AppShell = lazy(() => import('./AppShell'));
const Dashboard = lazy(() => import('./pages/DashboardPage'));
const Create = lazy(() => import('./pages/CreateWorldPage'));
const Activity = lazy(() => import('./pages/ActivityPage'));
const MapPage = lazy(() => import('./pages/WorldPage'));
const StudyPage = lazy(() => import('./study/StudyPage'));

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
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/library" element={<Navigate to="/?view=library" replace />} />
                    <Route path="/create" element={<Create />} />
                    <Route path="/activity" element={<Activity />} />
                  </Route>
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
