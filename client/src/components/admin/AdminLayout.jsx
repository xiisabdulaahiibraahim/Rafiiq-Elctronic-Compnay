import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import { api } from '../../lib/api.js';
import { discardUnsavedChanges, hasUnsavedChanges, useUnsavedBlocker } from '../../lib/unsaved.js';
import Dialog, { ConfirmDialog } from '../ui/Dialog.jsx';
import { LoadState } from './PageParts.jsx';
import { ToastProvider, useToast } from './ToastProvider.jsx';

const NAV = [
  ['overview', 'Guudmar', '🏠'],
  ['brand', 'Logo & Brand', '✨'],
  ['hero', 'Hero', '🖼️'],
  ['about', 'About', 'ℹ️'],
  ['mission-vision', 'Mission & Vision', '🚀'],
  ['values', 'Values', '💎'],
  ['services', 'Services', '🛠️'],
  ['projects', 'Projects', '📁'],
  ['process', 'Process', '🔁'],
  ['industries', 'Industries', '🏢'],
  ['why-us', 'Why us', '⭐'],
  ['contact', 'Contact', '📞'],
  ['team', 'Team', '👥'],
  ['messages', 'Fariimaha', '📩'],
  ['account', 'Koontada', '🔑'],
];

const linkStyle = 'flex min-h-10 w-full items-center gap-3 rounded-[0.625rem] px-3.5 text-sm font-medium';
const idle = 'text-white hover:bg-white/15';

const Emoji = ({ children }) => (
  <span aria-hidden="true" className="w-4 shrink-0 text-center">
    {children}
  </span>
);

function Sidebar({ logoUrl, onNavigate, onLogout }) {
  return (
    <div className="on-dark min-h-full bg-linear-160 from-crimson to-maroon px-3.5 py-5">
      <p className="mb-5 flex items-center gap-2.5 px-1 font-extrabold text-white">
        {logoUrl && <img src={logoUrl} alt="" className="size-10 rounded-full border border-white/70 object-cover" />}
        RAFIIQ Admin
      </p>
      <nav aria-label="Dashboard" className="grid gap-1">
        {NAV.map(([path, label, icon]) => (
          <NavLink
            key={path}
            to={`/admin/${path}`}
            onClick={onNavigate}
            className={({ isActive }) => `${linkStyle} ${isActive ? 'bg-white text-crimson' : idle}`}
          >
            <Emoji>{icon}</Emoji>
            {label}
          </NavLink>
        ))}
        <hr className="my-2 border-white/20" />
        <a href="/" target="_blank" rel="noreferrer" className={`${linkStyle} ${idle}`}>
          <Emoji>🌐</Emoji>
          Fur website-ka
        </a>
        <button type="button" onClick={onLogout} className={`${linkStyle} ${idle}`}>
          <Emoji>🚪</Emoji>
          Ka bax
        </button>
      </nav>
    </div>
  );
}

function Shell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const toast = useToast();
  const { data: brand } = useLoad(() => api('/api/admin/sections/brand'));
  const logoUrl = brand?.content.logoUrl;
  const blocker = useUnsavedBlocker();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const current = NAV.find(([path]) => pathname === `/admin/${path}`)?.[1] ?? 'Dashboard';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = `${current} | RAFIIQ dashboard`;
  }, [pathname, current]);

  async function doLogout() {
    setAskLogout(false);
    setDrawerOpen(false);
    discardUnsavedChanges();
    try {
      await logout();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
  const requestLogout = () => (hasUnsavedChanges() ? setAskLogout(true) : doLogout());

  return (
    <div className="min-h-dvh bg-blush lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto lg:block">
        <Sidebar logoUrl={logoUrl} onLogout={requestLogout} />
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex h-15 items-center gap-2 border-b border-maroon/10 bg-white px-2 py-2 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Fur menu-ga"
            className="grid size-11 place-items-center rounded-xl text-maroon hover:bg-blush"
          >
            <Menu size={24} aria-hidden="true" />
          </button>
          <span className="font-extrabold text-crimson">RAFIIQ Admin</span>
        </div>
        <main>
          <Outlet />
        </main>
      </div>

      {drawerOpen && (
        <Dialog title="Menu" layout="drawer" onClose={() => setDrawerOpen(false)}>
          <Sidebar logoUrl={logoUrl} onNavigate={() => setDrawerOpen(false)} onLogout={requestLogout} />
        </Dialog>
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Ma ka tagaysaa adigoon kaydin?"
          message="Isbeddelka boggan lama kaydin."
          confirmLabel="Ka tag"
          cancelLabel="Sii wad tafatirka"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
      {askLogout && (
        <ConfirmDialog
          title="Ma ka baxaysaa adigoon kaydin?"
          message="Isbeddelka boggan lama kaydin."
          confirmLabel="Ka bax"
          cancelLabel="Sii wad tafatirka"
          onConfirm={doLogout}
          onCancel={() => setAskLogout(false)}
        />
      )}
    </div>
  );
}

export default function AdminLayout() {
  const { user, status } = useAuth();
  const { pathname } = useLocation();

  if (status !== 'ready') {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <LoadState
          error={status === 'error' && 'Server-ka lama gaari karo.'}
          onRetry={() => window.location.reload()}
        />
      </main>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
