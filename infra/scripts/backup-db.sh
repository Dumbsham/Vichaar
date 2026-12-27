#!/usr/bin/env bash
set -euo pipefail

# Daily PostgreSQL backup for the Vichaar demo Compose deployment.
# Restores cover up to ~24h RPO when scheduled once daily via cron.
# Usage:
#   ./infra/scripts/backup-db.sh
# Optional environment variables:
#   ENV_FILE=.env.prod
#   COMPOSE_FILE=infra/compose/docker-compose.prod.yml
#   BACKUP_DIR=./backups
#   RETENTION_DAYS=14
#   BACKUP_S3_BUCKET=s3://your-bucket/vichaar-backups  (optional; requires aws cli)
#   BACKUP_S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com

ENV_FILE="${ENV_FILE:-.env.prod}"
COMPOSE_FILE="${COMPOSE_FILE:-infra/compose/docker-compose.prod.yml}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing env file: $ENV_FILE" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

POSTGRES_USER="${POSTGRES_USER:-vichaar}"
POSTGRES_DB="${POSTGRES_DB:-vichaar}"

mkdir -p "$BACKUP_DIR"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/vichaar_${TIMESTAMP}.dump"
TMP_FILE="${OUT_FILE}.tmp"

compose() {
  if docker compose version >/dev/null 2>&1; then
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
  else
    docker-compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
  fi
}

cleanup() {
  rm -f "$TMP_FILE"
}
trap cleanup EXIT

echo "Creating backup ${OUT_FILE}..."
compose exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > "$TMP_FILE"

if [[ ! -s "$TMP_FILE" ]]; then
  echo "Backup file is empty; aborting." >&2
  exit 1
fi

compose exec -T postgres pg_restore --list < "$TMP_FILE" >/dev/null
mv "$TMP_FILE" "$OUT_FILE"
echo "Verified backup: ${OUT_FILE} ($(du -h "$OUT_FILE" | cut -f1))"

if [[ -n "${BACKUP_S3_BUCKET:-}" ]]; then
  if ! command -v aws >/dev/null 2>&1; then
    echo "BACKUP_S3_BUCKET is set, but aws CLI is not installed." >&2
    exit 1
  fi
  S3_ARGS=()
  if [[ -n "${BACKUP_S3_ENDPOINT:-}" ]]; then
    S3_ARGS+=(--endpoint-url "$BACKUP_S3_ENDPOINT")
  fi
  aws s3 cp "$OUT_FILE" "${BACKUP_S3_BUCKET%/}/$(basename "$OUT_FILE")" "${S3_ARGS[@]}"
  echo "Uploaded backup to ${BACKUP_S3_BUCKET%/}/$(basename "$OUT_FILE")"
fi

find "$BACKUP_DIR" -type f -name 'vichaar_*.dump' -mtime +"$RETENTION_DAYS" -delete
echo "Pruned local backups older than ${RETENTION_DAYS} days."
