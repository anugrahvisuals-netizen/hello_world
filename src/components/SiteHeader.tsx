'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useTheme } from '@/components/ThemeProvider';
import { NFL_LOGO_URL } from '@/data/teams';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/teams', label: 'Teams' },
  { href: '/game-day', label: 'Game Day' },
  { href: '/news', label: 'News' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const targetTheme = theme === 'dark' ? 'light' : 'dark';
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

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

  const handleLogout = async () => {
    await logout();
    router.refresh();
  };

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container nav-inner">
        <Link className="brand" href="/" aria-label="NFL More Than a Game home">
          <img
            className="brand-logo"
            src={NFL_LOGO_URL}
            alt="NFL shield logo"
            width={40}
            height={40}
          />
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
            const isCurrent = pathname === item.href || pathname.startsWith(`${item.href}/`);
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
            className="theme-toggle theme-toggle-icon"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${targetTheme} mode`}
            title={`Switch to ${targetTheme} mode`}
          >
            <span className="theme-icon" aria-hidden="true">
              {targetTheme === 'light' ? '☀' : '☾'}
            </span>
          </button>

          {!loading && user ? (
            <>
              <span className="user-pill" title={user.email}>
                {user.name}
              </span>
              <button
                type="button"
                className="button button-outline official-link"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link className="button button-primary official-link" href="/login">
              Login
            </Link>
          )}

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
