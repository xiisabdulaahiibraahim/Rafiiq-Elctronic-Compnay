import Button from '../../components/ui/Button.jsx';

export default function ErrorPage() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="section-title">The page could not open</h1>
        <p className="mb-7 mt-3 text-muted">Reload to try again. If it keeps happening, check your connection.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    </main>
  );
}
