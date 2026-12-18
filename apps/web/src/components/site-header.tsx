'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import CardNav, { type CardNavItem } from '@/components/CardNav';

export function VichaarMark({
  size = 28,
  tone = 'purple',
}: {
  size?: number;
  tone?: 'purple' | 'black';
}) {
  if (tone === 'black') {
    return (
      <span className="v-mark-black" style={{ width: size, height: size }} aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none" width={size} height={size}>
          <path
            d="M5.5 6.5L14 22L22.5 6.5"
            stroke="#111118"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="6.5" r="2.1" fill="#111118" />
        </svg>
      </span>
    );
  }

  return (
    <span className="v-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 28 28" fill="none" width={size * 0.62} height={size * 0.62}>
        <path
          d="M6.5 7.5L14 21L21.5 7.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="7.5" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

const navItems: CardNavItem[] = [
  {
    label: 'Read',
    description: 'Explore letters and manage your reading list.',
    links: [
      { label: 'Sample feed', href: '/design-proof' },
      { label: 'Subscriptions', href: '/account/subscriptions' },
    ],
  },
  {
    label: 'Write',
    description: 'Draft letters, schedule slots, and publish.',
    links: [
      { label: 'Writing desk', href: '/studio' },
      { label: 'Create account', href: '/signup?next=/studio' },
    ],
  },
  {
    label: 'Account',
    description: 'Sign in or see how Vichaar works.',
    links: [
      { label: 'Log in', href: '/login' },
      { label: 'How it works', href: '/#how-it-works' },
    ],
  },
];

function isBareRoute(pathname: string): boolean {
  return (
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/confirm' ||
    pathname === '/subscribe-demo' ||
    pathname.startsWith('/unsubscribe') ||
    pathname.startsWith('/preferences') ||
    pathname.startsWith('/subscriptions/preferences')
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  if (isBareRoute(pathname)) return null;

  return (
    <header className="v-cardnav-shell">
      <div className="v-cardnav-inner">
        <CardNav
          logo={<VichaarMark size={26} tone="black" />}
          logoAlt="Vichaar home"
          logoHref="/"
          items={navItems}
          cta={{ label: 'Sign up', href: '/signup' }}
          theme="light"
          surface="glass"
          accentColor="#000000"
          openOn="hover"
          cardEffect="rise"
          stagger={0.2}
          bounce={0.4}
          menuLabel={false}
          speed={0.6}
          cardHeight={128}
          maxWidth={800}
          linkComponent={Link}
          className="pointer-events-auto"
          intro
        />
      </div>
    </header>
  );
}
