import { Fragment, useState } from 'react';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Notice from '../ui/Notice.jsx';
import Checkbox from '../ui/Checkbox.jsx';
import ImagePicker from './ImagePicker.jsx';
import { SERVICE_ICONS, ServiceIcon } from '../../lib/icons.jsx';
import { uploadImage } from '../../lib/api.js';
import { useUnsavedChanges } from '../../lib/unsaved.js';

const startValue = (field, saved) => saved?.[field.key] ?? field.initial ?? (field.type === 'switch' ? false : '');

function IconPicker({ label, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.keys(SERVICE_ICONS).map((name) => (
          <label key={name} className="cursor-pointer">
            <input
              type="radio"
              name="icon"
              value={name}
              aria-label={name}
              checked={value === name}
              onChange={() => onChange(name)}
              className="peer sr-only"
            />
            <span className="grid size-11 place-items-center rounded-xl bg-blush text-maroon peer-checked:bg-maroon peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-crimson">
              <ServiceIcon name={name} size={20} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Form for a set of fields. New images are uploaded only when the form is saved,
 * so cancelling never changes anything.
 * With an `id` the Save button is outside the form, in the title bar of the page.
 * `visibility` is placed before the first image, or at the end.
 */
export default function ContentForm({ id, fields, saved, onSave, onCancel, onDirtyChange, onBusyChange, visibility }) {
  const initial = Object.fromEntries(fields.map((f) => [f.key, startValue(f, saved)]));
  const [changes, setChanges] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const setBusy = (busy) => {
    setSaving(busy);
    onBusyChange?.(busy);
  };

  const values = { ...initial, ...changes };
  const dirty = fields.some((f) => values[f.key] !== initial[f.key]);
  useUnsavedChanges(dirty);

  function change(key, value) {
    setChanges((current) => ({ ...current, [key]: value }));
    onDirtyChange?.(value !== initial[key] || fields.some((f) => f.key !== key && values[f.key] !== initial[f.key]));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...values };
      for (const { key } of fields) {
        if (body[key] instanceof File) {
          body[key] = await uploadImage(body[key]);
          // Kept in case saving fails, so a second try does not upload again.
          change(key, body[key]);
        }
      }
      await onSave(body);
      setChanges({});
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const firstImage = fields.find((f) => f.type === 'image')?.key;
  const fieldError = (key) => error?.details?.find((d) => d.path === key)?.message;

  return (
    <form id={id} onSubmit={submit} className="grid gap-4">
      {fields.map(({ key, type, initial: _initial, ...field }) => {
        const props = { ...field, value: values[key], onChange: (value) => change(key, value) };
        if (type === 'image') {
          return (
            <Fragment key={key}>
              {key === firstImage && visibility}
              <ImagePicker {...props} />
            </Fragment>
          );
        }
        if (type === 'icon') return <IconPicker key={key} {...props} />;
        if (type === 'switch') {
          return <Checkbox key={key} label={field.label} checked={values[key]} onChange={props.onChange} />;
        }
        return (
          <Field
            key={key}
            name={key}
            type={type}
            {...props}
            error={fieldError(key)}
            onChange={(e) => change(key, e.target.value)}
          />
        );
      })}
      {!firstImage && visibility}
      {error && (
        <div ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>
          <Notice>{error.message}</Notice>
        </div>
      )}
      {!id && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            Jooji
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Waa la kaydinayaa…' : 'Kaydi'}
          </Button>
        </div>
      )}
    </form>
  );
}
