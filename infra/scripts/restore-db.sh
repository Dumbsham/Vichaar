#!/usr/bin/env bash
set -euo pipefail

# Restore a PostgreSQL custom-format backup created by backup-db.sh.
# Usage:
#   ./infra/scripts/restore-db.sh backups/vichaar_YYYYMMDDTHHMMSSZ.dump [--yes]

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup.dump> [--yes]" >&2
  exit 1
fi

BACKUP_FILE="$1"
AUTO_CONFIRM="${2:-}"
ENV_FILE="${ENV_FILE:-.env.prod}"
COMPOSE_FILE="${COMPOSE_FILE:-infra/compose/docker-compose.prod.yml}"

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi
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

if [[ "$AUTO_CONFIRM" != "--yes" ]]; then
  echo "WARNING: This will overwrite database '${POSTGRES_DB}' with '${BACKUP_FILE}'."
  read -r -p "Type 'restore' to continue: " ANSWER
  if [[ "$ANSWER" != "restore" ]]; then
    echo "Aborted."
    exit 1
  fi
fi

compose() {
  if docker compose version >/dev/null 2>&1; then
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
  else
    docker-compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
  fi
}

echo "Restoring ${BACKUP_FILE} into ${POSTGRES_DB}..."
compose exec -T postgres pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner --no-privileges < "$BACKUP_FILE"
echo "Restore complete."
