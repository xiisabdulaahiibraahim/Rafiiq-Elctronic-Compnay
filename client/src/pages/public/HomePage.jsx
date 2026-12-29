import { useEffect, useState } from 'react';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import Hero from '../../components/sections/Hero.jsx';
import About from '../../components/sections/About.jsx';
import MissionVision from '../../components/sections/MissionVision.jsx';
import Services from '../../components/sections/Services.jsx';
import Projects from '../../components/sections/Projects.jsx';
import Process from '../../components/sections/Process.jsx';
import OptionalList from '../../components/sections/OptionalList.jsx';
import Contact from '../../components/sections/Contact.jsx';
import Team from '../../components/sections/Team.jsx';
import Button from '../../components/ui/Button.jsx';
import { api } from '../../lib/api.js';

/** In production the server places the content in the page, so nothing has to load first. */
function takeEmbeddedContent() {
  const script = document.getElementById('initial-content');
  if (!script) return null;
  const content = JSON.parse(script.textContent);
  return content;
}

export default function HomePage() {
  const [content, setContent] = useState(takeEmbeddedContent);
  const [error, setError] = useState('');

  function load() {
    setError('');
    api('/api/public/content').then(setContent, (err) => setError(err.message));
  }

  useEffect(() => {
    // The embedded copy is only right for the first view; coming back from the dashboard needs a new one.
    const script = document.getElementById('initial-content');
    if (script && content) {
      const timer = setTimeout(() => script.remove());
      return () => clearTimeout(timer);
    }
    load();
    return undefined;
  }, []);

  useEffect(() => {
    if (!content) return;
    const brand = content.brand.content;
    document.title = brand.seoTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', brand.seoDescription);
    document.querySelector('link[rel="icon"]')?.setAttribute('href', brand.faviconUrl || brand.logoUrl || '/favicon.svg');
    // The sections did not exist yet when the browser first looked for the #anchor.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [content]);

  if (!content) {
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        {error ? (
          <div>
            <p className="mb-5 text-ink">{error}</p>
            <Button onClick={load}>Try again</Button>
          </div>
        ) : (
          <p role="status" className="text-maroon">
            Loading…
          </p>
        )}
      </main>
    );
  }

  const show = (key, Section, props) =>
    content[key].visible && (
      <Section content={content[key].content} items={content[key].items} contact={content.contact.content} {...props} />
    );
  const visible = (key) =>
    content[key].visible && (key !== 'team' || content.team.items.length > 0);

  return (
    <div id="top">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-white px-4 py-3 font-bold text-maroon focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header brand={content.brand.content} isVisible={visible} />
      <main id="main" tabIndex={-1} className="outline-none">
        {show('hero', Hero, { projectsVisible: content.projects.visible })}
        {show('about', About)}
        {show('missionVision', MissionVision)}
        {show('services', Services)}
        {show('projects', Projects)}
        {show('process', Process)}
        {show('values', OptionalList, { id: 'values' })}
        {show('industries', OptionalList, { id: 'industries' })}
        {show('whyUs', OptionalList, { id: 'why-us' })}
        {show('contact', Contact)}
        {show('team', Team)}
      </main>
      <Footer brand={content.brand.content} />
    </div>
  );
}
