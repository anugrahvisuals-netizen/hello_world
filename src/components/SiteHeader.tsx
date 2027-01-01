'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/teams', label: 'Teams' },
  { href: '/game-day', label: 'Game Day' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const targetTheme = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container nav-inner">
        <Link className="brand" href="/" aria-label="NFL More Than a Game home">
          <span className="brand-mark">
            NFL<span className="brand-dot">.</span>
          </span>
          <span className="brand-text">
            NATIONAL
            <br />
            FOOTBALL LEAGUE
          </span>
        </Link>

        <nav
          className={`site-nav${menuOpen ? ' is-open' : ''}`}
          id="site-nav"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${targetTheme} mode`}
          >
            <span className="theme-icon" aria-hidden="true">
              {targetTheme === 'light' ? '☀' : '☾'}
            </span>
            <span className="theme-label">
              {targetTheme === 'light' ? 'Light mode' : 'Dark mode'}
            </span>
          </button>

          <a className="button button-outline official-link" href="https://www.nfl.com/">
            NFL.com
          </a>

          <button
            className="menu-toggle"
            aria-controls="site-nav"
            aria-expanded={menuOpen}
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
