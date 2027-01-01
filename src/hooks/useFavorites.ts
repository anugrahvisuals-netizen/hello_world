'use client';

import { useCallback, useEffect, useState } from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/lib/storage';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(readStorage(STORAGE_KEYS.favorites, '[]'));
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((item): item is string => typeof item === 'string');
        setFavorites(new Set(valid));
      }
    } catch {
      setFavorites(new Set());
    }
    setIsHydrated(true);
  }, []);

  const toggleFavorite = useCallback((abbr: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(abbr)) next.delete(abbr);
      else next.add(abbr);
      writeStorage(STORAGE_KEYS.favorites, JSON.stringify([...next]));
      return next;
    });
  }, []);

  return { favorites, toggleFavorite, isHydrated };
}
