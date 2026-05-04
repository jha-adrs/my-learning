import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { auth } from '../api/auth';

export function useAuth() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['auth-me'],
    queryFn: auth.me,
    staleTime: 30_000,
  });
  useEffect(() => {
    const onUnauthorized = () => qc.setQueryData(['auth-me'], { authenticated: false });
    window.addEventListener('app:unauthorized', onUnauthorized);
    return () => window.removeEventListener('app:unauthorized', onUnauthorized);
  }, [qc]);
  return q;
}
