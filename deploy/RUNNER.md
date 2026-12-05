# Triển khai physic.aiteco.tech

Đường đi: DNS `physic.aiteco.tech` → 103.185.232.75 (NAT 80/443) → máy biên 192.168.1.100 (nginx, TLS Let's Encrypt,
`/etc/gitlab/trusted-configs/physic.aiteco.tech.conf`, bản mẫu ở `deploy/nginx/`) → máy docker 192.168.1.99:49880 (frontend).

## GitLab Runner

Runner `physic-deploy-99` (tag `physic-deploy`) chạy trong container `physic-runner` trên máy docker 192.168.1.99.

- Cấu hình: `/home/careid/physics-sim-lab-deploy/runner/config.toml` (executor docker, network `bridge`, image mặc định `docker:29.9.2-cli`).
- Job được gắn `docker.sock` của máy (deploy chạy `docker compose` thẳng lên Docker của máy) và
  `/home/careid/physics-sim-lab-deploy/.env` → `/deploy/.env` (không nằm trong git):
  `APP_PORT`, `AUTH_SECRET`, `DB_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`.
- Pipeline (`.gitlab-ci.yml`): `check` (lint + test) ở mọi nhánh; `deploy` ở nhánh mặc định
  (build image, `compose up`, chờ healthcheck, seed quản trị nếu chưa có, kiểm tra domain).
- Dữ liệu CSDL nằm trong volume `physics-sim-lab_pgdata`. **Không** đổi `DB_PASSWORD` sau khi CSDL đã tạo
  (Postgres chỉ đọc biến này lần đầu). `ADMIN_PASSWORD` chỉ dùng khi tài khoản quản trị chưa tồn tại.

Sao lưu CSDL:

```sh
docker compose -p physics-sim-lab exec db pg_dump -U physics physics_lab > backup-$(date +%F).sql
```

Đăng ký lại runner (token lấy ở GitLab › Settings › CI/CD › Runners; tag đặt ở đó):

```sh
D=/home/careid/physics-sim-lab-deploy
docker run --rm -v $D/runner:/etc/gitlab-runner gitlab/gitlab-runner:v19.5.2 register --non-interactive \
  --url https://git.bitsness.vn --token "$TOKEN" --name physic-deploy-99 --executor docker \
  --docker-image docker:29.9.2-cli --docker-network-mode bridge --docker-pull-policy if-not-present \
  --docker-volumes /var/run/docker.sock:/var/run/docker.sock --docker-volumes $D/.env:/deploy/.env:ro --docker-volumes /cache
docker restart physic-runner
```

Container runner (tạo một lần):

```sh
docker run -d --name physic-runner --restart unless-stopped \
  -v $D/runner:/etc/gitlab-runner -v /var/run/docker.sock:/var/run/docker.sock gitlab/gitlab-runner:v19.5.2
```
