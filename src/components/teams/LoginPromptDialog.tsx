'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

interface LoginPromptDialogProps {
  open: boolean;
  onClose: () => void;
  nextPath?: string;
}

export function LoginPromptDialog({
  open,
  onClose,
  nextPath = '/teams',
}: LoginPromptDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="team-dialog"
      aria-labelledby="login-prompt-title"
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div className="dialog-body">
        <button
          className="dialog-close"
          type="button"
          aria-label="Close login prompt"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <p className="eyebrow">
          <span /> ACCOUNT REQUIRED
        </p>
        <h2 id="login-prompt-title">Sign in to save teams.</h2>
        <p>
          Create a free account or sign in to save your favorite NFL teams and filter by favorites.
        </p>
        <div className="dialog-actions">
          <Link
            className="button button-primary"
            href={`/login?next=${encodeURIComponent(nextPath)}`}
            onClick={() => dialogRef.current?.close()}
          >
            Sign in
          </Link>
          <Link
            className="button button-outline"
            href={`/login?mode=register&next=${encodeURIComponent(nextPath)}`}
            onClick={() => dialogRef.current?.close()}
          >
            Create account
          </Link>
        </div>
      </div>
    </dialog>
  );
}
