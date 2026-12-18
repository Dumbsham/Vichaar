import Link from 'next/link';
import { VichaarMark } from '@/components/site-header';
import { TokenAction } from '@/components/token-action';

export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="v-auth-page">
      <div className="v-auth-shell">
        <div className="v-auth-head">
          <Link href="/" className="v-auth-brand" aria-label="Vichaar home">
            <VichaarMark size={38} />
            <span>Vichaar</span>
          </Link>
          <h1>Leave this list</h1>
          <p>
            You will stop receiving letters from this publication. This does not cancel a paid plan;
            manage that separately in your account.
          </p>
        </div>
        <div className="v-auth-card">
          <p className="eyebrow">Email preferences</p>
          <TokenAction kind="unsubscribe" token={token} />
        </div>
      </div>
    </div>
  );
}
