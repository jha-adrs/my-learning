import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useKeyboardShortcuts(onHelp: () => void) {
  const nav = useNavigate();
  useEffect(() => {
    let lastG = 0;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inField = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (e.key === '?' && !inField) { e.preventDefault(); onHelp(); return; }
      if (e.key === '/' && !inField) {
        const search = document.querySelector<HTMLInputElement>('input[placeholder^="Search"]');
        if (search) { e.preventDefault(); search.focus(); }
        return;
      }
      if (e.key === 'g' && !inField) { lastG = Date.now(); return; }
      if (Date.now() - lastG < 600 && !inField) {
        if (e.key === 'h') { e.preventDefault(); nav('/'); }
        if (e.key === 'n') { e.preventDefault(); nav('/tracks/new'); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, onHelp]);
}
