import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

export function HelpDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Keyboard shortcuts</DialogTitle></DialogHeader>
        <ul className="text-sm space-y-2">
          <li><kbd className="px-1 rounded bg-muted">?</kbd> — show this help</li>
          <li><kbd className="px-1 rounded bg-muted">/</kbd> — focus search</li>
          <li><kbd className="px-1 rounded bg-muted">g</kbd> then <kbd className="px-1 rounded bg-muted">h</kbd> — go home</li>
          <li><kbd className="px-1 rounded bg-muted">g</kbd> then <kbd className="px-1 rounded bg-muted">n</kbd> — new track</li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
