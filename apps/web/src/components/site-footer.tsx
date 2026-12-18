'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { VichaarMark } from '@/components/site-header';

function isBareOrLandingRoute(pathname: string): boolean {
  return (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/confirm' ||
    pathname === '/subscribe-demo' ||
    pathname.startsWith('/unsubscribe') ||
    pathname.startsWith('/preferences') ||
    pathname.startsWith('/subscriptions/preferences')
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  if (isBareOrLandingRoute(pathname)) return null;

  return (
    <footer className="v-inner-footer">
      <div className="v-inner-footer-row">
        <Link href="/" className="v-inner-footer-brand">
          <VichaarMark size={24} />
          <span>Vichaar</span>
          <span className="v-inner-footer-hi" lang="hi">
            · विचार
          </span>
        </Link>
        <nav className="v-inner-footer-nav" aria-label="Footer navigation">
          <Link href="/design-proof">Sample feed</Link>
          <Link href="/studio">Writing desk</Link>
          <Link href="/account/subscriptions">Subscriptions</Link>
          <Link href="/login">Log in</Link>
        </nav>
        <span className="v-inner-footer-tag">Words with a place to stay.</span>
      </div>
    </footer>
  );
}
