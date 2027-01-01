'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/lib/storage';

export type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (next: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const queryTheme = new URLSearchParams(window.location.search).get('theme');
  if (queryTheme === 'dark' || queryTheme === 'light') return queryTheme;
  const stored = readStorage(STORAGE_KEYS.theme, 'dark');
  return stored === 'light' ? 'light' : 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');

  const applyTheme = useCallback((next: Theme) => {
    const normalized: Theme = next === 'light' ? 'light' : 'dark';
    setThemeState(normalized);
    document.documentElement.dataset.theme = normalized;
    writeStorage(STORAGE_KEYS.theme, normalized);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('theme')) {
        url.searchParams.set('theme', normalized);
        window.history.replaceState(null, '', url.href);
      }
    } catch {
      // Ignore history API restrictions.
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('js');
    applyTheme(resolveInitialTheme());
  }, [applyTheme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      writeStorage(STORAGE_KEYS.theme, next);
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('theme')) {
          url.searchParams.set('theme', next);
          window.history.replaceState(null, '', url.href);
        }
      } catch {
        // Ignore history API restrictions.
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
