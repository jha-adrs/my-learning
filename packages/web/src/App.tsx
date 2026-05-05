import { BrowserRouter, Route, Routes, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { RequireAuth } from './components/layout/RequireAuth';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';

const LoginPage = lazy(() => import('./routes/login'));
const DashboardPage = lazy(() => import('./routes/dashboard'));
const TrackDetailPage = lazy(() => import('./routes/track-detail'));
const ImportWizardPage = lazy(() => import('./routes/import-wizard'));
const BackupsPage = lazy(() => import('./routes/admin-backups'));

function NotFound() {
  return <div className="p-8">Not found.</div>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<div className="p-8 text-muted-foreground">Loading…</div>}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth><AppShell><Outlet /></AppShell></RequireAuth>}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tracks/new" element={<ImportWizardPage />} />
              <Route path="/tracks/:id" element={<TrackDetailPage />} />
              <Route path="/admin/backups" element={<BackupsPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
