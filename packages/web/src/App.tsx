import { BrowserRouter, Route, Routes, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { RequireAuth } from './components/layout/RequireAuth';
import { AppShell } from './components/layout/AppShell';

const LoginPage = lazy(() => import('./routes/login'));
const DashboardPage = lazy(() => import('./routes/dashboard'));

function NotFound() {
  return <div className="p-8">Not found.</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-8 text-muted-foreground">Loading…</div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth><AppShell><Outlet /></AppShell></RequireAuth>}>
            <Route path="/" element={<DashboardPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
