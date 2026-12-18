import Link from 'next/link';
import { VichaarMark } from '@/components/site-header';
import { TokenAction } from '@/components/token-action';

export default async function PreferencesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="v-auth-page">
      <div className="v-auth-shell">
        <div className="v-auth-head">
          <Link href="/" className="v-auth-brand" aria-label="Vichaar home">
            <VichaarMark size={38} />
            <span>Vichaar</span>
          </Link>
          <h1>Choose your delivery time</h1>
          <p>Your timezone applies to morning, afternoon, or evening delivery.</p>
        </div>
        <div className="v-auth-card">
          <p className="eyebrow">Email preferences</p>
          <TokenAction kind="preferences" token={token} />
        </div>
      </div>
    </div>
  );
}
