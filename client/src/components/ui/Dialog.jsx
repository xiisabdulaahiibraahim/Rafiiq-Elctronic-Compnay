import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';

const LAYOUT = {
  center: 'm-auto w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] rounded-2xl shadow-lift',
  drawer: 'm-0 h-dvh max-h-none w-72 max-w-[85vw]',
};

/** Native modal dialog: the browser keeps keyboard focus inside and returns it on close. */
export default function Dialog({ title, onClose, layout = 'center', children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`overflow-y-auto bg-white p-0 ${LAYOUT[layout]}`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && layout === 'drawer' && onClose()}
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white px-6 pb-3 pt-5">
          <h2 id={titleId} className="text-xl font-extrabold text-crimson">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Xir"
            className="-mr-2 grid size-11 place-items-center rounded-xl text-maroon hover:bg-blush"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className={layout === 'drawer' ? 'flex-1 *:min-h-full' : 'px-6 pb-6'}>{children}</div>
      </div>
    </dialog>
  );
}

export function ConfirmDialog({ title, message, confirmLabel, cancelLabel = 'Jooji', busy, onConfirm, onCancel }) {
  return (
    <Dialog title={title} onClose={onCancel}>
      <p className="text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
