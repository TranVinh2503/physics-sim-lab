# Triển khai trên VPS riêng

Bản chính thức: **https://thptmongduong.com** – VPS Ubuntu 24.04 (2 nhân, 4 GB RAM), SSH cổng 24700.
Mỗi lần đẩy mã lên nhánh `main` của GitHub, GitHub Actions kiểm tra rồi tự triển khai (`.github/workflows/deploy.yml` → `deploy/deploy.sh`).

## Thành phần trên VPS
| Thành phần | Ở đâu |
|---|---|
| Mã nguồn (bản sao của GitHub) | `/opt/khtn` (chủ sở hữu: người dùng `deploy`) |
| Biến môi trường, mật khẩu | `/opt/khtn/.env` (chỉ `deploy` đọc được; mẫu: `.env.example`) |
| Container | `docker compose -f docker-compose.prod.yml` – project `khtn`: db, backend, frontend, caddy |
| Chứng chỉ HTTPS | volume `khtn_caddy_data` (Caddy tự cấp, tự gia hạn) |
| Sao lưu CSDL | `/var/backups/khtn/db-*.sql.gz`, 2 giờ sáng mỗi ngày, giữ 14 ngày (`/etc/cron.d/khtn-backup`) |
| Tường lửa | ufw: chỉ mở 24700 (SSH), 80, 443 |

## Việc thường làm (chạy trên VPS, sau `ssh thptmongduong`)
```bash
cd /opt/khtn
sudo -u deploy ./deploy/deploy.sh              # triển khai lại bản mới nhất của main
docker compose -f docker-compose.prod.yml ps  # trạng thái
docker compose -f docker-compose.prod.yml logs -f --tail 100 backend
./deploy/backup.sh                            # sao lưu ngay
```

Xem mật khẩu quản trị ban đầu (chạy trên máy của thầy/cô):
```bash
ssh thptmongduong "grep -E '^ADMIN_(EMAIL|PASSWORD)=' /opt/khtn/.env"
```
Đăng nhập rồi đổi mật khẩu ở **Giáo viên → Tài khoản** (thêm lại chính email của mình với mật khẩu mới).

## Cài lại từ đầu trên một VPS mới
1. Cài Docker (`curl -fsSL https://get.docker.com | sh`), git, ufw; thêm swap 2 GB; mở ufw cho cổng SSH, 80, 443.
2. Tạo người dùng `deploy` (thuộc nhóm `docker`), clone `https://github.com/TranVinh2503/physics-sim-lab.git` vào `/opt/khtn`.
3. Tạo `/opt/khtn/.env` theo `.env.example` (chuỗi ngẫu nhiên: `openssl rand -base64 48`), `chmod 600`.
4. Trỏ bản ghi DNS `A` của `@` và `www` về IP của VPS.
5. `sudo -u deploy /opt/khtn/deploy/deploy.sh`.
6. Tạo khoá SSH riêng cho GitHub Actions, thêm khoá công khai vào `~deploy/.ssh/authorized_keys`, đặt các secret
   `VPS_HOST`, `VPS_PORT`, `VPS_USER=deploy`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` (`ssh-keyscan -p <cổng> <IP>`) trong GitHub.
