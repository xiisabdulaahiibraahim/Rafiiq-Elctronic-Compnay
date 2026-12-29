import { useEffect } from 'react';
import Button from '../../components/ui/Button.jsx';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found | RAFIIQ';
  }, []);
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="section-title">This page does not exist</h1>
        <p className="mb-7 mt-3 text-muted">The address may be wrong, or the page was moved.</p>
        <Button href="/">Go to the website</Button>
      </div>
    </main>
  );
}
