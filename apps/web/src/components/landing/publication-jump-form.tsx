'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function PublicationJumpForm() {
  const router = useRouter();
  const [subdomain, setSubdomain] = useState('');

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = subdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (cleaned.length >= 3) {
      router.push(`/p/${encodeURIComponent(cleaned)}`);
      return;
    }
    router.push('/design-proof');
  }

  return (
    <div className="v-hero-controls">
      <form className="v-hero-form" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="hero-subdomain">
          Publication subdomain
        </label>
        <span className="v-hero-prefix" aria-hidden="true">
          /p/
        </span>
        <input
          id="hero-subdomain"
          name="subdomain"
          type="text"
          value={subdomain}
          onChange={(event) => setSubdomain(event.target.value)}
          placeholder="Enter publication (e.g. chai-systems)"
          autoComplete="off"
          maxLength={30}
        />
        <button type="submit" className="v-pill-btn v-pill-dark">
          {subdomain.trim().length >= 3 ? 'Open feed' : 'Explore feed'}
        </button>
      </form>

      <div className="v-hero-quicklinks" aria-label="Quick actions">
        <Link className="v-quick-btn v-quick-primary" href="/signup?next=/studio">
          Create account
        </Link>
        <Link className="v-quick-btn" href="/login">
          Log in
        </Link>
        <Link className="v-quick-btn" href="/studio">
          Writing desk
        </Link>
        <Link className="v-quick-btn" href="/account/subscriptions">
          My subscriptions
        </Link>
      </div>
    </div>
  );
}
