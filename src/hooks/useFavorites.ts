'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

export function useFavorites() {
  const { user, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [isHydrated, setIsHydrated] = useState(false);
  const favoritesRef = useRef<Set<string>>(favorites);
  favoritesRef.current = favorites;

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      const empty = new Set<string>();
      favoritesRef.current = empty;
      setFavorites(empty);
      setIsHydrated(true);
      return;
    }

    let cancelled = false;
    async function loadServerFavorites() {
      try {
        const response = await fetch('/api/favorites', { cache: 'no-store' });
        if (!response.ok) return;

        const data = (await response.json()) as { favorites?: unknown };
        if (cancelled || !Array.isArray(data.favorites)) return;

        const serverList = data.favorites.filter((item): item is string => typeof item === 'string');
        const synced = new Set(serverList);
        favoritesRef.current = synced;
        setFavorites(synced);
      } catch {
        // Ignore transient network errors.
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    }

    loadServerFavorites();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const toggleFavorite = useCallback(
    async (abbr: string): Promise<{ ok: boolean; requiresAuth?: boolean }> => {
      if (!user) {
        return { ok: false, requiresAuth: true };
      }

      const normalized = abbr.trim().toUpperCase();
      const currentlySaved = favoritesRef.current.has(normalized);
      const next = new Set(favoritesRef.current);

      if (currentlySaved) next.delete(normalized);
      else next.add(normalized);

      favoritesRef.current = next;
      setFavorites(next);

      try {
        const res = currentlySaved
          ? await fetch(`/api/favorites/${encodeURIComponent(normalized)}`, { method: 'DELETE' })
          : await fetch('/api/favorites', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ abbr: normalized }),
            });

        if (res.status === 401) {
          return { ok: false, requiresAuth: true };
        }

        if (res.ok) {
          const data = (await res.json()) as { favorites?: unknown };
          if (Array.isArray(data.favorites)) {
            const serverList = data.favorites.filter(
              (item): item is string => typeof item === 'string'
            );
            const synced = new Set(serverList);
            favoritesRef.current = synced;
            setFavorites(synced);
          }
          return { ok: true };
        }
      } catch {
        // Revert optimistic update on failure.
      }

      const reverted = new Set(favoritesRef.current);
      if (currentlySaved) reverted.add(normalized);
      else reverted.delete(normalized);
      favoritesRef.current = reverted;
      setFavorites(reverted);
      return { ok: false };
    },
    [user]
  );

  return { favorites, toggleFavorite, isHydrated, isAuthenticated: Boolean(user) };
}
