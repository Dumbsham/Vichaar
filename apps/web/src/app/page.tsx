import Link from 'next/link';
import { VichaarMark } from '@/components/site-header';
import {
  OpenRateGaugeCard,
  ProfileBadgeCard,
  PurpleMetricCard,
  SlotIncomeCard,
} from '@/components/landing/dashboard-widgets';
import { PublicationJumpForm } from '@/components/landing/publication-jump-form';
import { RevealOnScroll } from '@/components/landing/reveal-on-scroll';
import { TestimonialsCarousel } from '@/components/landing/testimonials-carousel';

export default function Home() {
  return (
    <div className="v-landing">
      {/* Section 3: Hero & Laptop Product Mockup */}
      <section className="v-hero">
        <div className="v-hero-inner">
          <h1>Turn writing into lasting readership</h1>

          <p className="v-hero-sub">
            Vichaar gives independent writers a calm publishing desk and lets readers choose when
            letters land in their inbox—in English, Hindi, or Tamil.
          </p>

          <PublicationJumpForm />

          <div className="v-laptop-frame" aria-label="Vichaar writer studio preview">
            <div className="v-laptop-screen">
              <div className="v-dash-topbar">
                <div className="v-brand">
                  <VichaarMark size={24} />
                  <span>Vichaar Studio</span>
                </div>
                <div className="v-dash-tabs" aria-hidden="true">
                  <span className="v-dash-tab">Letters</span>
                  <span className="v-dash-tab is-active">Dashboard</span>
                  <span className="v-dash-tab">Schedule</span>
                  <span className="v-dash-tab">Readers</span>
                </div>
              </div>

              <div className="v-dash-header">
                <h3>Good morning, Aarav!</h3>
                <div className="v-dash-actions" aria-hidden="true">
                  <span className="v-dash-primary">+ New letter</span>
                  <span className="v-dash-chip">Filter</span>
                  <span className="v-dash-chip">Last 30 days</span>
                  <span className="v-dash-chip">Export</span>
                </div>
              </div>

              <div className="v-dash-grid">
                <div className="v-ui-card v-purple-card">
                  <div className="v-purple-top">
                    <span>My Publication</span>
                    <span className="v-chip-light">Active</span>
                  </div>
                  <div className="v-purple-metric">2,480</div>
                  <div className="v-pub-card-meta">
                    <span>Chai &amp; Systems</span>
                    <span>chai-systems</span>
                  </div>
                </div>

                <div className="v-ui-card">
                  <div className="v-card-label">Delivery Schedule (IST)</div>
                  <div className="v-dash-metric">14,820 sent</div>
                  <div className="v-bars-row" aria-hidden="true">
                    <div className="v-bar-col">
                      <div className="v-bar is-purple" style={{ height: '78%' }} />
                      <span>AM</span>
                    </div>
                    <div className="v-bar-col">
                      <div className="v-bar" style={{ height: '42%' }} />
                      <span>Noon</span>
                    </div>
                    <div className="v-bar-col">
                      <div className="v-bar is-purple" style={{ height: '64%' }} />
                      <span>PM</span>
                    </div>
                    <div className="v-bar-col">
                      <div className="v-bar" style={{ height: '90%' }} />
                      <span>Sun</span>
                    </div>
                  </div>
                </div>

                <OpenRateGaugeCard value="68.4%" label="Average Open Rate" />
              </div>

              <div className="v-dash-subgrid">
                <SlotIncomeCard title="Weekly subscriber growth" metric="+342 readers" />
                <div className="v-ui-card">
                  <div className="v-card-label">Languages published</div>
                  <div className="v-lang-pills">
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
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: How Vichaar Works */}
      <section id="how-it-works" className="v-how-section">
        <RevealOnScroll className="v-how-surface">
          <div className="v-section-head">
            <h2>How Vichaar works</h2>
            <p>Vichaar removes inbox stress for writers and readers. You focus on the letter.</p>
          </div>

          <div className="v-collage">
            <PurpleMetricCard
              className="v-col-income"
              title="Monthly readership"
              metric="3,800"
              delta="+24%"
            />

            <div className="v-ui-card v-col-growth">
              <div className="v-card-label">Open lift</div>
              <div className="v-growth-num">+16%</div>
            </div>

            <OpenRateGaugeCard className="v-col-gauge" value="68.4%" label="Confirmed opens" />

            <div className="v-col-right">
              <ProfileBadgeCard />
              <SlotIncomeCard title="Evening slot reads" metric="1,600" />
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Section 5: Why Writers & Readers Choose Vichaar */}
      <section id="why-vichaar" className="v-why-section">
        <RevealOnScroll>
          <div className="v-section-head">
            <h2>Why writers &amp; readers choose us</h2>
          </div>

          <div className="v-why-grid">
            <article className="v-why-col">
              <div>
                <div className="v-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                    <path
                      d="M4 17L10 11L14 15L20 9"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M15 9H20V14"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3>Inbox-first delivery</h3>
                <p>
                  Writers publish once and Vichaar delivers cleanly at each subscriber&apos;s chosen
                  morning, afternoon, or evening slot.
                </p>
              </div>
              <div className="v-why-visual">
                <PurpleMetricCard title="Weekly letters read" metric="3,800" delta="99.4% sent" />
              </div>
            </article>

            <article className="v-why-col">
              <div>
                <div className="v-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
                    <path
                      d="M12 8V12L15 14"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3>Slots and habits</h3>
                <p>
                  Readers build a calm reading ritual without noisy feeds, popups, or unverified
                  spam lists.
                </p>
              </div>
              <div className="v-why-visual">
                <div className="v-split-list">
                  <div className="v-split-row">
                    <span>Morning slot (07:30 IST)</span>
                    <strong>1.4k readers</strong>
                  </div>
                  <div className="v-split-row">
                    <span>Evening slot (19:30 IST)</span>
                    <strong>2.1k readers</strong>
                  </div>
                </div>
              </div>
            </article>

            <article className="v-why-col">
              <div>
                <div className="v-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                    <path
                      d="M9 18H15M10 21H14M12 3A6 6 0 0 0 8.5 13.9C9.2 14.5 9.5 15.2 9.5 16H14.5C14.5 15.2 14.8 14.5 15.5 13.9A6 6 0 0 0 12 3Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3>The Vichaar effect</h3>
                <p>
                  Start free, share verified quote cards across languages, and turn loyal readers
                  into paid members when ready.
                </p>
              </div>
              <div className="v-why-visual">
                <div className="v-split-list">
                  <div className="v-split-row">
                    <span>Paid members</span>
                    <strong>192 active</strong>
                  </div>
                  <div className="v-split-row">
                    <span>Monthly support</span>
                    <strong>₹38,208</strong>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </RevealOnScroll>
      </section>

      {/* Section 6: Stories */}
      <section id="stories" className="v-stories-section">
        <RevealOnScroll>
          <div className="v-section-head">
            <h2>Stories from our community</h2>
          </div>
          <TestimonialsCarousel />
        </RevealOnScroll>
      </section>

      {/* Section 7: Final CTA Panel */}
      <section className="v-cta-section">
        <RevealOnScroll className="v-cta-panel">
          <ProfileBadgeCard className="v-float v-float-tl" />
          <OpenRateGaugeCard className="v-float v-float-tr" value="68.4%" label="Open rate" />
          <div className="v-ui-card v-float v-float-bl">
            <div className="v-card-label">Top slot</div>
            <div className="v-mini-row">
              <span>Morning IST</span>
              <strong>1.4k</strong>
            </div>
          </div>
          <SlotIncomeCard className="v-float v-float-br" title="Reader growth" metric="+1,600" />

          <div className="v-cta-center">
            <VichaarMark size={40} />
            <h2>Your words, your readers. Vichaar</h2>
            <div className="v-cta-buttons">
              <Link className="v-pill-btn v-pill-dark" href="/signup?next=/studio">
                Start writing free
              </Link>
              <Link className="v-pill-btn v-pill-ghost" href="/login">
                Log in
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Section 8: Lavender-to-White Footer with Oversized Wordmark */}
      <footer className="v-footer">
        <nav className="v-footer-links" aria-label="Footer navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#why-vichaar">Features</a>
          <Link href="/design-proof">Sample feed</Link>
          <Link href="/studio">Writing desk</Link>
          <Link href="/account/subscriptions">Subscriptions</Link>
          <Link href="/login">Log in</Link>
        </nav>

        <div className="v-footer-socials" aria-label="Social channels">
          <a className="v-social-link" href="#how-it-works" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
            </svg>
          </a>
          <a className="v-social-link" href="#why-vichaar" aria-label="LinkedIn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M8 11V16M8 8V8.5M12 16V11M12 13C12 11.5 16 11.2 16 13.5V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </a>
          <a className="v-social-link" href="#stories" aria-label="YouTube">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
              <rect x="2.5" y="5.5" width="19" height="13" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" />
            </svg>
          </a>
          <Link className="v-social-link" href="/design-proof" aria-label="Reading feed">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
              <path d="M4 6H20M4 12H16M4 18H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>
        </div>

        <div className="v-oversized-wordmark" aria-hidden="true">
          Vichaar
        </div>
      </footer>
    </div>
  );
}
