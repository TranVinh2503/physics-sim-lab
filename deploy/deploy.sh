#!/usr/bin/env bash
# Cập nhật hệ thống trên VPS tới một commit (mặc định: mới nhất của nhánh main).
#   GitHub Actions gọi: ssh deploy@VPS "/opt/khtn/deploy/deploy.sh <commit>"
#   Chạy tay:          /opt/khtn/deploy/deploy.sh
# Build hỏng thì dừng ngay, các container đang chạy vẫn giữ nguyên.
set -euo pipefail
cd "$(dirname "$0")/.."
REF="${1:-origin/main}"
C="docker compose -f docker-compose.prod.yml"

echo "== Lấy mã: $REF"
git fetch --quiet origin main
git reset --quiet --hard "$REF"
git log -1 --format='   %h %s'

echo "== Build image"
$C build --quiet

echo "== Chạy lại (backend tự áp dụng migration CSDL khi khởi động)"
$C up -d --remove-orphans

echo "== Chờ frontend + backend sẵn sàng"
for i in $(seq 1 90); do
  st=$(docker inspect -f '{{.State.Health.Status}}' "$($C ps -q frontend)" 2>/dev/null || echo starting)
  [ "$st" = healthy ] && { echo "   healthy"; break; }
  if [ "$i" = 90 ] || [ "$st" = unhealthy ]; then echo "   Container không healthy ($st)"; $C logs --tail 80; exit 1; fi
  sleep 2
done

echo "== Tài khoản quản trị + lớp thử THU (chỉ tạo khi chưa có, không ghi đè mật khẩu đã đổi)"
$C exec -T backend npx tsx prisma/seed.ts

echo "== Dọn image cũ"
docker image prune -f >/dev/null
echo "== Xong: https://$(grep -E '^DOMAIN=' .env | cut -d= -f2 || echo thptmongduong.com)"
