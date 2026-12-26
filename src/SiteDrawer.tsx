import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * The header's menu on phones and tablets, from the right edge. A native modal dialog,
 * like the blog's filter drawer: focus stays inside, Escape closes it, and focus
 * returns to the Menu button. Its contents are only in the page while it is open.
 */
export function SiteDrawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      id="site-menu"
      aria-labelledby={open ? 'site-menu-title' : undefined}
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest('a[href]')) onClose(); }}
      className="site-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm bg-canvas text-ink border-l border-line p-0 overflow-hidden backdrop:bg-black/70"
    >
      {open && (
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-[57px] shrink-0 px-6 border-b border-line">
            <h2 id="site-menu-title" className="heading-5">Menu</h2>
            <button type="button" onClick={onClose} aria-label="Close menu" className="p-2 -m-2 text-body hover:text-accent rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-8 space-y-10">{children}</div>
        </div>
      )}
    </dialog>
  );
}
