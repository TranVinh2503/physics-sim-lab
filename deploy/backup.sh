#!/usr/bin/env bash
# Sao lưu CSDL hằng ngày (cron: /etc/cron.d/khtn-backup), giữ 14 bản gần nhất ở /var/backups/khtn.
# Khôi phục: gunzip -c <file>.sql.gz | docker compose -f docker-compose.prod.yml exec -T db psql -U physics -d physics_lab
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=/var/backups/khtn
mkdir -p "$DIR"
docker compose -f docker-compose.prod.yml exec -T db pg_dump -U physics -d physics_lab --clean --if-exists | gzip > "$DIR/db-$(date +%F-%H%M).sql.gz"
find "$DIR" -name 'db-*.sql.gz' -mtime +14 -delete
