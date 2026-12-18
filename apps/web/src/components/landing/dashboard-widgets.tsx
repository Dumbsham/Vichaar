export function OpenRateGaugeCard({
  className = '',
  value = '68.4%',
  label = '30-day open rate',
}: {
  className?: string;
  value?: string;
  label?: string;
}) {
  return (
    <div className={`v-ui-card v-gauge-card ${className}`.trim()}>
      <div className="v-card-label">{label}</div>
      <div className="v-gauge-box">
        <svg viewBox="0 0 180 100" className="v-gauge-svg" aria-hidden="true">
          <path
            d="M 20 88 A 70 70 0 0 1 160 88"
            fill="none"
            stroke="#ede9fe"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 20 88 A 70 70 0 0 1 68 24"
            fill="none"
            stroke="#f87171"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 74 21 A 70 70 0 0 1 118 23"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 124 27 A 70 70 0 0 1 150 56"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </svg>
        <div className="v-gauge-value">{value}</div>
      </div>
    </div>
  );
}

export function PurpleMetricCard({
  className = '',
  title = 'Active readers',
  metric = '2,480',
  delta = '+18%',
}: {
  className?: string;
  title?: string;
  metric?: string;
  delta?: string;
}) {
  return (
    <div className={`v-ui-card v-purple-card ${className}`.trim()}>
      <div className="v-purple-top">
        <span>{title}</span>
        <span className="v-chip-light">{delta}</span>
      </div>
      <div className="v-purple-metric">{metric}</div>
      <svg viewBox="0 0 160 40" className="v-sparkline" aria-hidden="true">
        <path
          d="M4 32 C28 30, 42 20, 64 23 C86 26, 102 10, 126 12 C138 13, 148 6, 156 4"
          fill="none"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function ProfileBadgeCard({ className = '' }: { className?: string }) {
  return (
    <div className={`v-ui-card v-profile-card ${className}`.trim()}>
      <div className="v-profile-avatar" aria-hidden="true">
        AS
      </div>
      <div className="v-profile-meta">
        <strong>Aarav Sharma</strong>
        <span>chai-systems · IST</span>
      </div>
      <span className="v-caret" aria-hidden="true">
        ▾
      </span>
    </div>
  );
}

export function SlotIncomeCard({
  className = '',
  title = 'Morning slot',
  metric = '1,600',
}: {
  className?: string;
  title?: string;
  metric?: string;
}) {
  return (
    <div className={`v-ui-card v-mini-chart-card ${className}`.trim()}>
      <div className="v-card-label">{title}</div>
      <div className="v-mini-row">
        <strong>{metric}</strong>
        <svg viewBox="0 0 80 28" width="72" height="26" aria-hidden="true">
          <path
            d="M3 22 L18 16 L34 19 L50 9 L64 11 L77 3"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
