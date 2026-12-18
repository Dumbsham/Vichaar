import Link from 'next/link';
import { VichaarMark } from '@/components/site-header';
import { TokenAction } from '@/components/token-action';

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <div className="v-auth-page">
      <div className="v-auth-shell">
        <div className="v-auth-head">
          <Link href="/" className="v-auth-brand" aria-label="Vichaar home">
            <VichaarMark size={38} />
            <span>Vichaar</span>
          </Link>
          <h1>One click to finish</h1>
          <p>Confirm that this address belongs to you before we send any letters.</p>
        </div>
        <div className="v-auth-card">
          <p className="eyebrow">Email confirmation</p>
          {token ? (
            <TokenAction kind="confirm" token={token} />
          ) : (
            <p className="v-auth-error" role="alert">
              This confirmation link is missing its token.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
