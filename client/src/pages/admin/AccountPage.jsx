import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Notice from '../../components/ui/Notice.jsx';
import PasswordField from '../../components/ui/PasswordField.jsx';
import { Card, Page } from '../../components/admin/PageParts.jsx';
import { useToast } from '../../components/admin/ToastProvider.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUnsavedChanges } from '../../lib/unsaved.js';

const MIN = 10;
const EMPTY = { current: '', next: '', repeat: '' };

export default function AccountPage() {
  const { user, changePassword } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState({}); // { current, next, repeat, other }
  const [busy, setBusy] = useState(false);
  useUnsavedChanges(Object.values(form).some(Boolean));

  const bind = (key) => ({ value: form[key], error: error[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const count = [...form.next].length;

  async function submit(e) {
    e.preventDefault();
    const problems = {
      ...(!form.current && { current: 'Geli password-ka aad hadda ku gasho dashboard-ka.' }),
      ...(count < MIN && { next: `Waa ${count} xaraf. Waxaa loo baahan yahay ugu yaraan ${MIN}.` }),
      ...(count >= MIN && form.next === form.current && { next: 'Dooro password ka duwan kan hadda.' }),
      ...(form.next !== form.repeat && { repeat: 'Password-yada cusub isku mid ma aha' }),
    };
    if (Object.keys(problems).length) return setError(problems);
    setBusy(true);
    setError({});
    try {
      await changePassword(form.current, form.next);
      setForm(EMPTY);
      toast('Password-ka waa la beddelay. Qalabka kale waa laga saaray.');
    } catch (err) {
      setError({ [err.code === 'WRONG_PASSWORD' ? 'current' : 'other']: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page title="Koontada">
      <Card>
        <p className="mb-6 text-muted">
          Waxaad ku jirtaa <strong className="text-ink">{user.username}</strong>
        </p>
        <h2 className="mb-5 text-xl font-extrabold text-crimson">Beddel password-ka</h2>
        <form onSubmit={submit} noValidate className="grid gap-5">
          <PasswordField label="Password-ka hadda" hint="Kan aad hadda ku gasho dashboard-ka." autoComplete="current-password" {...bind('current')} />
          <PasswordField label="Password cusub" autoComplete="new-password" hint={`Ugu yaraan ${MIN} xaraf. Hadda: ${count}.`} {...bind('next')} />
          <PasswordField label="Ku celi password-ka cusub" autoComplete="new-password" {...bind('repeat')} />
          <Notice>{error.other}</Notice>
          <Button type="submit" disabled={busy} className="justify-self-start">
            {busy ? 'Waa la beddelayaa…' : 'Beddel password-ka'}
          </Button>
        </form>
      </Card>
    </Page>
  );
}
