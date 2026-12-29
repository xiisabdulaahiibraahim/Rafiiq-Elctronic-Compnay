import { useState } from 'react';
import ContentForm from '../../components/admin/ContentForm.jsx';
import ItemDialog, { DeleteDialog } from '../../components/admin/ItemDialog.jsx';
import { AddButton, Card, ItemCard, LoadState, Page, VisibilityBox } from '../../components/admin/PageParts.jsx';
import { useToast } from '../../components/admin/ToastProvider.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import { api } from '../../lib/api.js';
import { ServiceIcon } from '../../lib/icons.jsx';
import { HEADING_FIELDS } from './pages.js';

const FORM = 'heading-form';

export default function ListPage({ config }) {
  const { key, title, endpoint, fields } = config;
  const sectionUrl = `/api/admin/sections/${key}`;
  const toast = useToast();
  const { data, error, reload, setData } = useLoad(async () => {
    const [items, section] = await Promise.all([api(endpoint), api(sectionUrl)]);
    return { items, section };
  });
  const [dialog, setDialog] = useState(null); // { type: 'item' | 'delete', item }
  const [busy, setBusy] = useState(false);

  const setItems = (items) => setData((d) => ({ ...d, items }));
  const closeDialog = () => setDialog(null);

  async function saveItem(body) {
    const { item } = dialog;
    const saved = await api(item ? `${endpoint}/${item.id}` : endpoint, { method: item ? 'PUT' : 'POST', body });
    setData((d) => ({
      ...d,
      items: item ? d.items.map((i) => (i.id === saved.id ? saved : i)) : [...d.items, saved],
    }));
    closeDialog();
    toast(item ? 'Waa la kaydiyey' : 'Waa lagu daray');
  }

  async function saveHeading(body) {
    const section = await api(sectionUrl, { method: 'PUT', body: { ...data.section.content, ...body } });
    setData((d) => ({ ...d, section }));
    toast('Waa la kaydiyey');
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`${endpoint}/${dialog.item.id}`, { method: 'DELETE' });
      setItems(data.items.filter((i) => i.id !== dialog.item.id));
      toast('Waa la tirtiray');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      closeDialog();
    }
  }

  async function moveUp(index) {
    const before = data.items;
    const next = [...before];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setItems(next);
    setBusy(true);
    try {
      await api(`${endpoint}/reorder`, { method: 'POST', body: { orderedIds: next.map((i) => i.id) } });
      toast('Kala horreynta waa la kaydiyey');
    } catch (err) {
      setItems(before);
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <Page title={title}>
        <LoadState error={error} onRetry={reload} />
      </Page>
    );
  }

  const { items, section } = data;
  const picture = (item) => {
    const url = config.image && item[config.image];
    return url && <img src={url} alt="" loading="lazy" className="size-16 shrink-0 rounded-[0.625rem] object-cover" />;
  };

  return (
    <Page title={title} formId={FORM} busy={busy}>
      <Card>
        <ContentForm
          id={FORM}
          fields={HEADING_FIELDS}
          saved={section.content}
          onSave={saveHeading}
          onBusyChange={setBusy}
          visibility={
            <VisibilityBox
              sectionKey={key}
              visible={section.visible}
              onChange={(visible) => setData((d) => ({ ...d, section: { ...d.section, visible } }))}
            />
          }
        />
      </Card>
      {items.length === 0 && (
        <Card>
          <p className="text-muted">Weli waxba kuma jiraan. Qaybtu website-ka kama muuqato ilaa aad mid ku darto.</p>
        </Card>
      )}
      <ul className="grid gap-4">
        {items.map((item, index) => (
          <ItemCard
            key={item.id}
            name={item[config.name]}
            text={item[config.detail]}
            picture={picture(item)}
            icon={config.icon && <ServiceIcon name={item[config.icon]} size={18} />}
            first={index === 0}
            busy={busy}
            onEdit={() => setDialog({ type: 'item', item })}
            onUp={() => moveUp(index)}
            onDelete={() => setDialog({ type: 'delete', item })}
          />
        ))}
      </ul>
      <AddButton onClick={() => setDialog({ type: 'item' })} />

      {dialog?.type === 'item' && (
        <ItemDialog fields={fields} item={dialog.item} onSave={saveItem} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog name={dialog.item[config.name]} busy={busy} onConfirm={remove} onCancel={closeDialog} />
      )}
    </Page>
  );
}
