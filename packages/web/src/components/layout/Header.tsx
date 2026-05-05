import { Link } from 'react-router-dom';
import { Sun, Moon, Monitor } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { auth } from '../../api/auth';
import { useQueryClient } from '@tanstack/react-query';

export function Header() {
  const { data } = useAuth();
  const qc = useQueryClient();
  const [theme, setTheme] = useTheme();
  const next: Record<string, 'light' | 'dark' | 'system'> = { light: 'dark', dark: 'system', system: 'light' };
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link to="/" className="text-lg font-semibold">my-learning</Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setTheme(next[theme])} aria-label={`Theme: ${theme}`}>
            <Icon className="h-4 w-4" />
          </Button>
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
