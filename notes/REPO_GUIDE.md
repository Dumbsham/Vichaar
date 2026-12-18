# Vichaar repository guide

This guide is based on a selective read of the repository. It describes the current local implementation; deployment claims are kept separate from what the code and docs verify.

## 1. Purpose

Vichaar is a newsletter platform for independent Indian writers and their readers. A writer can create a publication, draft and publish free or paid letters, schedule delivery, inspect readers and analytics, and manage publication settings. A reader can discover a publication, subscribe through double opt-in, receive email, read public previews, and obtain paid access through Razorpay test mode. The product is India-first: IST is the default timezone, prices are integer paise, and posts carry a language tag. The stated audience and product scope are in [`README.md`](../README.md); the primary entities are defined in [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts).

## 2. Stack and exact local commands

### Stack

- TypeScript with strict compiler settings and a pnpm workspace; the root scripts and workspace are in [`package.json`](../package.json), [`pnpm-workspace.yaml`](../pnpm-workspace.yaml), and [`tsconfig.base.json`](../tsconfig.base.json).
- Express 5 API with modular route/service/repository modules in [`apps/api/package.json`](../apps/api/package.json) and [`apps/api/src/modules/`](../apps/api/src/modules/).
- Next.js web application for public reading, reader account pages, and the writer studio in [`apps/web/package.json`](../apps/web/package.json) and [`apps/web/src/app/`](../apps/web/src/app/).
- PostgreSQL with Drizzle-oriented TypeScript schema definitions and SQL migrations in [`packages/db/src/schema/`](../packages/db/src/schema/), [`packages/db/src/migrations/`](../packages/db/src/migrations/), and [`packages/db/src/migrate.ts`](../packages/db/src/migrate.ts).
- Redis for rate limiting and cache state, ElasticMQ locally / SQS-shaped queues in production, and ClickHouse for tracking analytics; the queue contracts are in [`packages/queue/src/index.ts`](../packages/queue/src/index.ts), while the local dependencies are in [`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml).
- Mailpit/SMTP, SES, or a stub email provider through the `EmailProvider` interface in [`apps/workers/src/provider.ts`](../apps/workers/src/provider.ts); Razorpay billing integration is in [`apps/api/src/modules/billing/`](../apps/api/src/modules/billing/).
- Vitest for unit/integration/chaos tests and Playwright for the critical browser flow, configured by [`vitest.config.ts`](../vitest.config.ts), [`playwright.config.ts`](../playwright.config.ts), and [`apps/web/e2e/critical-flow.e2e.ts`](../apps/web/e2e/critical-flow.e2e.ts).

### Install and run

Requirements are Node.js 22.12+, pnpm 9, and Docker Compose ([`README.md`](../README.md)). From the repository root:

```bash
pnpm install
pnpm stack:up
pnpm db:migrate
pnpm dev
```

The web server is normally at `http://localhost:3000`, the API at `http://localhost:4000`, and the tracking listener at `http://localhost:4001` ([`README.md`](../README.md), [`apps/api/src/dev.ts`](../apps/api/src/dev.ts), [`apps/api/src/tracking-server.ts`](../apps/api/src/tracking-server.ts)). Local workers need `AWS_ACCESS_KEY_ID=test` and `AWS_SECRET_ACCESS_KEY=test`; `.env.example` documents the other variables ([`.env.example`](../.env.example), [`apps/workers/src/dev.ts`](../apps/workers/src/dev.ts)).

Useful checks and data commands:

```bash
pnpm db:seed
pnpm lint
pnpm test
PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e
pnpm build
pnpm loadtest
pnpm chaos
pnpm stack:down
```

The meaning of each command and the test prerequisites are documented in [`README.md`](../README.md); the script definitions are in [`package.json`](../package.json). `pnpm test` expects local PostgreSQL, Redis, ElasticMQ, and Docker access for the ClickHouse chaos test ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`chaos/clickhouse-storm.test.ts`](../chaos/clickhouse-storm.test.ts)).

## 3. Top-level directory map

- `apps/api/` — Express API bootstrap, dependency-injection container, tracking listener, and domain modules for auth, publications, posts, subscriptions, billing, analytics, quote cards, milestones, and health ([`apps/api/src/`](../apps/api/src/)).
- `apps/web/` — Next.js routes, layouts, components, browser/server API clients, CSS, and the critical Playwright flow ([`apps/web/src/`](../apps/web/src/), [`apps/web/e2e/`](../apps/web/e2e/)).
- `apps/workers/` — outbox relay, fan-out, scheduler, sender, sweeper, webhook, reconciliation, analytics, and public-page worker code ([`apps/workers/src/index.ts`](../apps/workers/src/index.ts), [`apps/workers/src/`](../apps/workers/src/)).
- `packages/db/` — PostgreSQL client, schema, migration runner, seed helper, and partition maintenance ([`packages/db/src/`](../packages/db/src/)).
- `packages/queue/` — typed SQS-compatible queue clients, Zod message contracts, local queue lifecycle, and tracing ([`packages/queue/src/index.ts`](../packages/queue/src/index.ts)).
- `packages/shared/` — shared errors, clocks, scheduling, signed tokens, tracking helpers, and Zod request contracts ([`packages/shared/src/`](../packages/shared/src/)).
- `infra/compose/` — local PostgreSQL, replica, Redis, ElasticMQ, ClickHouse, and Mailpit dependency stack ([`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml)).
- `infra/monitoring/` — alert rules for worker and public-page lag ([`infra/monitoring/alerts.yml`](../infra/monitoring/alerts.yml)).
- `docs/` — system design, implementation plans, flows, threat/failure analysis, benchmarks, and ADRs ([`docs/design.md`](../docs/design.md), [`docs/flows.md`](../docs/flows.md), [`docs/adr/`](../docs/adr/)).
- `chaos/` — failure-injection tests for Redis, ClickHouse, webhook replay, and sender crashes ([`chaos/`](../chaos/)).
- `loadtests/` — delivery and scheduling benchmark scripts ([`loadtests/`](../loadtests/)).
- `tests/` — workspace-level boundary-rule verification ([`tests/boundary-rule.test.ts`](../tests/boundary-rule.test.ts)).
- `fixtures/` — intentionally invalid imports used by the boundary test ([`fixtures/boundary-violation-fixture/`](../fixtures/boundary-violation-fixture/)).
- `scripts/` — operational/local measurement scripts, including web-vitals measurement ([`scripts/`](../scripts/)).
- `output/` — generated browser-review artifacts and screenshots ([`output/playwright/`](../output/playwright/)).
- `data/` — local quote-card and public HTML artifact directories; these are runtime data locations, not source ([`.gitignore`](../.gitignore), [`apps/workers/src/public-pages.ts`](../apps/workers/src/public-pages.ts)).
- `.github/` — GitHub Actions CI for lint, typecheck, build, tests, audit, and secret scanning ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)).

There are no repository Dockerfiles in the sampled tree; the Compose file runs dependencies while the API, web, and worker processes run as Node processes in the documented local workflow ([`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml), [`README.md`](../README.md)). A production container arrangement is explicitly future work, not an implemented deployment ([`README.md`](../README.md)).

## 4. Architecture and data flow

The system is a modular monolith plus separately run workers. PostgreSQL is the durable source of truth. Redis is cache/rate-limit state, queues use an SQS API, and ClickHouse receives tracking events in batches. Domain changes are written to an outbox in the same transaction and later relayed to queues ([`docs/design.md`](../docs/design.md), [`docs/adr/004_TransactionalOutbox.md`](../docs/adr/004_TransactionalOutbox.md), [`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts)).

```mermaid
flowchart LR
  Reader[Reader] --> Edge[Next.js web / reverse proxy]
  Writer[Writer] --> Edge
  Edge --> API[Express API]
  API --> PG[(PostgreSQL)]
  API --> Redis[(Redis cache + rate limits)]
  PG --> Outbox[Transactional outbox]
  Outbox --> Relay[Outbox relay]
  Relay --> EventsQ[[EventsQ]]
  Relay --> PagesQ[[PagesQ]]
  EventsQ --> Fanout[Fan-out]
  Fanout --> Schedule[Scheduler]
  Schedule --> SendQ[[SendQ]]
  SendQ --> Sender[Sender]
  Sender --> Email[SMTP / SES / stub]
  API --> HooksQ[[HooksQ]]
  HooksQ --> Billing[Webhook + reconciliation workers]
  API --> Track[Tracking listener]
  Track --> TrackQ[[TrackQ]]
  TrackQ --> Analytics[Analytics worker]
  Analytics --> CH[(ClickHouse)]
  PagesQ --> Pages[Public HTML worker]
  Pages --> CDN[Local artifact path / configured CDN purge]
  API --> Rzp[Razorpay test API]
```

The component inventory and intended production edge are also captured in [`HighLevelArchitecture.mmd`](../HighLevelArchitecture.mmd). The current local page worker writes files but the repository explicitly leaves live CDN routing and purge verification as a deployment gate ([`docs/adr/015_PublicHtmlArtifacts.md`](../docs/adr/015_PublicHtmlArtifacts.md), [`docs/frontend-phase-plan.md`](../docs/frontend-phase-plan.md)).

## 5. Entry points

- Root commands are defined in [`package.json`](../package.json); the workspace packages are listed in [`pnpm-workspace.yaml`](../pnpm-workspace.yaml).
- API process: [`apps/api/src/dev.ts`](../apps/api/src/dev.ts) spawns `src/index.ts` and `src/tracking-server.ts`; [`apps/api/src/index.ts`](../apps/api/src/index.ts) parses environment configuration, builds the container, and listens; [`apps/api/src/server.ts`](../apps/api/src/server.ts) creates the Express app and mounts middleware/routes.
- Tracking process: [`apps/api/src/tracking-server.ts`](../apps/api/src/tracking-server.ts) creates the separate open-pixel/click listener and its queue client.
- Worker process: [`apps/workers/src/dev.ts`](../apps/workers/src/dev.ts) creates local queues and spawns worker roles; [`apps/workers/src/index.ts`](../apps/workers/src/index.ts) parses configuration, builds the worker container, selects a role, and runs its loop.
- Web process: Next.js resolves pages under [`apps/web/src/app/`](../apps/web/src/app/); the root page is [`apps/web/src/app/page.tsx`](../apps/web/src/app/page.tsx), the public publication route is [`apps/web/src/app/p/[subdomain]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/page.tsx), and the public post route is [`apps/web/src/app/p/[subdomain]/[slug]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/%5Bslug%5D/page.tsx).
- Database migration entry point: [`packages/db/src/migrate.ts`](../packages/db/src/migrate.ts), invoked by the `db:migrate` root script ([`package.json`](../package.json)).
- CI entry point: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), which runs lint/typecheck/build, dependency startup, migrations, tests, audit, and Gitleaks.

## 6. Core domain concepts and data models

The canonical relational model is in [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts); SQL migration history is in [`packages/db/src/migrations/`](../packages/db/src/migrations/).

- `users` and `sessions` represent writer accounts and hashed cookie-backed sessions.
- `publications` is the tenant boundary: it owns posts, subscriptions, billing, analytics, and reader data.
- `posts` and `post_contents` represent slugged letters, language, access (`free`/`paid`), lifecycle status, scheduling, sanitized preview/full HTML, and optimistic versioning.
- `outbox_events` records domain events durably before queue relay; `tracked_links` stores publish-time link destinations.
- `subscriptions` and `suppressions` implement double opt-in, delivery slot/timezone preferences, and unsubscribe protection.
- `post_deliveries` is the durable per-post/per-subscriber send ledger, partitioned by stable publish month and keyed to suppress duplicate fan-out rows.
- `billing_plans`, `paid_subscriptions`, and `webhook_events` model Razorpay test-mode plans, account-bound entitlements, and idempotent webhook intake.
- `quote_cards`, `milestones`, and `writing_streaks` hold generated-card metadata and exactly-once milestone/streak state.
- Tracking events are not modeled as per-event PostgreSQL rows in the domain schema; signed tracking messages go to TrackQ and are batched into ClickHouse ([`apps/api/src/modules/tracking/`](../apps/api/src/modules/tracking/), [`apps/workers/src/analytics.ts`](../apps/workers/src/analytics.ts), [`docs/adr/013_TrackingProcessAndClickHouseRollups.md`](../docs/adr/013_TrackingProcessAndClickHouseRollups.md)).

Shared input and output contracts are Zod schemas in [`packages/shared/src/schemas/`](../packages/shared/src/schemas/) and queue contracts in [`packages/queue/src/index.ts`](../packages/queue/src/index.ts).

## 7. Three end-to-end flows

### Flow A: writer signup and session

1. `POST /auth/signup` is mounted by `createServer()` in [`apps/api/src/server.ts`](../apps/api/src/server.ts).
2. `createAuthRouter()` validates the request and calls the injected auth service ([`apps/api/src/modules/auth/routes.ts`](../apps/api/src/modules/auth/routes.ts)).
3. `createAuthService()` hashes the password, creates the user/session, and returns the session result ([`apps/api/src/modules/auth/service.ts`](../apps/api/src/modules/auth/service.ts)).
4. `createAuthRepository()` persists users and hashed session tokens in PostgreSQL ([`apps/api/src/modules/auth/repository.ts`](../apps/api/src/modules/auth/repository.ts), [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts)).
5. The route sets the session cookie; browser callers use the same-origin client in [`apps/web/src/lib/api/browser.ts`](../apps/web/src/lib/api/browser.ts), and the form is rendered by [`apps/web/src/components/auth-form.tsx`](../apps/web/src/components/auth-form.tsx).

Question to answer while reading: where are cookie attributes and session expiry enforced, and which requests require the authenticated session?

### Flow B: publish a post and read it publicly

1. The writer uses the Next.js studio pages under [`apps/web/src/app/studio/[publicationId]/posts/`](../apps/web/src/app/studio/%5BpublicationId%5D/posts/) and [`apps/web/src/components/studio-post-editor.tsx`](../apps/web/src/components/studio-post-editor.tsx).
2. The API mounts the owner-scoped post router in `createServer()` ([`apps/api/src/server.ts`](../apps/api/src/server.ts)); route handlers call `createPostService()` ([`apps/api/src/modules/posts/routes.ts`](../apps/api/src/modules/posts/routes.ts), [`apps/api/src/modules/posts/service.ts`](../apps/api/src/modules/posts/service.ts)).
3. The post repository writes the tenant-scoped post/content, sanitizes publish content through the service path, and records publish/unpublish outbox state ([`apps/api/src/modules/posts/repository.ts`](../apps/api/src/modules/posts/repository.ts), [`apps/api/src/modules/posts/service.ts`](../apps/api/src/modules/posts/service.ts), [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts)).
4. The relay publishes the outbox event to EventsQ and PagesQ; the page worker re-reads publication/post status, fetches anonymous Next.js HTML, atomically writes an artifact, and purges configured public URLs ([`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts), [`apps/workers/src/public-pages.ts`](../apps/workers/src/public-pages.ts), [`docs/adr/015_PublicHtmlArtifacts.md`](../docs/adr/015_PublicHtmlArtifacts.md)).
5. A reader requests `/p/:subdomain` or `/p/:subdomain/:slug`; Next.js server pages call the public API client, which calls `/public/:subdomain` and `/public/:subdomain/posts/:slug` ([`apps/web/src/app/p/[subdomain]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/page.tsx), [`apps/web/src/app/p/[subdomain]/[slug]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/%5Bslug%5D/page.tsx), [`apps/web/src/lib/api/public.ts`](../apps/web/src/lib/api/public.ts)).
6. Paid public reads receive only preview HTML; full content is fetched through the authenticated path and checked by the billing entitlement service ([`apps/api/src/modules/posts/routes.ts`](../apps/api/src/modules/posts/routes.ts), [`apps/api/src/modules/billing/service.ts`](../apps/api/src/modules/billing/service.ts), [`apps/web/src/app/p/[subdomain]/[slug]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/%5Bslug%5D/page.tsx)).

Question to answer while reading: which cache keys and status/version checks prevent a stale or cross-tenant post from being returned?

### Flow C: subscription confirmation to newsletter delivery

1. The public Next.js subscription form posts through the browser API client; the API mounts the public subscription route in `createServer()` ([`apps/web/src/components/subscribe-form.tsx`](../apps/web/src/components/subscribe-form.tsx), [`apps/web/src/lib/api/browser.ts`](../apps/web/src/lib/api/browser.ts), [`apps/api/src/server.ts`](../apps/api/src/server.ts)).
2. `createSubscriptionRouter()` validates the subdomain/body and calls `createSubscriptionService().subscribe()` ([`apps/api/src/modules/subscriptions/routes.ts`](../apps/api/src/modules/subscriptions/routes.ts), [`apps/api/src/modules/subscriptions/service.ts`](../apps/api/src/modules/subscriptions/service.ts)).
3. The subscription repository stores a pending, tenant-scoped subscription and confirmation hash; the transaction emits `SubscriptionConfirmationRequested` without placing a usable raw token in the queue ([`apps/api/src/modules/subscriptions/repository.ts`](../apps/api/src/modules/subscriptions/repository.ts), [`docs/adr/011_ConfirmationOutboxAndAtMostOnceDispatch.md`](../docs/adr/011_ConfirmationOutboxAndAtMostOnceDispatch.md)).
4. Relay and fan-out workers consume the event; the sender uses the injected email provider, whose local SMTP mode targets Mailpit ([`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts), [`apps/workers/src/provider.ts`](../apps/workers/src/provider.ts), [`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml)).
5. The confirmation link reaches the confirmation route, which conditionally changes `pending` to `active` and emits `SubscriptionConfirmed` ([`apps/api/src/modules/subscriptions/routes.ts`](../apps/api/src/modules/subscriptions/routes.ts), [`apps/api/src/modules/subscriptions/service.ts`](../apps/api/src/modules/subscriptions/service.ts)).
6. A published post later creates `post_deliveries`; the scheduler queues due rows, the sender atomically claims them, checks status/suppression/rate limits, and sends the appropriate free or paid body ([`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts), [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts), [`docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md`](../docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md)).

Question to answer while reading: what happens after an email provider timeout, and why is the delivery outcome not automatically retried?

## 8. External dependencies and required environment

- PostgreSQL primary and local replica: `DATABASE_URL`, `DATABASE_REPLICA_URL` ([`.env.example`](../.env.example), [`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml)).
- Redis: `REDIS_URL`; used for rate limits, preview cache, and entitlement cache ([`apps/api/src/shared/cache.ts`](../apps/api/src/shared/cache.ts), [`apps/api/src/shared/rate-limiter.ts`](../apps/api/src/shared/rate-limiter.ts)).
- ElasticMQ/SQS: `SQS_ENDPOINT`, `SQS_QUEUE_BASE_URL`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` ([`.env.example`](../.env.example), [`packages/queue/src/index.ts`](../packages/queue/src/index.ts)).
- Mailpit/SMTP, SES, or stub: `EMAIL_PROVIDER`, `EMAIL_FROM`, `MAILPIT_SMTP_HOST`, `MAILPIT_SMTP_PORT`, and SES verified-address configuration ([`.env.example`](../.env.example), [`apps/workers/src/provider.ts`](../apps/workers/src/provider.ts)).
- ClickHouse: `CLICKHOUSE_URL`, `CLICKHOUSE_DB`, `CLICKHOUSE_USER`, `CLICKHOUSE_PASSWORD` ([`.env.example`](../.env.example), [`apps/workers/src/analytics.ts`](../apps/workers/src/analytics.ts)).
- Razorpay test mode: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` ([`.env.example`](../.env.example), [`apps/api/src/modules/billing/provider.ts`](../apps/api/src/modules/billing/provider.ts), [`docs/adr/012_billingWebhookInbox.md`](../docs/adr/012_billingWebhookInbox.md)).
- Public web/tracking and security: `PUBLIC_BASE_URL`, `WEB_ORIGIN`, `API_ORIGIN`, `CORS_ORIGIN`, `TOKEN_HMAC_SECRET`, and `TRACKING_HMAC_SECRET` ([`.env.example`](../.env.example), [`apps/api/src/index.ts`](../apps/api/src/index.ts), [`apps/api/src/tracking-server.ts`](../apps/api/src/tracking-server.ts)).
- Public artifacts and cards: `PUBLIC_HTML_DIR`, `QUOTE_CARD_DIR`, optionally `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_API_TOKEN` ([`.env.example`](../.env.example), [`apps/workers/src/public-pages.ts`](../apps/workers/src/public-pages.ts), [`apps/api/src/container.ts`](../apps/api/src/container.ts)).
- Docker services are local-only in the Compose configuration. The repository does not establish a deployed production topology; the README calls the deployment containers and Terraform blueprint future work ([`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml), [`README.md`](../README.md)).

## 9. Conventions and patterns

- Layering is route → service → repository → database; services and repositories are constructed with factories and do not import Express types. The lint rules and the fixture test enforce this ([`AGENTS.md`](../AGENTS.md), [`eslint.config.js`](../eslint.config.js), [`tests/boundary-rule.test.ts`](../tests/boundary-rule.test.ts)).
- Modules expose an `index.ts` public surface; other modules should import that surface rather than internal files ([`apps/api/src/modules/posts/index.ts`](../apps/api/src/modules/posts/index.ts), [`eslint.config.js`](../eslint.config.js)).
- External inputs and queue messages are validated with Zod at boundaries ([`packages/shared/src/schemas/`](../packages/shared/src/schemas/), [`packages/queue/src/index.ts`](../packages/queue/src/index.ts)).
- Errors are typed `AppError` subclasses and reach one central Express error handler; responses avoid stack traces ([`packages/shared/src/errors.ts`](../packages/shared/src/errors.ts), [`apps/api/src/server.ts`](../apps/api/src/server.ts)).
- Structured logging uses pino with correlation IDs; tracing wraps HTTP, queue, database, email, and external calls ([`apps/api/src/shared/logger.ts`](../apps/api/src/shared/logger.ts), [`apps/api/src/server.ts`](../apps/api/src/server.ts), [`apps/workers/src/tracing.ts`](../apps/workers/src/tracing.ts)).
- Money is integer paise, timestamps are UTC, and timezone conversion is an edge concern ([`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts), [`packages/shared/src/scheduling.ts`](../packages/shared/src/scheduling.ts), [`docs/design.md`](../docs/design.md)).
- Tenant data access carries `publicationId`; repositories and tests cover cross-tenant denial ([`apps/api/src/modules/publications/repository.ts`](../apps/api/src/modules/publications/repository.ts), [`apps/api/tests/domain-live.test.ts`](../apps/api/tests/domain-live.test.ts)).
- Queue consumers are idempotent and delivery is deliberately at-most-once: claim before provider send, and mark ambiguous outcomes unknown rather than automatically resending ([`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts), [`docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md`](../docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md)).
- Public reads are cache-aware, paid bodies are private, and analytics responds before enqueueing tracking work ([`apps/api/src/shared/cache.ts`](../apps/api/src/shared/cache.ts), [`apps/api/src/modules/posts/routes.ts`](../apps/api/src/modules/posts/routes.ts), [`docs/adr/007_cachingStrategy.md`](../docs/adr/007_cachingStrategy.md), [`docs/adr/013_TrackingProcessAndClickHouseRollups.md`](../docs/adr/013_TrackingProcessAndClickHouseRollups.md)).

## 10. Risky or confusing areas

- **Deployment boundary:** local public HTML artifacts are implemented, but the reverse proxy/CDN routing, cookie bypass, purge verification, and field INP checks remain open. Treat any claim that the CDN is live as **UNVERIFIED** ([`docs/adr/015_PublicHtmlArtifacts.md`](../docs/adr/015_PublicHtmlArtifacts.md), [`docs/frontend-phase-plan.md`](../docs/frontend-phase-plan.md)).
- **Billing launch readiness:** the repository records an account-email verification gap and a possible orphaned remote Razorpay subscription after a crash. Live-payment readiness is therefore **UNVERIFIED** and explicitly not claimed ([`docs/adr/012_billingWebhookInbox.md`](../docs/adr/012_billingWebhookInbox.md), [`README.md`](../README.md)).
- **Production capacity:** the 2-vCPU/12-GB target and production email throughput are design targets, not a verified deployment measurement ([`docs/design.md`](../docs/design.md), [`docs/benchmarks.md`](../docs/benchmarks.md), [`README.md`](../README.md)).
- **Static artifacts versus personalized reads:** the page worker intentionally renders without cookies; session-bearing requests must bypass shared static/CDN content. Whether every future proxy configuration preserves that invariant is **UNVERIFIED** until deployment tests exist ([`apps/workers/src/public-pages.ts`](../apps/workers/src/public-pages.ts), [`docs/adr/015_PublicHtmlArtifacts.md`](../docs/adr/015_PublicHtmlArtifacts.md)).
- **Local process orchestration:** `pnpm dev` uses Turbo and process spawners rather than a single application server; exact process supervision outside the local workflow is **UNVERIFIED** ([`package.json`](../package.json), [`apps/api/src/dev.ts`](../apps/api/src/dev.ts), [`apps/workers/src/dev.ts`](../apps/workers/src/dev.ts)).
- **Test prerequisites:** some tests require Docker and live local services, while CI provisions those services. A plain `pnpm test` on a machine without them is expected to fail or skip depending on the test ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [`chaos/`](../chaos/), [`apps/workers/tests/analytics-live.test.ts`](../apps/workers/tests/analytics-live.test.ts)).
- **Documentation status labels:** several ADRs are historical/proposed while later implementation and README status are the better source for what is currently running. When they differ, confirm the implementation and the latest roadmap entry; the repository does not provide a generated architecture inventory ([`docs/adr/`](../docs/adr/), [`README.md`](../README.md)).

## Recommended reading order

1. [`README.md`](../README.md) — establish the product scope, local commands, current roadmap, and explicit non-claims; ask: what is implemented locally versus deferred?
2. [`AGENTS.md`](../AGENTS.md) — learn the repository’s hard architecture, security, testing, and operational rules; ask: which invariants must every change preserve?
3. [`docs/design.md`](../docs/design.md) — understand capacity assumptions, cache boundaries, data model, and resource budget; ask: why are PostgreSQL, Redis, queues, and ClickHouse separated?
4. [`HighLevelArchitecture.mmd`](../HighLevelArchitecture.mmd) — get the component topology; ask: which traffic paths are synchronous and which are asynchronous?
5. [`infra/compose/docker-compose.yml`](../infra/compose/docker-compose.yml) — see the local dependency topology and ports; ask: which services must exist before the app starts?
6. [`apps/api/src/index.ts`](../apps/api/src/index.ts) — see API configuration and bootstrap; ask: which environment values are required and what does the container construct?
7. [`apps/api/src/server.ts`](../apps/api/src/server.ts) — trace middleware ordering and route mounting; ask: where do authentication, tenant checks, rate limits, and errors happen?
8. [`apps/api/src/container.ts`](../apps/api/src/container.ts) — understand dependency injection and provider selection; ask: which services are optional in local mode?
9. [`packages/db/src/schema/domain.ts`](../packages/db/src/schema/domain.ts) — learn durable domain state and indexes; ask: what is the tenant key and what enforces idempotency?
10. [`packages/queue/src/index.ts`](../packages/queue/src/index.ts) — learn message schemas, queue names, retries/timeouts, and local lifecycle; ask: what crosses a process boundary?
11. [`apps/api/src/modules/posts/service.ts`](../apps/api/src/modules/posts/service.ts) — follow the central publish/read business rules; ask: when are HTML, versions, access, and outbox events changed?
12. [`apps/workers/src/pipeline.ts`](../apps/workers/src/pipeline.ts) — follow delivery from outbox through scheduler and sender; ask: how is duplicate sending prevented?
13. [`apps/web/src/app/p/[subdomain]/[slug]/page.tsx`](../apps/web/src/app/p/%5Bsubdomain%5D/%5Bslug%5D/page.tsx) — see the reader-facing free/paid/quote-card branches; ask: what can an anonymous reader actually receive?
14. [`docs/flows.md`](../docs/flows.md) — compare the intended end-to-end flows with implementation; ask: where are failure and retry boundaries documented?
15. [`docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md`](../docs/adr/009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md) and [`docs/adr/012_billingWebhookInbox.md`](../docs/adr/012_billingWebhookInbox.md) — understand the two highest-risk correctness decisions; ask: what happens when an external call has an unknown outcome or arrives out of order?


Ran repository structure listing
Analyzed README.md:L1-169
Analyzed design.md:L1-618
Analyzed flows.md:L1-225
Analyzed threat-model.md:L1-59
Analyzed failure-analysis.md:L1-74
Ran list source, test, and doc files
Analyzed package.json:L1-49
Analyzed 007_cachingStrategy.md:L1-23
Analyzed 008_entitlements.md:L1-22
Analyzed 009_Database-drivenSlotSchedulingAndAt-most-onceSsending.md:L1-28
Analyzed 010_StableDeliveryMonthAndFairScheduler.md:L1-30
Analyzed 011_ConfirmationOutboxAndAtMostOnceDispatch.md:L1-29
Analyzed 012_billingWebhookInbox.md:L1-30
Analyzed 013_TrackingProcessAndClickHouseRollups.md:L1-27
Analyzed 014_QuoteCardsAndMilestones.md:L1-33
Analyzed 015_PublicHtmlArtifacts.md:L1-32
Analyzed server.ts:L1-335
Analyzed container.ts:L1-182
Analyzed tracking-server.ts:L1-60
Analyzed cache.ts:L1-98
Analyzed rate-limiter.ts:L1-80
Analyzed index.ts:L1-2
Analyzed logger.ts:L1-43
Analyzed request-metrics.ts:L1-32
Analyzed tracing.ts:L1-30
Analyzed client.ts:L1-50
Analyzed baseline.ts:L1-11
Analyzed domain.ts:L1-295
Analyzed partition-manager.ts:L1-160
Analyzed scheduling.ts:L1-30
Analyzed subscription-tokens.ts:L1-18
Analyzed tracking.ts:L1-42
Analyzed tokens.ts:L1-81
Analyzed auth.ts:L1-39
Analyzed posts.ts:L1-72
Analyzed publications.ts:L1-61
Analyzed pagination.ts:L1-21
Analyzed 0002_delivery.sql:L1-49
Analyzed 0008_billing.sql:L1-39
Analyzed 0010_phase6.sql:L1-17
Analyzed 0000_baseline.sql:L1-11
Analyzed 0001_domain_foundation.sql:L1-80
Analyzed 0009_billing_renewals.sql:L1-6
Ran list API module files
Analyzed routes.ts:L1-35
Analyzed service.ts:L1-77
Analyzed repository.ts:L1-56
Analyzed routes.ts:L1-47
Analyzed service.ts:L1-96
Analyzed repository.ts:L1-86
Analyzed routes.ts:L1-126
Analyzed service.ts:L1-321
Analyzed repository.ts:L1-269
Analyzed routes.ts:L1-66
Analyzed service.ts:L1-191
Analyzed repository.ts:L1-228
Analyzed provider.ts:L1-90
Analyzed schemas.ts:L1-27
Analyzed routes.ts:L1-75
Analyzed service.ts:L1-102
Analyzed repository.ts:L1-279
Analyzed schemas.ts:L1-26
Analyzed routes.ts:L1-36
Analyzed service.ts:L1-89
Analyzed repository.ts:L1-60
Analyzed render.ts:L1-138
Analyzed storage.ts:L1-45
Analyzed routes.ts:L1-17
Analyzed service.ts:L1-14
Analyzed repository.ts:L1-38
Analyzed routes.ts:L1-19
Analyzed service.ts:L1-14
Analyzed repository.ts:L1-40
Analyzed routes.ts:L1-35
Analyzed service.ts:L1-77
Analyzed repository.ts:L1-18
Analyzed routes.ts:L1-23
Analyzed service.ts:L1-32
Analyzed repository.ts:L1-18
Analyzed index.ts:L1-243
Analyzed container.ts:L1-169
Analyzed pipeline.ts:L1-310
Analyzed delivery-repository.ts:L1-382
Analyzed provider.ts:L1-110
Analyzed billing.ts:L1-70
Analyzed analytics.ts:L1-89
Analyzed public-pages.ts:L1-192
Analyzed index.ts:L1-192
Analyzed dev.ts:L1-52
Analyzed metrics.ts:L1-69
Analyzed 0003_scheduler.sql:L1-8
Analyzed 0004_delivery_preferences.sql:L1-3
Analyzed 0007_unpublished_posts.sql:L1-2
Ran search for SES webhooks and one-click unsubscribe
Analyzed benchmarks.md:L1-39
Analyzed docker-compose.yml:L1-125
Analyzed elasticmq.conf:L1-98
Analyzed alerts.yml:L1-43
Analyzed next.config.ts:L1-19
Killing task Search for SES webhooks and one-click unsubscribe
Ran search src directories for SES and one-click unsubscribe
Ran list Next.js web source files
Analyzed page.tsx:L1-119
Analyzed page.tsx:L1-70
Analyzed public.ts:L1-50
Analyzed private.ts:L1-33
Analyzed browser.ts:L1-49
Analyzed route.ts:L1-32
Analyzed checkout-button.tsx:L1-99
Analyzed studio-post-editor.tsx:L1-407
Analyzed quote-card-control.tsx:L1-120
Analyzed page.tsx:L1-10
Ran search for CSP configuration
Ran run ESLint and TypeScript typecheck · Exited with code 1
Ran run ESLint across repository
Analyzed boundary-rule.test.ts:L1-59
Analyzed public-pages.test.ts:L1-93
Analyzed scheduling.test.ts:L1-36
Analyzed kill-sender.test.ts:L1-151
Analyzed webhook-replay.test.ts:L1-348
Analyzed critical-flow.e2e.ts:L1-165
Ran run TypeScript typecheck across all packages
Analyzed eslint.config.js:L1-92
Analyzed phase6-live.test.ts:L1-160
Analyzed public-reading-live.test.ts:L1-120

## 1. Architecture aur Major Flows ka Map

Vichaar ek TypeScript monorepo (`pnpm` + `turbo`) hai jisme **modular monolith API + standalone tracking listener + 9 worker roles + Next.js App Router frontend** hain:

* **Data Stores ([docker-compose.yml](file:///Users/saksham/PROJECTS/Vichaar/infra/compose/docker-compose.yml)):**
  * **PostgreSQL 16** (primary `:5432`, streaming read replica `:5433`): source of truth. `post_deliveries` monthly range-partitioned hai (`delivery_month` ke basis par) aur `post_deliveries_default` fallback partition hai ([partition-manager.ts](file:///Users/saksham/PROJECTS/Vichaar/packages/db/src/partition-manager.ts#L35-L114)).
  * **Redis 7 (`:6379`)**: sirf rate limiting ([rate-limiter.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/shared/rate-limiter.ts#L27-L80)), public post preview cache ([cache.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/shared/cache.ts#L29-L98)), aur 60s entitlement cache ([billing/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/billing/service.ts#L125-L156)) ke liye.
  * **ElasticMQ (`:9324`)**: 5 SQS-compatible queues (`vichaar-events`, `vichaar-sends`, `vichaar-hooks`, `vichaar-tracks`, `vichaar-pages`) + unke DLQs ([elasticmq.conf](file:///Users/saksham/PROJECTS/Vichaar/infra/compose/elasticmq.conf#L23-L98)).
  * **ClickHouse 24.3 (`:8123`)**: `email_events` (`ReplacingMergeTree`) aur `email_event_rollups` (`AggregatingMergeTree` + materialized view) ([analytics.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/analytics.ts#L41-L52)).
* **API Tier ([server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/server.ts), [tracking-server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/tracking-server.ts)):**
  * Express 5 layered pattern (`route → service → repository`) with custom ESLint module-boundary enforcement ([eslint.config.js](file:///Users/saksham/PROJECTS/Vichaar/eslint.config.js#L9-L68)).
  * Tracking listener alag process (`:4001`) par chalta hai taaki pixel/click spikes main API ya Postgres ko block na karein.
* **Major Flows:**
  1. **Publish → Delivery:** `POST .../publish` ek hi DB transaction mein sanitized HTML, `tracked_links`, IST `writing_streaks`, aur `outbox_events` (`PostPublished`) likh ke `202` deta hai → `relay` worker `EventsQ` aur `PagesQ` mein bhejta hai → `fanout` worker 1,000 subscribers ke pages mein `computeSendAt()` se `post_deliveries` (`pending`) insert karta hai → `scheduler` (15s tick) `releaseScheduled()` chalata hai aur durable `scheduler_state` cursor se max 20 publications × 100 due rows (IST daily budget + `depth > 10000` backpressure check ke saath) `queued` karke `SendQ` mein daalta hai → `sender` worker atomically `queued → sending` claim karta hai, tracking pixel + click redirect rewrite karta hai, aur **at-most-once** send karta hai → `sweeper` stale `sending` (>10 min) ko `failed: unknown_outcome` aur stale `queued` (>30 min) ko `pending` banata hai.
  2. **Public Reading & HTML Artifacts:** `GET /public/:subdomain/posts/:slug` stampede-protected `PreviewCache` + replica se serve hota hai; paid body sirf `GET .../full` (`private, no-store`) se aati hai. `pages` worker `PagesQ` se anonymous Next.js HTML fetch karke `PUBLIC_HTML_DIR` mein likhta hai aur Cloudflare single-file purge karta hai.
  3. **Subscriptions, Billing, Quote Cards:** Double opt-in outbox token-hash store karta hai aur worker reconstructible signed link bhejta hai; `SubscriptionConfirmed` `milestones` (10/100/1000) ek hi baar trigger karta hai. Razorpay webhooks raw-body HMAC verify karke `webhook_events` inbox + `HooksQ` mein jaate hain; `last_event_at` stale events ko ignore karta hai + hourly `reconcile()` gaps repair karta hai.

---

## 2. Confirmed Issues (Prioritized)

### P0 — High Severity

1. **Scheduled posts ka static HTML artifact kabhi generate/purge nahi hota**
   * **Files:** [posts/repository.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/posts/repository.ts#L212-L258), [public-pages.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/public-pages.ts#L172-L185), [delivery-repository.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/delivery-repository.ts#L202-L219)
   * **Issue:** Jab post future `scheduledFor` ke saath publish hota hai, `posts/repository.ts` `status='scheduled'` set karta hai par turant `PostPublished` outbox event insert kar deta hai. `relay` isse `PagesQ` par bhejta hai, jahan `public-pages.ts` dekhta hai `latest.status !== 'published'` aur post artifact remove kar deta hai (`store.remove`). Jab baad mein `scheduledFor <= now()` hota hai, `delivery-repository.ts:releaseScheduled()` `posts.status` ko `'published'` karta hai par **koi `PostPublished` event `outbox_events` ya `PagesQ` mein nahi daalta**.
   * **Impact:** Koi bhi scheduled post live hone par `p/<subdomain>/<slug>/index.html` generate nahi hoga aur `p/<subdomain>/index.html` + Cloudflare edge purge stale rahenge.
   * **Confirming Evidence:** Future `scheduledFor` ke saath ek post publish karein, time beetne ke baad `pipeline.scheduleOnce()` chalayein, aur check karein ki `outbox_events`/`vichaar-pages` mein koi naya event nahi bana aur `PUBLIC_HTML_DIR/p/<subdomain>/<slug>/index.html` missing hai.

2. **Hindi/Tamil (Unicode) slugs `pages` worker ko fail karke DLQ mein bhej dete hain**
   * **Files:** [public-pages.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/public-pages.ts#L9-L13), [public-pages.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/public-pages.ts#L158-L185), [posts.ts](file:///Users/saksham/PROJECTS/Vichaar/packages/shared/src/schemas/posts.ts#L3-L11), [posts/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/posts/service.ts#L62-L74)
   * **Issue:** `postSlugSchema` aur `slugFromTitle` Unicode letters/marks support karte hain (e.g. [phase6-live.test.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/tests/phase6-live.test.ts#L85) mein `'नया लेख'` se slug `'नया-लेख'` banta hai), lekin `public-pages.ts` mein `routeSchema` slug ko `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` par restrict karta hai. Saath hi lines `159, 165, 176, 184` mein `route.slug` bina `encodeURIComponent` ke URL paths mein use hua hai.
   * **Impact:** Har non-ASCII (Hindi/Tamil) post ke publish/unpublish par `pages` worker `ZodError` throw karega, static HTML nahi banega, aur `vichaar-pages` messages 5 retries ke baad DLQ mein gir jayenge.
   * **Confirming Evidence:** `'नया लेख'` title wala post publish karke `publicPages.consumeOnce()` run karein—`routeSchema.parse` fail hoga.

3. **SES provider errors aur sandbox verification failures galat tarah se `unknown_outcome` mark hote hain**
   * **Files:** [provider.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/provider.ts#L53-L86), [pipeline.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/pipeline.ts#L261-L277), [alerts.yml](file:///Users/saksham/PROJECTS/Vichaar/infra/monitoring/alerts.yml#L18-L23)
   * **Issue:** `pipeline.ts` sirf `EmailRejectedError` ko temporary retry (`pending`) ya permanent suppression (`permanent_rejection`) mein map karta hai; baaki har exception line 276 par `status='failed', last_error='unknown_outcome'` ban jaati hai. `provider.ts` mein `smtpRejection` helper sirf SMTP ke liye hai, jabki `ses` mode mein: (a) line 58-59 unverified sandbox recipient par network call kiye bina plain `Error` throw karta hai, aur (b) AWS `SESv2Client` ke throttles (`TooManyRequestsException`) ya permanent rejections (`MessageRejected`) ko `EmailRejectedError` mein convert nahi kiya gaya.
   * **Impact:** SES mode mein throttling par retry nahi hoga, hard rejections par suppression list update nahi hogi, aur unverified sandbox emails par false-positive critical `VichaarUnknownEmailOutcome` alerts fire honge.
   * **Confirming Evidence:** `mode: 'ses'` provider ke saath unverified email ya mocked SES `TooManyRequestsException` par `pipeline.sendOnce()` run karein; `post_deliveries.last_error` `'unknown_outcome'` set hoga.

---

### P1 — Medium Severity

4. **Query parameters (`&`) wale links email mein track nahi hote**
   * **Files:** [posts/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/posts/service.ts#L116-L127), [pipeline.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/pipeline.ts#L225-L240)
   * **Issue:** Publish par `sanitizeBody` `tracked_links` table mein decoded `attrs.href` (e.g. `https://example.com?a=1&b=2`) store karta hai, jabki `sanitizeHtml` output HTML mein `&` ko `&amp;` (`href="https://example.com?a=1&amp;b=2"`) encode kar deta hai. `pipeline.ts` regex `/href="([^"]+)"/g` se raw attribute string nikalta hai aur entity-decode kiye bina `linkIds.get(...)` lookup karta hai.
   * **Impact:** `&` wale kisi bhi outbound URL ka `linkIds` lookup miss hota hai, toh email mein `/t/c/...` tracking redirect rewrite nahi hota.
   * **Confirming Evidence:** `<a href="https://example.com?a=1&b=2">Link</a>` post publish karke `sendOnce()` chalayein; Mailpit mein aane wale HTML mein raw URL milega instead of `/t/c/`.

5. **Next.js frontend (`apps/web`) par koi `Content-Security-Policy` header nahi hai**
   * **Files:** [next.config.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/web/next.config.ts#L8-L17), [page.tsx](file:///Users/saksham/PROJECTS/Vichaar/apps/web/src/app/p/[subdomain]/[slug]/page.tsx#L55-L105), [threat-model.md](file:///Users/saksham/PROJECTS/Vichaar/docs/threat-model.md#L23)
   * **Issue:** Threat model stored XSS mitigation mein allow-list sanitizer ke saath *"strict Content-Security-Policy, no inline scripts"* promise karta hai. Express API par `helmet()` laga hai ([server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/server.ts#L83)), lekin user-authored HTML actually Next.js `dangerouslySetInnerHTML` se render karta hai aur `apps/web/next.config.ts` (aur middleware) mein koi CSP header set nahi hai (grep se `apps/web/src` mein zero CSP matches mile).
   * **Impact:** Sanitizer bypass ya frontend HTML injection hone par browser-level CSP defense missing hai.
   * **Confirming Evidence:** `curl -I http://localhost:3000/p/<subdomain>/<slug>` ke response headers mein `Content-Security-Policy` absent hoga.

6. **Expired `vichaar_session` cookie se free posts aur quote cards par 401 aata hai**
   * **Files:** [posts/routes.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/posts/routes.ts#L102-L115), [quote-cards/routes.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/quote-cards/routes.ts#L11-L22)
   * **Issue:** Agar browser mein expired/invalid `vichaar_session` cookie bachi ho, toh `POST /public/:subdomain/posts/:slug/quote-cards` aur `GET /public/:subdomain/posts/:slug/full` `auth.authenticate(...)` call karke `401` throw karte hain—chahe post `free` hi kyun na ho ya reader sirf paid preview ka quote card bana raha ho.
   * **Impact:** Stale cookie wale readers public quote cards generate nahi kar payenge jab tak manually logout/cookie clear na karein.
   * **Confirming Evidence:** Invalid `Cookie: vichaar_session=expired` bhejkar ek free post par `POST /public/:subdomain/posts/:slug/quote-cards` hit karein—response `401` aayega.

7. **Tracking listener shutdown par 100 se zyada buffered events drop ho jaate hain**
   * **Files:** [tracking/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/tracking/service.ts#L15-L31), [tracking-server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/tracking-server.ts#L48-L54)
   * **Issue:** Buffer capacity `1000` events ki hai, lekin `flush()` sirf `buffer.splice(0, 100)` send karta hai. `tracking-server.ts:50` `SIGTERM`/`SIGINT` par `await service.flush()` sirf ek baar call karke exit karta hai.
   * **Impact:** Burst ke dauran shutdown/restart hone par 900 tak valid open/click events silently drop ho sakte hain.
   * **Confirming Evidence:** 250 events buffer karke `await service.flush()` chalane par `service.metrics().buffered` `150` bachega.

8. **`/metrics` bina auth/network guard ke API server par exposed hai & non-prod secret fallback**
   * **Files:** [server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/server.ts#L162-L195), [container.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/container.ts#L144), [tracking-server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/tracking-server.ts#L11-L15)
   * **Issue:** `docs/design.md:507` `/metrics` ko internal-only batata hai, par `server.ts` par yeh bina auth ya IP restriction ke public Express app par mounted hai (deploy proxy par dependent hai). Saath hi `TOKEN_HMAC_SECRET` aur `TRACKING_HMAC_SECRET` sirf `NODE_ENV === 'production'` check par fail hote hain; baaki environments mein hardcoded default secret use hota hai.
   * **Confirming Evidence:** `GET http://localhost:4000/metrics` bina credentials `200` return karta hai.

---

### P2 — Low Severity & Code / Docs Discrepancies

9. **Rate limit values, billing cancel edge case, aur minor schema/token gaps**
   * [server.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/server.ts#L85-L132) vs [threat-model.md](file:///Users/saksham/PROJECTS/Vichaar/docs/threat-model.md#L40-L46): Login aur Signup dono `10/min per IP` hain (per-account login throttle nahi hai; signup `10/hour` ki jagah `10/min` hai); quote card `5/min` hai (doc: `10/min`).
   * [billing/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/billing/service.ts#L112-L124): `cancel()` local row status (`created`/`expired`/`cancelled`) check kiye bina Razorpay `cancelSubscription` call karta hai—provider 400 error aane par API `500` return karega.
   * [publications.ts](file:///Users/saksham/PROJECTS/Vichaar/packages/shared/src/schemas/publications.ts#L40) vs [0008_billing.sql](file:///Users/saksham/PROJECTS/Vichaar/packages/db/src/migrations/0008_billing.sql#L3): `monthlyPricePaise` `1..99` paise update ho sakta hai, par checkout `< 100` par `PLAN_UNAVAILABLE` throw karta hai.
   * [tokens.ts](file:///Users/saksham/PROJECTS/Vichaar/packages/shared/src/tokens.ts#L70): `if (payload.exp && ...)` check `exp: 0` ko falsy maan kar skip kar dega.
   * [analytics.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/analytics.ts#L58-L74): `.slice(0, 1000)` ke baad saare `messages` delete hote hain; abhi `10 * 100 = 1000` hone se safe hai, par batch size badhne par silent event drop hoga.
   * [posts/repository.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/posts/repository.ts#L175-L179): `unpublish()` sirf `status='published'` ko accept karta hai; scheduled post ko writer unpublish/cancel nahi kar sakta.

10. **Documented features jo abhi unimplemented hain (Repo state vs Docs)**
    * **SES Bounce/Complaint Webhook (`POST /webhooks/ses`) aur complaint-rate auto-pause** ([design.md](file:///Users/saksham/PROJECTS/Vichaar/docs/design.md#L509), [threat-model.md](file:///Users/saksham/PROJECTS/Vichaar/docs/threat-model.md#L30)): Code mein nahi hai (sirf `post_deliveries.status` mein `'bounced'` enum hai aur [flows.md](file:///Users/saksham/PROJECTS/Vichaar/docs/flows.md#L11) ise later work batata hai).
    * **Auth endpoints** (`verify-email`, `forgot-password`, `reset-password`, `GET/PATCH /me`, Google OAuth — [design.md](file:///Users/saksham/PROJECTS/Vichaar/docs/design.md#L469)): [auth/routes.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/auth/routes.ts#L5-L35) mein sirf `signup`, `login`, `logout` hain.
    * **Admin sending toggle (`POST /admin/publications/:id/sending`) aur Image upload (`POST /publications/:pubId/images`)** ([design.md](file:///Users/saksham/PROJECTS/Vichaar/docs/design.md#L482-L507)): Abhi implemented nahi hain.

---

## 3. Questions & Architectural Risks (Not Confirmed Bugs)

1. **Checkout Transaction mein External Razorpay HTTP Calls ([billing/repository.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/billing/repository.ts#L52-L112), [ADR-012](file:///Users/saksham/PROJECTS/Vichaar/docs/adr/012_billingWebhookInbox.md#L25)):**
   `checkout()` `BEGIN ... FOR UPDATE` locks hold karte hue `createPlan` aur `createSubscription` HTTP calls (3s timeout each) karta hai. Commit fail ya crash hone par Razorpay par orphan subscription ban sakti hai, aur slow Razorpay response DB pool connections hold karega.
2. **Account-Email Verification Gap Live Billing se Pehle ([ADR-012](file:///Users/saksham/PROJECTS/Vichaar/docs/adr/012_billingWebhookInbox.md#L26)):**
   Signup email ownership verify nahi karta. Koi user kisi aur ke confirmed newsletter email se signup karke naya paid checkout start kar sakta hai (halanki `previous.user_id !== userId` check existing linked paid subscription ko hijack hone se rokta hai: [billing/repository.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/billing/repository.ts#L70-L71)).
3. **Billing Clock Skew Risk ([billing/service.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/api/src/modules/billing/service.ts#L116-L180)):**
   `reconcile()` aur `cancel()` `last_event_at` ko local `clock.now()` par set karte hain. Agar API/worker clock Razorpay server time se aage ho, toh immediately aane wale real webhooks `incomingAt <= last_event_at` ki wajah se ignore ho sakte hain.
4. **Deployment & Throughput Targets ([design.md](file:///Users/saksham/PROJECTS/Vichaar/docs/design.md#L172-L175), [benchmarks.md](file:///Users/saksham/PROJECTS/Vichaar/docs/benchmarks.md#L15-L22)):**
   * `sender` loop mein har run ke baad `1000 ms` sleep ([workers/index.ts](file:///Users/saksham/PROJECTS/Vichaar/apps/workers/src/index.ts#L112,L179)) + `receiveBatch = 1` ([packages/queue/src/index.ts](file:///Users/saksham/PROJECTS/Vichaar/packages/queue/src/index.ts#L213)) + `scheduler` 100 rows/15s/pub cap ki wajah se current config 1,000 emails/s target ke liye tuned nahi hai (aur 2 vCPU / 12 GB budget + Caddy/Cloudflare static routing abhi deployment gate par hain).

---

## 4. Verification Summary (Observed Only)

* `pnpm exec eslint .`: **Pass** (exit code 0, custom module-boundary rules included).
* `pnpm --filter @vichaar/{shared,db,queue,api,workers,web} exec tsc --noEmit`: **Pass** (saare 6 workspace packages exit code 0).
* `pnpm lint`: Sandbox mein fail hua kyunki `turbo` ne workspace ke bahar `/Users/saksham/Library/Application Support/com.vercel.cli/auth.json` read karne ki koshish ki; saath hi environment mein Node `v20.11.1` hai jabki [package.json](file:///Users/saksham/PROJECTS/Vichaar/package.json#L47) `>=22.12.0` expect karta hai.
* Vitest integration/chaos/e2e suites aur `pnpm stack:up` is read-only audit mein run nahi kiye gaye.