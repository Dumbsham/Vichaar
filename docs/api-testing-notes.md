# Vichaar API Short Notes (Tested So Far)

Base URLs (local dev):
- **Main API:** `http://localhost:4000`
- **Tracking Server:** `http://localhost:4001`
- **Web App (Next.js proxy `/api/*` → `:4000`):** `http://localhost:3000`

---

## Local Setup Reminders
- **Node version:** Run with Node `>=22.12.0` (`nvm use` → `22.23.2` per `.nvmrc`). Node `20.x` breaks Next.js (`ERR_REQUIRE_ESM`) and API startup.
- **Ports:** `PORT` and `TRACKING_PORT` are unset/commented in `.env` so defaults apply (`4000` API, `4001` tracking, `3000` web). If setting `PORT=4000` later, pin `--port 3000` in `apps/web/package.json` first so Next.js doesn't take port `4000`.
- **Browser Origin:** Export `CORS_ORIGIN=http://localhost:3000` before `pnpm dev` (scripts do not auto-load `.env`); otherwise browser `POST`/`PATCH` calls via Next.js `/api/*` fail with `403 Invalid request origin`.
- **Razorpay:** `RAZORPAY_*` vars are commented/unset for now. Before testing Billing later, uncomment them and set `RAZORPAY_WEBHOOK_SECRET` to a real 32+ char secret (without `placeholder`).

---

## 1. Health & System APIs

| Method & Path | Purpose | Request | Expected Response |
|---|---|---|---|
| `GET /healthz` | Liveness probe (process alive, no DB check) | Empty | `200` `{ status: "ok", uptime, timestamp }` |
| `GET /readyz` | Readiness probe (runs `SELECT 1 as healthy;` on Postgres) | Empty | `200` `{ status: "ok", database: "connected", timestamp }` (`503` if DB down) |
| `GET /api/v1/ping` | `/api/v1` router smoke check | Empty | `200` `{ message: "pong" }` |
| `GET /metrics` | Prometheus API, cache, billing & quote-card metrics | Empty | `200` `text/plain; version=0.0.4` |
| `GET :4001/healthz` | Tracking server liveness probe | Empty | `200` `{ status: "ok" }` |
| `GET :4001/metrics` | Tracking buffer & throughput metrics | Empty | `200` `text/plain` |

> Every Main API response echoes `x-correlation-id` (pass your own `[a-zA-Z0-9-]{1,64}` header or let the server generate a UUID). Unknown routes return `404` `{ error: { code: "NOT_FOUND", message } }`.

---

## 2. Auth APIs (`/auth`)

- **Session model:** Stateful sessions stored as SHA-256 hashes in PostgreSQL (7-day TTL). No Bearer token in JSON—the raw token is sent in an **`HttpOnly`, `SameSite=Lax` cookie named `vichaar_session`**.
- **Postman vs Browser:** Postman auto-saves and sends `vichaar_session` via its Cookie Jar. In a browser, Next.js proxies `/api/*` → `:4000` same-origin (`credentials: 'same-origin'`), so JS never reads the cookie, and SSR reads `cookies().get('vichaar_session')`.
- **Guards:** `/auth/signup` and `/auth/login` are rate-limited to **10 req / 60s per IP** (`429`). Mutating requests with an `Origin` header must match `CORS_ORIGIN` (`403` otherwise).

| Method & Path | Purpose | JSON Body | Expected Response |
|---|---|---|---|
| `POST /auth/signup` | Create user (Argon2id hash) + start session | `{ "email", "password" (8–100), "name", "timezone"? ("Asia/Kolkata") }` | `201` `{ user, expiresAt }` + `Set-Cookie: vichaar_session` (`409` if email exists) |
| `POST /auth/login` | Verify credentials + start session | `{ "email", "password" }` | `200` `{ user, expiresAt }` + `Set-Cookie: vichaar_session` (`401` if invalid) |
| `POST /auth/logout` | Delete session in DB + clear cookie | Empty (uses cookie) | `204 No Content` |

---

## 3. Publications APIs (`/publications` & `/public`)

- Endpoints 1–4 require an active `vichaar_session` cookie (`401` if missing/expired) and enforce owner-only tenant isolation (`404` if not owned).

| Method & Path | Purpose | Params / JSON Body | Expected Response |
|---|---|---|---|
| `POST /publications` | Create publication owned by logged-in user | `{ "name", "subdomain" (3–30 lowercase/hyphen), "description"?, "monthlyPricePaise"? (int >= 0, default 0), "language"? ("en") }` | `201` publication object (save `id` as `pubId` & `subdomain`; `409` if subdomain taken) |
| `GET /publications` | List owned publications (cursor pagination) | Query: `?limit=25&cursor=<uuid>` (both optional, limit `1–100`) | `200` `{ items, nextCursor, hasMore }` |
| `GET /publications/:pubId` | Fetch one owned publication | Path: `pubId` (UUID) | `200` publication object (`404` if missing/other user) |
| `PATCH /publications/:pubId` | Update owned publication (`subdomain` immutable) | Path: `pubId`; Body (all optional): `{ "name", "description", "monthlyPricePaise", "language" }` | `200` updated publication object |
| `GET /public/:subdomain` | Public publication lookup (**no auth**) | Path: `subdomain` | `200` `{ id, name, subdomain, description, language, monthlyPricePaise }` (`Cache-Control: no-store`) |

---

## 4. Posts APIs (`/publications/:pubId/posts` & `/public/:subdomain/posts`)

- Writer endpoints (1–6) require `vichaar_session` cookie + ownership of `:pubId`.
- Draft edits use **optimistic locking** (`version` integer required on `PATCH`; stale version returns `409 VERSION_CONFLICT`).
- Publishing sanitizes HTML (allow-list), generates `htmlPreview` (full HTML if free, plain-text first paragraph if paid) + `htmlFull`, invalidates Redis preview cache, and writes a transactional outbox event.

| Method & Path | Purpose | Params / JSON Body | Expected Response |
|---|---|---|---|
| `POST /publications/:pubId/posts` | Create draft post (auto-slug if omitted) | `{ "title", "slug"?, "body"? (HTML), "language"?, "isPaid"? (false), "scheduledFor"? }` | `201` post object (`status: "draft"`, `version: 1`) |
| `GET /publications/:pubId/posts` | List writer posts (all statuses) | Query: `?limit=25&cursor=<uuid>` | `200` `{ items, nextCursor, hasMore }` |
| `GET /publications/:pubId/posts/:postId` | Fetch single writer post + raw `body` | Path: `pubId`, `postId` | `200` post object + `"body"` |
| `PATCH /publications/:pubId/posts/:postId` | Update `draft` post with optimistic lock | `{ "version" (required), "title"?, "slug"?, "body"?, "language"?, "isPaid"?, "scheduledFor"? }` | `200` updated post (`version` incremented; `409` if stale/not draft) |
| `POST /publications/:pubId/posts/:postId/publish` | Sanitize, publish/schedule & enqueue outbox event | `{ "sendImmediately"? (false) }` | `202` post object (`status: "published"` or `"scheduled"`) |
| `POST /publications/:pubId/posts/:postId/unpublish` | Unpublish post + invalidate preview cache | Empty | `200` post object (`status: "unpublished"`) |
| `GET /public/:subdomain/posts` | Public published posts feed (**no auth**) | Query: `?limit=25&cursor=<base64url>` | `200` `{ items, nextCursor, hasMore }` (`Cache-Control: no-store`) |
| `GET /public/:subdomain/posts/:slug` | Cache-first public post preview (**no auth**) | Path: `subdomain`, `slug` | `200` post + `htmlPreview` (`ETag`, `s-maxage=60`) |
| `GET /public/:subdomain/posts/:slug/full` | Full post body with paywall check | Path: `subdomain`, `slug` (cookie needed if `isPaid`) | `200` `{ htmlFull }` (`401`/`403`/`503` if paid & not entitled) |

---

## 5. Subscriptions APIs (`/public/:subdomain`, `/subscriptions`, `/publications/:pubId/readers`)

- **Double opt-in flow:** `subscribe` creates a `pending` row and enqueues an outbox event; workers email **Mailpit (`http://localhost:8025`)** with two links:
  - `/confirm?token=<confirmToken>` → used in `/subscriptions/confirm`
  - `/preferences/<manageToken>` → used in `/subscriptions/preferences/:token` and `/subscriptions/unsubscribe/:token`
- **Guards:** `POST /public/:subdomain/subscribe` and `POST /subscribe-demo` share a **5 req / 60s per IP** rate limit (`429`). Only `GET /publications/:pubId/readers` requires the writer's `vichaar_session` cookie.

| Method & Path | Purpose | Params / JSON Body | Expected Response |
|---|---|---|---|
| `POST /public/:subdomain/subscribe` | Request subscription + send confirmation email | `{ "email", "slot"? ("morning" \| "afternoon" \| "evening"), "timezone" (required IANA tz, e.g. "Asia/Kolkata") }` | `202` `{ message: "If this address can subscribe, check your inbox." }` |
| `POST /subscriptions/confirm` | Verify `confirmToken` and activate subscription | `{ "token": "<confirmToken>" }` | `204 No Content` (`400` if invalid/used) |
| `GET /publications/:pubId/readers` | List active readers (**writer cookie required**) | Query: `?limit=25&cursor=<uuid>` (limit `1–50`) | `200` `{ items: [{ id, email, slot, timezone, joinedAt }], nextCursor, hasMore }` |
| `POST /subscriptions/preferences/:token` | Update reader `slot` & `timezone` | Path: `manageToken`; Body: `{ "slot", "timezone" }` | `204 No Content` |
| `POST /subscriptions/unsubscribe/:token` | Unsubscribe, suppress email & skip pending sends | Path: `manageToken`; Empty body | `204 No Content` |
| `GET /subscribe-demo` | Minimal HTML Subscribe + Confirm demo page | Query: `?token=<confirmToken>` (optional pre-fill) | `200` `text/html` |
| `POST /subscribe-demo` | Same as `/public/:subdomain/subscribe` (form/JSON) | `{ "subdomain", "email", "slot"?, "timezone" }` | `202` `text/plain` (`If this address can subscribe, check your inbox.`) |
| `GET /subscriptions/preferences/:token` | Minimal HTML form for delivery slot/timezone | Path: `manageToken` | `200` `text/html` |
| `GET /unsubscribe/:token` | Minimal HTML unsubscribe confirmation page | Path: `manageToken` | `200` `text/html` |
| `POST /unsubscribe/:token` | RFC 8058 one-click unsubscribe (same as `/subscriptions/unsubscribe/:token`) | Path: `manageToken`; Empty body | `204 No Content` |

---

## 6. Quote Cards APIs (`/public/:subdomain/posts/:slug/quote-cards`)

- **Text verification:** Quotes are NFC-normalized and whitespace-collapsed (`1–200` chars; `422 INVALID_QUOTE` otherwise). Quotes must exist in the post's allowed text (`html_preview` for anonymous/unentitled readers; `html_full` for entitled readers or free posts; `422 QUOTE_NOT_IN_POST` otherwise).
- **Guard:** `POST` is rate-limited to **5 req / 60s per IP** (`429`). Unpublishing a post immediately returns `404` on `GET` and removes the cached PNG file + DB row via the `fanout` worker.

| Method & Path | Purpose | Params / JSON Body | Expected Response |
|---|---|---|---|
| `POST /public/:subdomain/posts/:slug/quote-cards` | Render (or fetch cached) 1200×630 PNG quote card | `{ "quote" }` | `201` (new) or `200` (cached) `{ url, cached }` (`422` if invalid/missing from post) |
| `GET /public/:subdomain/posts/:slug/quote-cards/:hash.png` | Serve rendered PNG quote card | Path: `subdomain`, `slug`, `hash` (64 hex chars) | `200` `image/png` (`Cache-Control: public, max-age=60`; `404` if unpublished/missing) |

---

## 7. Analytics, Milestones & Tracking (`/publications/:pubId/*`, `:4001/t/*`)

- **ClickHouse auth:** Compose starts ClickHouse with `CLICKHOUSE_USER=vichaar` / `CLICKHOUSE_PASSWORD=vichaar_local` (now defaulted in non-production for both `apps/workers` and `apps/api`, and set in `.env`).
- **Tracking pipeline:** Email opens (`:4001/t/o/:token.gif`) and link clicks (`:4001/t/c/:token`) buffer in memory (`tracking-server`, flushed every 200ms) → ElasticMQ `vichaar-tracks` → `analytics` worker → ClickHouse `email_events` + `email_event_rollups` MV (excluding prefetch/bot user-agents).

| Method & Path | Purpose | Params / Headers | Expected Response |
|---|---|---|---|
| `GET :4001/t/o/:token.gif` | Record open event & serve 1×1 GIF | Path: signed `token` | `200` `image/gif` (`Cache-Control: no-store`) |
| `GET :4001/t/c/:token` | Record click event & redirect to target URL | Path: signed `token` | `302 Found` → target URL (`404` if invalid) |
| `GET /publications/:pubId/stats` | Read ClickHouse daily open/click rollups (**writer cookie**) | Path: `pubId` | `200` `{ data: [{ post_id, day, event_type, events }] }` |
| `GET /publications/:pubId/milestones` | Read writing streak & subscriber milestones (**writer cookie**) | Path: `pubId` | `200` `{ milestones, streak: { currentWeeks, longestWeeks, lastPostWeek } }` |

---

## 8. Billing & Razorpay APIs (`/public/:subdomain/checkout`, `/me/*`, `/webhooks/razorpay`)

- **Activation:** Billing routes mount only when `RAZORPAY_KEY_ID` (`rzp_test_*`), `RAZORPAY_KEY_SECRET`, and a non-placeholder 32+ char `RAZORPAY_WEBHOOK_SECRET` are set.
- **Note on local keys:** The commented `rzp_test_U519LJVmWR20cg` credentials in `.env` currently return `401 Unauthorized` from `https://api.razorpay.com/v1/plans`, so live Razorpay `checkout` / `cancel` calls require valid Razorpay test keys; guards, webhooks, and DB/Redis entitlement flows were verified via local API + `chaos/webhook-replay.test.ts` and `chaos/redis-failure.test.ts`.

| Method & Path | Purpose | Params / JSON Body | Expected Response |
|---|---|---|---|
| `POST /public/:subdomain/checkout` | Start/reuse Razorpay test subscription (**reader cookie + confirmed email sub**) | Path: `subdomain` | `201` `{ id, publicationId, status, pricePaise, currentPeriodEnd, razorpaySubscriptionId, keyId }` (`403` unconfirmed, `409 PLAN_UNAVAILABLE` if free) |
| `GET /me/subscriptions` | List reader's paid subscriptions for a publication (**reader cookie**) | Query: `?publicationId=<uuid>&cursor=<uuid>?` | `200` `{ items, nextCursor }` |
| `POST /me/subscriptions/:id/cancel` | Cancel subscription at cycle end (**reader cookie**) | Body: `{ "publicationId" }` | `200` `{ status, currentPeriodEnd }` (`404` if not owned) |
| `POST /webhooks/razorpay` | Verify `x-razorpay-signature` HMAC-SHA256 & enqueue inbox event | Raw JSON body + `x-razorpay-signature`, `x-razorpay-event-id` | `200` (`401` on bad signature) |

---

## Remaining to Test Next Session
1. **Live Razorpay Checkout/Cancel** once fresh `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` test keys are added to `.env`.
2. **Frontend UI polish** (add `Log in` / `Sign up` and clearer Reader vs Writer entry points in `apps/web` header & home page)
