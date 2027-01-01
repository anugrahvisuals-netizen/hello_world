'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import { LoginPromptDialog } from './LoginPromptDialog';

interface TeamDetailActionsProps {
  abbr: string;
  slug: string;
}

export function TeamDetailActions({ abbr, slug }: TeamDetailActionsProps) {
  const { favorites, toggleFavorite, isAuthenticated } = useFavorites();
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);

  const isSaved = favorites.has(abbr);

  const handleSaveClick = async () => {
    if (!isAuthenticated) {
      setLoginPromptOpen(true);
      return;
    }
    const res = await toggleFavorite(abbr);
    if (res.requiresAuth) {
      setLoginPromptOpen(true);
    }
  };

  return (
    <>
      <div className="dialog-actions">
        <button
          type="button"
          className="button button-primary"
          aria-pressed={isSaved}
          onClick={handleSaveClick}
        >
          {isSaved ? '♥ Saved to favorites' : '♡ Save team'}
        </button>
        <Link className="button button-outline" href="/teams">
          ← All 32 teams
        </Link>
        <Link className="button button-outline" href="/game-day">
          Game Day challenge
        </Link>
      </div>

      <LoginPromptDialog
        open={loginPromptOpen}
        onClose={() => setLoginPromptOpen(false)}
        nextPath={`/teams/${slug}`}
      />
    </>
  );
}
