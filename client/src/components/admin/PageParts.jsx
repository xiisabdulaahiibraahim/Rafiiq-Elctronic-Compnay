import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Checkbox from '../ui/Checkbox.jsx';
import Notice from '../ui/Notice.jsx';
import { useToast } from './ToastProvider.jsx';
import { api } from '../../lib/api.js';

/** White title bar with the page content below it. `formId` adds the Save button of that form. */
export function Page({ title, formId, busy, children }) {
  return (
    <>
      <div className="sticky top-15 z-20 flex min-h-13 items-center justify-between gap-4 bg-white px-4 py-1 sm:px-6 lg:top-0">
        <h1 className="text-[1.35rem] font-extrabold leading-tight text-crimson">{title}</h1>
        {formId && (
          <Button type="submit" form={formId} disabled={busy} className="text-sm">
            {busy ? 'Waa la kaydinayaa…' : 'Kaydi'}
          </Button>
        )}
      </div>
      <div className="mx-auto grid max-w-[47rem] gap-4 px-4 pb-28 pt-5">{children}</div>
    </>
  );
}

export const Card = ({ className = '', ...props }) => (
  <div className={`min-w-0 rounded-2xl bg-white p-5 shadow-soft ${className}`} {...props} />
);

/** One entry of a list, with its edit, move up and delete buttons. */
export function ItemCard({ name, text, picture, icon, first, busy, onEdit, onUp, onDelete }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-2xl bg-white p-5 shadow-soft sm:flex-nowrap">
      {picture}
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="flex items-center gap-1.5 font-bold">
          {icon}
          <span className="min-w-0 break-words">{name}</span>
        </h2>
        {text && <p className="line-clamp-4 whitespace-pre-line break-words leading-relaxed">{text}</p>}
      </div>
      <div className="ml-auto flex gap-2 text-sm">
        <Button variant="secondary" aria-label={`Beddel ${name}`} onClick={onEdit}>
          <span aria-hidden="true">✏️</span> Beddel
        </Button>
        <Button variant="secondary" aria-label={`Kor u qaad ${name}`} className="disabled:opacity-100" disabled={busy || first} onClick={onUp}>
          ↑
        </Button>
        <Button variant="secondary" aria-label={`Tirtir ${name}`} disabled={busy} onClick={onDelete}>
          <span aria-hidden="true">🗑️</span>
        </Button>
      </div>
    </li>
  );
}

export const AddButton = (props) => (
  <Button className="justify-self-start text-sm" {...props}>
    + Ku dar mid cusub
  </Button>
);

/** Shows the loading or failed state of a page. */
export function LoadState({ error, onRetry }) {
  if (!error) {
    return (
      <p role="status" className="py-10 text-muted">
        Waa la soo rarayaa…
      </p>
    );
  }
  return (
    <div className="grid justify-items-start gap-4">
      <Notice>{error}</Notice>
      <Button onClick={onRetry}>Isku day mar kale</Button>
    </div>
  );
}

/** Saved right away, separately from the form around it. */
export function VisibilityBox({ sectionKey, visible, onChange }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function change(next) {
    setBusy(true);
    try {
      await api(`/api/admin/sections/${sectionKey}/visibility`, { method: 'PATCH', body: { visible: next } });
      onChange(next);
      toast(next ? 'Qaybtu hadda way muuqataa' : 'Qaybtu hadda way qarsoon tahay');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return <Checkbox label="Ka muuji website-ka" checked={visible} onChange={change} disabled={busy} />;
}
