import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { WorldsProvider, useWorlds } from './hooks/useWorlds';
import { RewardsProvider } from './hooks/useRewards';
import Lowglass from './lowglass/Lowglass';

const Home = lazy(() => import('./pages/HomePage'));
const AppShell = lazy(() => import('./AppShell'));
const Dashboard = lazy(() => import('./pages/DashboardPage'));
const Create = lazy(() => import('./pages/CreateWorldPage'));
const Activity = lazy(() => import('./pages/ActivityPage'));
const MapPage = lazy(() => import('./pages/WorldPage'));
const StudyPage = lazy(() => import('./lowglass/StudyPage'));
const Counter = lazy(() => import('./counter/Counter'));

function WorldRoute() {
  const { id } = useParams();
  const world = useWorlds().getWorld(id);
  return world?.expedition ? <StudyPage key={id} world={world} /> : <MapPage key={id} />;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WorldsProvider><HashRouter><RewardsProvider>
        <Suspense fallback={<p role="status" className="p-6">Opening Wonderfield…</p>}>
          <Routes>
            <Route path="/lowglass" element={<Lowglass />} />
            <Route path="/counter" element={<Counter />} />
            <Route element={<AppShell />}>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Dashboard />} />
              <Route path="/create" element={<Create />} />
              <Route path="/activity" element={<Activity />} />
            </Route>
            <Route path="/world/:id" element={<WorldRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </RewardsProvider></HashRouter></WorldsProvider>
    </MotionConfig>
  );
}
