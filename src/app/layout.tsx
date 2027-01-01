import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'NFL — More Than a Game',
  description:
    'An independent showcase celebrating the game, teams, and game-day experience of the National Football League.',
};

const jsInitScript = `
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var params = new URLSearchParams(window.location.search);
    var q = params.get('theme');
    var stored = window.localStorage.getItem('nfl-theme');
    var next = q === 'light' || q === 'dark' ? q : (stored === 'light' ? 'light' : 'dark');
    root.dataset.theme = next;
  } catch (e) {
    root.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <a className="skip-link" href="#main">
              Skip to content
            </a>
            <SiteHeader />
            {children}
            <SiteFooter />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
