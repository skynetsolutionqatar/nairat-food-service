#!/usr/bin/env bash
# Exports the whole Sanity dataset (documents, drafts and image/file assets) to a dated archive.
# Sanity holds the only copy of the site content, so run this before large edits and on a schedule.
#
#   pnpm backup:sanity
#
# Settings (environment or .env.local):
#   SANITY_API_READ_TOKEN / SANITY_API_WRITE_TOKEN   a token that can read the dataset
#   BACKUP_DIR     where archives go           (default: ~/Desktop/nairat-backups)
#   BACKUP_KEEP    how many archives to keep   (default: 14)
#
# Restore into an empty dataset:  npx sanity datasets import <archive> <dataset>
set -euo pipefail
cd "$(dirname "$0")/.."

read_env() { # read_env NAME  -> value from the environment, else from .env.local; never printed
  local value="${!1:-}"
  if [ -z "$value" ] && [ -f .env.local ]; then
    value="$(grep -E "^$1=" .env.local | head -n1 | cut -d= -f2- || true)"
  fi
  printf '%s' "$value"
}

PROJECT_ID="$(read_env NEXT_PUBLIC_SANITY_PROJECT_ID)"; PROJECT_ID="${PROJECT_ID:-chjf5z1y}"
DATASET="$(read_env NEXT_PUBLIC_SANITY_DATASET)";       DATASET="${DATASET:-production}"
TOKEN="$(read_env SANITY_API_READ_TOKEN)"; [ -n "$TOKEN" ] || TOKEN="$(read_env SANITY_API_WRITE_TOKEN)"
[ -n "$TOKEN" ] || { echo "No Sanity token found (SANITY_API_READ_TOKEN or SANITY_API_WRITE_TOKEN)." >&2; exit 1; }

BACKUP_DIR="${BACKUP_DIR:-$HOME/Desktop/nairat-backups}"
BACKUP_KEEP="${BACKUP_KEEP:-14}"
mkdir -p "$BACKUP_DIR"
ARCHIVE="$BACKUP_DIR/sanity-$DATASET-$(date +%Y-%m-%d-%H%M).tar.gz"

echo "Exporting $PROJECT_ID/$DATASET to $ARCHIVE"
SANITY_AUTH_TOKEN="$TOKEN" npx sanity datasets export "$DATASET" "$ARCHIVE" --project-id "$PROJECT_ID" --overwrite >/dev/null

# The archive must open and contain the documents file.
CONTENTS="$(tar -tzf "$ARCHIVE")"
case "$CONTENTS" in
  *data.ndjson*) ;;
  *) echo "Archive is missing data.ndjson: $ARCHIVE" >&2; exit 1 ;;
esac
echo "Backup written: $ARCHIVE ($(du -h "$ARCHIVE" | cut -f1))"

# Keep only the newest BACKUP_KEEP archives for this dataset.
ls -1t "$BACKUP_DIR"/sanity-"$DATASET"-*.tar.gz 2>/dev/null | tail -n +"$((BACKUP_KEEP + 1))" | while read -r old; do
  rm -f -- "$old" && echo "Removed old backup: $old"
done
