'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/lib/storage';

function readLocalFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(readStorage(STORAGE_KEYS.favorites, '[]'));
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // Ignore malformed localStorage values.
  }
  return [];
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [isHydrated, setIsHydrated] = useState(false);
  const favoritesRef = useRef<Set<string>>(favorites);
  favoritesRef.current = favorites;

  useEffect(() => {
    let cancelled = false;
    const localList = readLocalFavorites();
    setFavorites(new Set(localList));
    setIsHydrated(true);

    async function syncFromServer() {
      try {
        const response = await fetch('/api/favorites', { cache: 'no-store' });
        if (!response.ok) return;

        const data = (await response.json()) as { favorites?: unknown };
        if (cancelled || !Array.isArray(data.favorites)) return;

        const serverList = data.favorites.filter((item): item is string => typeof item === 'string');

        // Migrate any existing localStorage favorites on first connected visit.
        if (serverList.length === 0 && localList.length > 0) {
          const syncRes = await fetch('/api/favorites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ abbrs: localList }),
          });
          if (syncRes.ok) {
            const synced = (await syncRes.json()) as { favorites?: unknown };
            if (!cancelled && Array.isArray(synced.favorites)) {
              const merged = synced.favorites.filter(
                (item): item is string => typeof item === 'string'
              );
              setFavorites(new Set(merged));
              writeStorage(STORAGE_KEYS.favorites, JSON.stringify(merged));
              return;
            }
          }
        }

        if (!cancelled) {
          setFavorites(new Set(serverList));
          writeStorage(STORAGE_KEYS.favorites, JSON.stringify(serverList));
        }
      } catch {
        // Stay on localStorage seamlessly when offline or API unavailable.
      }
    }

    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFavorite = useCallback((abbr: string) => {
    const normalized = abbr.trim().toUpperCase();
    const currentlySaved = favoritesRef.current.has(normalized);
    const next = new Set(favoritesRef.current);

    if (currentlySaved) next.delete(normalized);
    else next.add(normalized);

    favoritesRef.current = next;
    setFavorites(next);
    writeStorage(STORAGE_KEYS.favorites, JSON.stringify([...next]));

    const persist = currentlySaved
      ? fetch(`/api/favorites/${encodeURIComponent(normalized)}`, { method: 'DELETE' })
      : fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ abbr: normalized }),
        });

    persist
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { favorites?: unknown };
        if (Array.isArray(data.favorites)) {
          const serverList = data.favorites.filter(
            (item): item is string => typeof item === 'string'
          );
          const synced = new Set(serverList);
          favoritesRef.current = synced;
          setFavorites(synced);
          writeStorage(STORAGE_KEYS.favorites, JSON.stringify(serverList));
        }
      })
      .catch(() => {
        // Keep optimistic local state when offline or DB is not configured.
      });
  }, []);

  return { favorites, toggleFavorite, isHydrated };
}
