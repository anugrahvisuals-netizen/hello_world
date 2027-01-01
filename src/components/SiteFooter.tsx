'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NFL_LOGO_URL } from '@/data/teams';

export function SiteFooter() {
  const pathname = usePathname();

  const links =
    pathname.startsWith('/teams')
      ? [
          { href: '/', label: 'Home' },
          { href: '/game-day', label: 'Game Day' },
          { href: '/news', label: 'News' },
        ]
      : pathname === '/game-day'
        ? [
            { href: '/', label: 'Home' },
            { href: '/teams', label: 'Teams' },
            { href: '/news', label: 'News' },
          ]
        : pathname === '/news'
          ? [
              { href: '/', label: 'Home' },
              { href: '/teams', label: 'Teams' },
              { href: '/game-day', label: 'Game Day' },
            ]
          : [
              { href: '/teams', label: 'Teams' },
              { href: '/game-day', label: 'Game Day' },
              { href: '/news', label: 'News' },
            ];

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link className="brand" href="/">
          <img
            className="brand-logo"
            src={NFL_LOGO_URL}
            alt="NFL shield logo"
            width={34}
            height={34}
          />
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
