# Deployment Runbook (Single-VPS Free-Tier Demo)

This guide deploys Vichaar onto a single Linux VM (target: **2 vCPU, 12 GB RAM**, e.g., Oracle Cloud Always Free Ampere/x86 or equivalent) using Docker Compose and Caddy for automatic TLS.

> **Status:** This deployment setup runs the **demo** stack described in [design.md](design.md). All data stores, ElasticMQ, ClickHouse, API, tracking, web, and the nine workers run on one host. The single VM is a single point of failure, mitigated by healthchecks, container memory limits, and daily backups.

## 1. Prerequisites & host setup

On a fresh Ubuntu 22.04/24.04 VM:

1. **Install Docker Engine & Compose plugin** from the official Docker docs.
2. **Add a 4 GB swapfile** (safety net only; steady-state memory should stay below ~8.7 GB per [design.md](design.md)):
   ```bash
   sudo fallocate -l 4G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   ```
3. **Firewall:** Allow **only** TCP `22` (SSH), TCP `80`, TCP `443`, and UDP `443` (HTTP/3). Do **not** expose `5432`, `5433`, `6379`, `8123`, `9000`, `9324`, `4000`, `4001`, `3000`, or `9100–9108`.
4. **DNS:** Point an `A` (and optional `AAAA`) record for `SITE_DOMAIN` (e.g., `demo.example.com`) to the VM's public IP. If using Cloudflare proxy, start with SSL/TLS mode **Full (strict)** once Caddy obtains a certificate (or DNS-only during first boot).

## 2. Configure environment

Clone the repository onto the VM and create `.env.prod` from the template:

```bash
cp .env.prod.example .env.prod
chmod 600 .env.prod
```

Fill in `.env.prod`:

- Set `SITE_DOMAIN`, `PUBLIC_BASE_URL`, `CORS_ORIGIN`, and `TRACKING_BASE_URL` to your `https://` domain.
- Generate distinct alphanumeric passwords (safe inside URLs) for `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, and `CLICKHOUSE_PASSWORD`:
  ```bash
  openssl rand -base64 32 | tr -d '=+/' | cut -c1-32
  ```
- Generate distinct 32+ character secrets for `SESSION_SECRET`, `TOKEN_HMAC_SECRET`, and `TRACKING_HMAC_SECRET`:
  ```bash
  openssl rand -hex 32
  ```
- **Email:**
  - Leave `EMAIL_PROVIDER=stub` for dry runs and load tests.
  - For real demo emails, set `EMAIL_PROVIDER=ses`, configure AWS IAM credentials with SES send permission, verify the sending domain (SPF, DKIM, DMARC) in SES sandbox, and list every allowed recipient in `SES_VERIFIED_ADDRESSES` (comma-separated).
- **Cloudflare purge (optional):** Leave `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_API_TOKEN` blank to serve pre-rendered HTML directly from Caddy without edge purge, or provide both to enable single-file purges per [ADR-015](adr/015_PublicHtmlArtifacts.md).
- **Razorpay (optional, test mode only):** Uncomment `RAZORPAY_KEY_ID` (`rzp_test_...`), `RAZORPAY_KEY_SECRET`, and a distinct 32+ char `RAZORPAY_WEBHOOK_SECRET`. Configure the Razorpay test webhook to point to `https://<SITE_DOMAIN>/webhooks/razorpay` for subscription lifecycle events. Live keys are rejected by the API.

> Note: `docker-compose.prod.yml` sets `DEMO_INFRA=true` on workers so they can connect to ElasticMQ over the private Docker network (`http://elasticmq:9324`) and make Cloudflare purge credentials optional. Secret validation, HTTPS public URL checks, SMTP rejection in production, and SES sandbox recipient allow-listing remain strictly enforced.

## 3. First boot

```bash
docker compose --env-file .env.prod -f infra/compose/docker-compose.prod.yml up -d --build
```

Verify the containers and health probes:

```bash
docker compose --env-file .env.prod -f infra/compose/docker-compose.prod.yml ps
curl -fsS https://demo.example.com/healthz
curl -fsS https://demo.example.com/readyz
curl -I https://demo.example.com/metrics   # must return 404
```

Check `docker stats --no-stream` to confirm memory usage stays within the [resource budget](design.md#resource-budget).

### Verify ADR-015 static artifact & paid-session bypass

After publishing a test post:

1. Anonymous request returns the pre-rendered HTML artifact with public cache headers:
   ```bash
   curl -I https://demo.example.com/p/<subdomain>/<slug>
   # Expect: Cache-Control: public, s-maxage=60, stale-while-revalidate=300
   ```
2. Request with a `vichaar_session` cookie bypasses static HTML and hits Next.js:
   ```bash
   curl -I -H 'Cookie: vichaar_session=test' https://demo.example.com/p/<subdomain>/<slug>
   # Expect: Cache-Control: private, no-store
   ```
3. Trailing slash canonicalizes with `308`:
   ```bash
   curl -I https://demo.example.com/p/<subdomain>/<slug>/
   ```

## 4. Daily backups & restore drill

Schedule [backup-db.sh](../infra/scripts/backup-db.sh) once daily via cron (optionally setting `BACKUP_S3_BUCKET` and `BACKUP_S3_ENDPOINT` for free-tier R2/B2 storage):

```cron
15 3 * * * cd /path/to/Vichaar && ./infra/scripts/backup-db.sh >> /var/log/vichaar-backup.log 2>&1
```

Test a restore periodically with [restore-db.sh](../infra/scripts/restore-db.sh) against a non-production copy or staging database:

```bash
./infra/scripts/restore-db.sh backups/vichaar_YYYYMMDDTHHMMSSZ.dump
```

Daily `pg_dump` backups provide an **~24-hour RPO**. ClickHouse analytics older than queue retention are not covered by the Postgres dump.

## 5. Updating the deployment

```bash
git pull --ff-only
docker compose --env-file .env.prod -f infra/compose/docker-compose.prod.yml up -d --build
```

The `migrate` one-shot container runs Drizzle migrations and partition maintenance before `api`, `tracking`, and workers start.

## 6. Known demo limitations

- Single VM is a single point of failure; no automated failover.
- Real billing is **test mode only**; see [ADR-012](adr/012_billingWebhookInbox.md) for prerequisites before any live-payment launch.
- Real email is limited to **SES sandbox** verified addresses; `EMAIL_PROVIDER=stub` is used for load tests.
- Prometheus/Grafana/OTel collector containers are not started by default; alerts are defined in [infra/monitoring/alerts.yml](../infra/monitoring/alerts.yml).
- Throughput targets in [design.md](design.md) remain unmeasured on a 2 vCPU cloud VM until load tests are run against it.
