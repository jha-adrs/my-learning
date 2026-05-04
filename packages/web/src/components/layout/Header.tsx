import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';
import { auth } from '../../api/auth';
import { useQueryClient } from '@tanstack/react-query';

export function Header() {
  const { data } = useAuth();
  const qc = useQueryClient();
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link to="/" className="text-lg font-semibold">my-learning</Link>
        <div className="flex items-center gap-2">
          {data?.authenticated && (
            <>
              <Button asChild size="sm">
                <Link to="/tracks/new">New Track</Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await auth.logout();
                  qc.invalidateQueries({ queryKey: ['auth-me'] });
                }}
              >
                Sign out
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
