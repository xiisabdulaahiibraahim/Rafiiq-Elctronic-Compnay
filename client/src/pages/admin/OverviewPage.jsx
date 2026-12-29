import { Link } from 'react-router-dom';
import { Card, LoadState, Page } from '../../components/admin/PageParts.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import { api } from '../../lib/api.js';

export default function OverviewPage() {
  const { data, error, reload } = useLoad(() => api('/api/admin/overview'));
  if (!data) {
    return (
      <Page title="Guudmar">
        <LoadState error={error} onRetry={reload} />
      </Page>
    );
  }

  const { stats } = data;
  const tiles = [
    ['Services', stats.services, 'services'],
    ['Projects', stats.projects, 'projects'],
    ['Team', stats.team, 'team'],
  ];
  return (
    <Page title="Guudmar">
      <Card>
        <h2 className="text-xl font-extrabold leading-tight text-crimson">
          Ku soo dhawoow <span aria-hidden="true">👋</span>
        </h2>
        <p className="leading-relaxed">Dooro qayb, wax ka beddel, kadib riix Kaydi. Website-ka isla markiiba wuu isbeddelayaa.</p>
        {stats.unread > 0 && (
          <Link to="/admin/messages" className="mt-2 inline-block rounded font-bold text-crimson underline underline-offset-4">
            Fariimo cusub: {stats.unread}
          </Link>
        )}
      </Card>
      <Card>
        <Link to="/admin/account" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blush px-4 text-sm font-medium hover:bg-pink/60">
          <span aria-hidden="true">🔑</span> Beddel password-ka
        </Link>
      </Card>
      <ul className="grid grid-cols-3 gap-3">
        {tiles.map(([label, value, to]) => (
          <li key={label}>
            <Link to={`/admin/${to}`} className="block rounded-lg bg-crimson px-4 pb-4 pt-5 text-white hover:bg-maroon">
              <span className="block text-[2rem] font-extrabold leading-10">{value}</span>
              <span className="block text-sm font-medium">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
