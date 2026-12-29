import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/Dialog.jsx';
import ContentForm from '../../components/admin/ContentForm.jsx';
import PairCards from '../../components/admin/PairCards.jsx';
import { Card, LoadState, Page, VisibilityBox } from '../../components/admin/PageParts.jsx';
import { useToast } from '../../components/admin/ToastProvider.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import { api } from '../../lib/api.js';

const FORM = 'section-form';

export default function SectionPage({ config }) {
  const { key, title, fields, pairs, alwaysVisible, visibilityHint } = config;
  const url = `/api/admin/sections/${key}`;
  const toast = useToast();
  const { data, error, reload, setData } = useLoad(() => api(url));
  const [version, setVersion] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save(body) {
    setData(await api(url, { method: 'PUT', body: { ...data.content, ...body } }));
    toast('Waa la kaydiyey');
  }

  async function reset() {
    setBusy(true);
    try {
      setData(await api(`${url}/reset`, { method: 'POST' }));
      setVersion((v) => v + 1); // clears unsaved edits in the form
      toast('Waa lagu celiyey sidii asalka');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (!data) {
    return (
      <Page title={title}>
        <LoadState error={error} onRetry={reload} />
      </Page>
    );
  }
  return (
    <Page title={title} formId={FORM} busy={busy}>
      <Card>
        <ContentForm
          key={version}
          id={FORM}
          fields={fields}
          saved={data.content}
          onSave={save}
          onBusyChange={setBusy}
          visibility={
            !alwaysVisible && (
              <div>
                <VisibilityBox
                  sectionKey={key}
                  visible={data.visible}
                  onChange={(visible) => setData((d) => ({ ...d, visible }))}
                />
                {visibilityHint && <p className="text-sm text-muted">{visibilityHint}</p>}
              </div>
            )
          }
        />
      </Card>
      {pairs && <PairCards pairs={pairs} content={data.content} onSave={save} />}
      <Button variant="ghost" className="justify-self-start px-2! text-sm text-ink!" onClick={() => setConfirming(true)}>
        <span aria-hidden="true">↺</span> Ku celi sidii asalka
      </Button>
      {confirming && (
        <ConfirmDialog
          title={`Ma ku celinaysaa ${title} sidii asalka?`}
          message="Qoraalka iyo sawirrada boggan waxaa lagu beddelayaa kuwii asalka ahaa. Dib looma soo celin karo."
          confirmLabel="Ku celi"
          busy={busy}
          onConfirm={reset}
          onCancel={() => setConfirming(false)}
        />
      )}
    </Page>
  );
}
