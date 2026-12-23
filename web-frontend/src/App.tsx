import { MotionConfig } from 'framer-motion';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorldsProvider } from './hooks/useWorlds';
import { RewardsProvider } from './hooks/useRewards';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import CreateWorldPage from './pages/CreateWorldPage';
import ActivityPage from './pages/ActivityPage';
import WorldPage from './pages/WorldPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <WorldsProvider>
      <RewardsProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/create" element={<CreateWorldPage />} />
            <Route path="/activity" element={<ActivityPage />} />
          </Route>
          <Route path="/world/:id" element={<WorldPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
      </RewardsProvider>
    </WorldsProvider>
    </MotionConfig>
  );
}
