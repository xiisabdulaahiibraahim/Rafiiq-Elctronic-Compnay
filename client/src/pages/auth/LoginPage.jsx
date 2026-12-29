import { useEffect, useState } from 'react';
import { ArrowLeft, Lock, User } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Notice from '../../components/ui/Notice.jsx';
import Pair from '../../components/ui/Pair.jsx';
import PasswordField from '../../components/ui/PasswordField.jsx';

export default function LoginPage() {
  const { user, notice, login } = useAuth();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // undefined while loading, '' when the dashboard has no logo.
  const [logoUrl, setLogoUrl] = useState();

  useEffect(() => {
    document.title = 'Login | RAFIIQ';
    api('/api/public/content').then(
      ({ brand }) => {
        setLogoUrl(brand.content.logoUrl);
        const icon = brand.content.faviconUrl || brand.content.logoUrl;
        if (icon) document.querySelector('link[rel="icon"]')?.setAttribute('href', icon);
      },
      () => setLogoUrl('')
    );
  }, []);

  if (user) return <Navigate to={location.state?.from || '/admin/overview'} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-maroon px-4 py-10">
      <Pair colors={['#93003A', '#74002D']} className="absolute -bottom-40 left-1/2 w-[46rem] max-w-none -translate-x-1/2" />
      <div className="relative w-full max-w-md rounded-[2rem] bg-white p-7 shadow-lift sm:p-10">
        <div className="grid h-24 place-items-center">
          {logoUrl && <img src={logoUrl} alt="RAFIIQ" className="h-24 w-auto max-w-60 object-contain" />}
          {logoUrl === '' && (
            <span className="grid size-14 place-items-center rounded-full bg-maroon text-pink">
              <Lock size={24} aria-hidden="true" />
            </span>
          )}
        </div>
        <h1 className="mt-5 text-center text-3xl font-extrabold tracking-tight text-maroon">Log in to RAFIIQ</h1>
        <p className="mt-2 text-center text-muted">Manage the website content and messages.</p>
        <form onSubmit={submit} className="mt-7 grid gap-5">
          <Field
            label="Username"
            icon={User}
            required
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Notice>{error || notice}</Notice>
          <Button type="submit" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>
        </form>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-lg py-2 font-semibold text-crimson underline-offset-4 hover:underline"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back to the website
        </Link>
      </div>
    </main>
  );
}
