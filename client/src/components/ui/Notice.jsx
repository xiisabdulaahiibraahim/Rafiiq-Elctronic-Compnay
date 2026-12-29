import { AlertCircle, CheckCircle2 } from 'lucide-react';

/** Inline message. Errors are announced right away, successes politely. */
export default function Notice({ type = 'error', children }) {
  if (!children) return null;
  const isError = type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold ${
        isError ? 'bg-blush text-crimson' : 'bg-emerald-50 text-emerald-900'
      }`}
    >
      <Icon size={18} className="mt-px shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
