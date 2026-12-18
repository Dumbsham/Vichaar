'use client';

import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';
import { VichaarMark } from '@/components/site-header';
import { errorMessage } from '@/lib/api/browser';
import { readerApi } from '@/lib/api/reader';

export function AuthForm({ mode, nextPath }: { mode: 'login' | 'signup'; nextPath: string }) {
  const router = useRouter();
  const passwordId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const email = String(data.get('email') ?? '');
      const password = String(data.get('password') ?? '');
      if (mode === 'signup') {
        await readerApi.signup({
          name: String(data.get('name') ?? ''),
          email,
          password,
          timezone: String(data.get('timezone') ?? 'Asia/Kolkata'),
        });
      } else {
        await readerApi.login({ email, password });
      }
      router.push(nextPath);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
      setBusy(false);
    }
  }

  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;
  const other = mode === 'login' ? '/signup' : '/login';

  return (
    <div className="v-auth-page">
      <div className="v-auth-shell">
        <div className="v-auth-head">
          <Link href="/" className="v-auth-brand" aria-label="Vichaar home">
            <VichaarMark size={38} />
            <span>Vichaar</span>
          </Link>
          <h1>{mode === 'login' ? 'Welcome back' : 'Make a place for your reading'}</h1>
          <p>
            {mode === 'login'
              ? 'Sign in to read paid letters, manage subscriptions, and open your writing desk.'
              : 'One calm account for reading and writing on Vichaar—in English, Hindi, or Tamil.'}
          </p>
        </div>

        <div className="v-auth-card">
          <nav className="v-auth-tabs" aria-label="Account mode">
            <Link
              href={`/login${nextQuery}`}
              className={`v-auth-tab${mode === 'login' ? ' is-active' : ''}`}
              aria-current={mode === 'login' ? 'page' : undefined}
            >
              Log in
            </Link>
            <Link
              href={`/signup${nextQuery}`}
              className={`v-auth-tab${mode === 'signup' ? ' is-active' : ''}`}
              aria-current={mode === 'signup' ? 'page' : undefined}
            >
              Sign up
            </Link>
          </nav>

          <form className="v-auth-form" method="post" onSubmit={(event) => void submit(event)}>
            {mode === 'signup' && (
              <label className="v-auth-field">
                <span>Your name</span>
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Aarav Sharma"
                  maxLength={100}
                  required
                />
              </label>
            )}
            <label className="v-auth-field">
              <span>Email address</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                required
              />
            </label>
            <div className="v-auth-field">
              <label htmlFor={passwordId}>Password</label>
              <div className="v-password-wrap">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
                  minLength={mode === 'signup' ? 8 : 1}
                  required
                />
                <button
                  type="button"
                  className="v-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Eye size={18} strokeWidth={1.9} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
            {mode === 'signup' && (
              <label className="v-auth-field">
                <span>Timezone</span>
                <input name="timezone" defaultValue="Asia/Kolkata" required />
              </label>
            )}

            {error && (
              <p className="v-auth-error" role="alert">
                {error}
              </p>
            )}

            <button className="v-pill-btn v-pill-dark v-auth-submit" disabled={busy} type="submit">
              {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="v-auth-switch">
            {mode === 'login' ? 'New to Vichaar?' : 'Already have an account?'}{' '}
            <Link href={`${other}${nextQuery}`}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </div>

        <div className="v-auth-meta" aria-label="Supported languages">
          <span className="v-lang-pill">English</span>
          <span className="v-lang-pill" lang="hi">
            हिन्दी
          </span>
          <span className="v-lang-pill" lang="ta">
            தமிழ்
          </span>
        </div>
      </div>
    </div>
  );
}
