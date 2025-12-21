#!/bin/bash

# Database Restore Script
# Restores PostgreSQL database from a backup file

set -e

# Configuration
DB_NAME="${DB_NAME:-event_social_db}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

# Check if backup file is provided
if [ -z "$1" ]; then
  echo "Usage: ./restore-db.sh <backup-file>"
  echo "Example: ./restore-db.sh backups/event_social_db_20240101_120000.sql.gz"
  exit 1
fi

BACKUP_FILE="$1"

# Check if file exists
if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "⚠️  WARNING: This will replace all data in database: $DB_NAME"
read -p "Are you sure you want to continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "Restore cancelled"
  exit 0
fi

echo "Starting database restore..."
echo "Database: $DB_NAME"
echo "Backup file: $BACKUP_FILE"

# Decompress if needed
if [[ "$BACKUP_FILE" == *.gz ]]; then
  echo "Decompressing backup..."
  gunzip -k "$BACKUP_FILE"
  SQL_FILE="${BACKUP_FILE%.gz}"
else
  SQL_FILE="$BACKUP_FILE"
fi

# Drop and recreate database
echo "Recreating database..."
PGPASSWORD="$DB_PASSWORD" psql \
  -h "$DB_HOST" \
  -p "$DB_PORT" \
  -U "$DB_USER" \
  -d postgres \
  -c "DROP DATABASE IF EXISTS $DB_NAME;"

PGPASSWORD="$DB_PASSWORD" psql \
  -h "$DB_HOST" \
  -p "$DB_PORT" \
  -U "$DB_USER" \
  -d postgres \
  -c "CREATE DATABASE $DB_NAME;"

# Restore backup
echo "Restoring data..."
PGPASSWORD="$DB_PASSWORD" psql \
  -h "$DB_HOST" \
  -p "$DB_PORT" \
  -U "$DB_USER" \
  -d "$DB_NAME" \
  -f "$SQL_FILE"

# Clean up decompressed file if we created it
if [[ "$BACKUP_FILE" == *.gz ]]; then
  rm "$SQL_FILE"
fi

echo "✅ Database restored successfully"

exit 0
