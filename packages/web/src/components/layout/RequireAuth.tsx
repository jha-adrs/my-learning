import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { data, isLoading } = useAuth();
  const loc = useLocation();
  if (isLoading) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!data?.authenticated) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  return <>{children}</>;
}
