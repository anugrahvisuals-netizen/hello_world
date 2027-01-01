'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';

type AuthMode = 'login' | 'register';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, register, logout } = useAuth();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const nextPath = searchParams.get('next') || '/teams';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const result =
      mode === 'register'
        ? await register(name, email, password)
        : await login(email, password);

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Authentication failed.');
      return;
    }

    router.push(nextPath.startsWith('/') ? nextPath : '/teams');
    router.refresh();
  };

  if (user) {
    return (
      <div className="auth-card glass">
        <p className="eyebrow">
          <span /> SIGNED IN
        </p>
        <h1>Welcome, {user.name}.</h1>
        <p className="auth-subtitle">
          You are signed in as <strong>{user.email}</strong>. Your favorite teams are synced to your
          account.
        </p>
        <div className="auth-actions">
          <Link className="button button-primary" href="/teams">
            Browse teams
          </Link>
          <button type="button" className="button button-outline" onClick={() => logout()}>
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card glass">
      <div className="auth-tabs" role="tablist" aria-label="Account mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'active' : ''}
          onClick={() => {
            setMode('login');
            setError(null);
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={mode === 'register' ? 'active' : ''}
          onClick={() => {
            setMode('register');
            setError(null);
          }}
        >
          Create Account
        </button>
      </div>

      <p className="eyebrow">
        <span /> {mode === 'login' ? 'WELCOME BACK' : 'JOIN THE LEAGUE'}
      </p>
      <h1>{mode === 'login' ? 'Sign in.' : 'Create account.'}</h1>
      <p className="auth-subtitle">
        {mode === 'login'
          ? 'Sign in to view and manage your saved favorite NFL teams.'
          : 'Create a free account to save your favorite NFL teams across devices.'}
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <label className="auth-field">
            <span>Full name</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>
        )}

        <label className="auth-field">
          <span>Email address</span>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            type="password"
            required
            minLength={6}
            maxLength={128}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          />
        </label>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
          {submitting
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main id="main" className="container auth-page">
      <Suspense fallback={<div className="auth-card glass">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
