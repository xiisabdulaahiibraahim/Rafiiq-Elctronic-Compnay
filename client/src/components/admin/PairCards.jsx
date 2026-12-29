import { useState } from 'react';
import ItemDialog, { DeleteDialog } from './ItemDialog.jsx';
import { AddButton, ItemCard } from './PageParts.jsx';
import { useToast } from './ToastProvider.jsx';

/** Edits the fixed title + text pairs inside one section (mission and vision) as a list. */
export default function PairCards({ pairs, content, onSave }) {
  const toast = useToast();
  const [dialog, setDialog] = useState(null); // { type: 'item' | 'delete', index }
  const [busy, setBusy] = useState(false);
  const items = pairs
    .map(([title, text]) => ({ title: content[title], description: content[text] }))
    .filter((item) => item.title || item.description);

  // Entries always fill the first pairs; the ones left over are emptied.
  const store = (next) =>
    onSave(
      Object.fromEntries(
        pairs.flatMap(([title, text], i) => [
          [title, next[i]?.title ?? ''],
          [text, next[i]?.description ?? ''],
        ])
      )
    );

  async function change(next) {
    setBusy(true);
    try {
      await store(next);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      setDialog(null);
    }
  }

  async function saveItem(body) {
    const next = [...items];
    next[dialog.index] = body;
    await store(next);
    setDialog(null);
  }

  const current = dialog && items[dialog.index];
  return (
    <>
      <ul className="grid gap-4">
        {items.map((item, index) => (
          <ItemCard
            key={index}
            name={item.title}
            text={item.description}
            first={index === 0}
            busy={busy}
            onEdit={() => setDialog({ type: 'item', index })}
            onUp={() => change(items.with(index, items[index - 1]).with(index - 1, item))}
            onDelete={() => setDialog({ type: 'delete', index })}
          />
        ))}
      </ul>
      {items.length < pairs.length && <AddButton onClick={() => setDialog({ type: 'item', index: items.length })} />}
      {dialog?.type === 'item' && (
        <ItemDialog fields={PAIR_FIELDS} item={current} onSave={saveItem} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          name={current.title}
          busy={busy}
          onConfirm={() => change(items.filter((_, i) => i !== dialog.index))}
          onCancel={() => setDialog(null)}
        />
      )}
    </>
  );
}

const PAIR_FIELDS = [
  { key: 'title', label: 'Cinwaan / Magac', maxLength: 80, required: true },
  { key: 'description', label: 'Qoraal / Xirfad', maxLength: 800, required: true, type: 'textarea', rows: 4 },
];
