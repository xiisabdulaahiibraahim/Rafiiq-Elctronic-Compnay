import { useState } from 'react';
import { Mail, MessageCircle, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Dialog, { ConfirmDialog } from '../../components/ui/Dialog.jsx';
import { Card, LoadState, Page } from '../../components/admin/PageParts.jsx';
import { useToast } from '../../components/admin/ToastProvider.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import { api } from '../../lib/api.js';
import { internationalPhone, whatsappLink } from '../../lib/site.js';

const formatDate = (date) =>
  new Date(date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default function MessagesPage() {
  const toast = useToast();
  const { data: messages, error, reload, setData } = useLoad(() => api('/api/admin/messages'));
  const [openId, setOpenId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const open = messages?.find((m) => m.id === openId);

  async function setRead(message, read) {
    try {
      const saved = await api(`/api/admin/messages/${message.id}`, { method: 'PATCH', body: { read } });
      setData((list) => list.map((m) => (m.id === saved.id ? saved : m)));
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function openMessage(message) {
    setOpenId(message.id);
    if (!message.read) setRead(message, true);
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/api/admin/messages/${deleting.id}`, { method: 'DELETE' });
      setData((list) => list.filter((m) => m.id !== deleting.id));
      setOpenId(null);
      toast('Fariinta waa la tirtiray');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  return (
    <Page title="Fariimaha">
      {!messages && <LoadState error={error} onRetry={reload} />}
      {messages?.length === 0 && (
        <Card>
          <p className="text-muted">Weli fariin ma jirto. Halkan ayay ka soo muuqanayaan marka qof foomka Contact soo diro.</p>
        </Card>
      )}
      {messages?.length > 0 && (
        <ul className="overflow-hidden rounded-2xl bg-white shadow-soft">
          {messages.map((message) => (
            <li key={message.id} className="flex items-center gap-2 border-b border-maroon/10 pr-3 last:border-0">
              <button
                type="button"
                onClick={() => openMessage(message)}
                className="min-w-0 flex-1 px-5 py-4 text-left -outline-offset-3 hover:bg-blush/60 sm:px-6"
              >
                <span className="flex flex-wrap items-center gap-x-3">
                  <span className={message.read ? 'font-medium' : 'font-extrabold text-maroon'}>{message.name}</span>
                  {!message.read && (
                    <span className="rounded-full bg-crimson px-2.5 py-0.5 text-xs font-bold text-white">Cusub</span>
                  )}
                  <span className="text-sm text-muted">{formatDate(message.createdAt)}</span>
                </span>
                <span className="mt-1 block truncate text-sm text-muted">{message.body}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleting(message)}
                aria-label={`Tirtir fariinta ${message.name}`}
                className="grid size-11 shrink-0 place-items-center rounded-xl text-crimson hover:bg-blush"
              >
                <Trash2 size={19} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <Dialog title={`Fariin ka timid ${open.name}`} onClose={() => setOpenId(null)}>
          <p className="text-sm text-muted">
            {formatDate(open.createdAt)}
            <br />
            {open.phone && (
              <a href={`tel:${open.phone.replace(/[^+\d]/g, '')}`} className="font-semibold text-crimson underline underline-offset-4">
                {open.phone}
              </a>
            )}
            {open.email && <span className="block">{open.email}</span>}
          </p>
          <p className="mt-4 whitespace-pre-wrap break-words rounded-2xl bg-blush p-5 leading-relaxed">{open.body}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {open.email && (
              <Button href={`mailto:${open.email}`}>
                <Mail size={18} aria-hidden="true" />
                Email ugu jawaab
              </Button>
            )}
            {open.phone && (
              <Button variant="secondary" href={whatsappLink(internationalPhone(open.phone))}>
                <MessageCircle size={18} aria-hidden="true" />
                WhatsApp
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setRead(open, false);
                setOpenId(null);
              }}
            >
              Ka dhig mid aan la akhrin
            </Button>
          </div>
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title="Ma tirtiraysaa fariintan?"
          message={`Fariinta ${deleting.name} gebi ahaanba waa la tirtirayaa. Dib looma soo celin karo.`}
          confirmLabel="Tirtir"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Page>
  );
}
