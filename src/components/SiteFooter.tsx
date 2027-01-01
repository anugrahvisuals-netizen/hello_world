'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SiteFooter() {
  const pathname = usePathname();

  const links =
    pathname === '/teams'
      ? [
          { href: '/', label: 'Home' },
          { href: '/game-day', label: 'Game Day' },
        ]
      : pathname === '/game-day'
        ? [
            { href: '/', label: 'Home' },
            { href: '/teams', label: 'Teams' },
          ]
        : [
            { href: '/teams', label: 'Teams' },
            { href: '/game-day', label: 'Game Day' },
          ];

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link className="brand" href="/">
          <span className="brand-mark">
            NFL<span className="brand-dot">.</span>
          </span>
        </Link>
        <p>Independent promotional concept. Not affiliated with or endorsed by the NFL.</p>
        <div>
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
