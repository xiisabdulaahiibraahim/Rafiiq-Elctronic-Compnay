import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Brand from '../ui/Brand.jsx';

const NAV = [
  ['about', 'About'],
  ['services', 'Services'],
  ['projects', 'Projects'],
  ['process', 'Process'],
  ['team', 'Team'],
  ['contact', 'Contact'],
];

export default function Header({ brand, isVisible }) {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const links = NAV.filter(([key]) => isVisible(key));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPress = (e) => !header.current?.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  const login = (className) => (
    <Link
      to="/login"
      className={`min-h-11 items-center justify-center gap-1.5 rounded-lg bg-crimson px-5 font-semibold text-white transition-colors hover:bg-maroon ${className}`}
    >
      <span aria-hidden="true">🔒</span>
      Login
    </Link>
  );

  return (
    <header ref={header} className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgb(92_0_32/0.1)]">
      <div className="shell flex h-16 items-center justify-between gap-6">
        <a href="#top" aria-label={`${brand.siteName}, back to top`} className="flex rounded-lg text-crimson">
          <Brand brand={brand} />
        </a>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex gap-0.5">
            {links.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="block rounded-lg px-2 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-blush hover:text-crimson"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {login('hidden text-sm lg:inline-flex')}
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="-mr-2 grid size-12 place-items-center rounded-xl text-maroon hover:bg-blush lg:hidden"
        >
          {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-maroon/10 bg-white pb-6 pt-2 shadow-lift lg:hidden"
        >
          <div className="shell">
            <ul className="mb-4">
              {links.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3.5 text-lg font-semibold text-ink hover:bg-blush"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            {login('flex w-full')}
          </div>
        </nav>
      )}
    </header>
  );
}
