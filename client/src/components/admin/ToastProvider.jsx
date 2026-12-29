import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ToastContext = createContext(null);
/** toast(message) for success, toast(message, 'error') for problems. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), []);

  useEffect(() => {
    // Errors stay until dismissed.
    if (toast?.type !== 'success') return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const Icon = toast?.type === 'error' ? AlertCircle : CheckCircle2;
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:w-96">
        {toast && (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-2xl py-2 pl-4 pr-2 font-semibold text-white shadow-lift ${
              toast.type === 'error' ? 'bg-crimson' : 'bg-emerald-800'
            }`}
          >
            <Icon size={20} className="shrink-0" aria-hidden="true" />
            <span className="flex-1 py-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Xir fariinta"
              className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-white/15"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
