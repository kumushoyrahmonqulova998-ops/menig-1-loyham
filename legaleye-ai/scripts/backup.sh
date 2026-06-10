#!/usr/bin/env bash
set -e

PGPASSWORD="postgres"
PGHOST="localhost"
PGPORT="5432"
PGUSER="postgres"
PGDATABASE="legaleye"
BACKUP_FILE="backup-$(date +%Y%m%d%H%M%S).sql"

pg_dump -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -F c -d "$PGDATABASE" -f "$BACKUP_FILE"
echo "Backup saved to $BACKUP_FILE"
