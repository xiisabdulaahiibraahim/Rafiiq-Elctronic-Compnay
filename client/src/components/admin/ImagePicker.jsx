import { useEffect, useId, useRef, useState } from 'react';
import Button from '../ui/Button.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** `value` is a saved image address, or a File that is uploaded when the form is saved. */
export default function ImagePicker({ label, hint, value, onChange, fit = 'cover' }) {
  const id = useId();
  const input = useRef(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!(value instanceof File)) {
      setPreview(value || '');
      input.current.value = '';
      return undefined;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  function choose(e) {
    const file = e.target.files[0];
    if (!file) return;
    const problem =
      (!TYPES.includes(file.type) && 'Kaliya sawirro JPG, PNG iyo WebP ah ayaa la oggol yahay') ||
      (file.size > 5 * 1024 * 1024 && 'Sawirku waa inuu ka yar yahay 5 MB');
    setError(problem || '');
    if (problem) e.target.value = '';
    else onChange(file);
  }

  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-semibold">
        {label}
      </p>
      {value && (
        <Button variant="secondary" className="mb-3 text-sm" onClick={() => onChange('')}>
          <span aria-hidden="true">🗑️</span> Tirtir sawirka
        </Button>
      )}
      <div className="flex items-center gap-3.5 rounded-xl border-2 border-dashed border-pink p-3.5">
        {preview ? (
          <img
            src={preview}
            alt="Sawirka la doortay"
            className={`size-16 shrink-0 rounded-lg ${fit === 'contain' ? 'object-contain' : 'object-cover'}`}
          />
        ) : (
          <span aria-hidden="true" className="px-1">
            📷
          </span>
        )}
        <input
          ref={input}
          type="file"
          accept={TYPES.join(',')}
          onChange={choose}
          aria-label={label}
          aria-describedby={`${id}-note`}
          className="w-full min-w-0 text-sm font-semibold file:mr-1.5 file:rounded-sm file:border file:border-solid file:border-neutral-500 file:bg-neutral-100 file:px-2.5 file:py-0.5 file:font-normal"
        />
      </div>
      <p id={`${id}-note`} role={error ? 'alert' : undefined} className={`mt-1.5 text-sm ${error ? 'font-semibold text-crimson' : 'text-muted'}`}>
        {error || [hint, 'JPG, PNG ama WebP, ilaa 5 MB.'].filter(Boolean).join(' ')}
      </p>
    </div>
  );
}
