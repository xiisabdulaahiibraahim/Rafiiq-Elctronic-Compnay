import { useId } from 'react';

/** Label plus input. Extra props go to the input. */
export default function Field({ label, hint, error, type = 'text', icon: Icon, end, ...props }) {
  const id = useId();
  const Control = type === 'textarea' ? 'textarea' : 'input';
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-crimson" />
        )}
        <Control
          id={id}
          type={type === 'textarea' ? undefined : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`field ${Icon ? 'pl-11!' : ''} ${end ? 'pr-13!' : ''}`}
          {...props}
        />
        {end && <div className="absolute inset-y-0 right-1 grid place-items-center">{end}</div>}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'font-semibold text-crimson' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
