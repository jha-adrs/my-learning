import type { ReactNode } from 'react';
import { useState } from 'react';
import { Header } from './Header';
import { HelpDialog } from '../HelpDialog';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

export function AppShell({ children }: { children: ReactNode }) {
  const [helpOpen, setHelpOpen] = useState(false);
  useKeyboardShortcuts(() => setHelpOpen(true));
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl p-4 flex-1">{children}</main>
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}
