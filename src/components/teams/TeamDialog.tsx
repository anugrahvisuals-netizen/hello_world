'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { getTeamLogoUrl, type Team } from '@/data/teams';

interface TeamDialogProps {
  team: Team | null;
  isSaved: boolean;
  onToggleFavorite: (abbr: string) => void;
  onClose: () => void;
}

export function TeamDialog({ team, isSaved, onToggleFavorite, onClose }: TeamDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (team && !dialog.open) {
      dialog.showModal();
    } else if (!team && dialog.open) {
      dialog.close();
    }
  }, [team]);

  const handleCloseClick = () => {
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="team-dialog"
      className="team-dialog"
      aria-labelledby="dialog-title"
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div className="dialog-body">
        <button
          className="dialog-close"
          type="button"
          aria-label="Close team details"
          onClick={handleCloseClick}
        >
          ×
        </button>
        <div id="team-dialog-content">
          {team && (
            <>
              <div
                className="dialog-emblem"
                style={{ '--team-color': team.color } as CSSProperties}
              >
                <img
                  src={getTeamLogoUrl(team.abbr)}
                  alt={`${team.city} ${team.nickname} logo`}
                  width={58}
                  height={58}
                />
              </div>
              <h2 id="dialog-title">
                {team.city} {team.nickname}
              </h2>
              <p>
                {team.conference} · {team.division} Division
              </p>
              <div className="dialog-actions">
                <Link
                  className="button button-primary"
                  href={`/teams/${team.slug}`}
                  onClick={handleCloseClick}
                >
                  Open team page
                </Link>
                <button
                  className="button button-outline"
                  type="button"
                  id="modal-favorite"
                  aria-pressed={isSaved}
                  onClick={() => onToggleFavorite(team.abbr)}
                >
                  {isSaved ? '♥ Saved' : '♡ Save team'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
