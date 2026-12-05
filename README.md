# Vật lí Song ngữ · Bilingual Physics Lab

**Trường THPT Mông Dương – Quảng Ninh**

Hệ thống học Vật lí THPT qua mô phỏng tương tác 3D, song ngữ Việt – Anh, kèm công cụ tổ chức và phân tích thực nghiệm sư phạm.
Tài liệu nội bộ (thuyết minh đề tài, kế hoạch thực nghiệm `THUC-NGHIEM.md`…) để trong thư mục `docs/` trên máy. Thư mục này **không đưa lên git**.

## Hệ thống gồm những gì

| Thành phần | Nội dung |
|---|---|
| **Mô phỏng** | 26 mô phỏng, xếp theo khối → chương → bài ở trang `/simulations` (tab Lớp 10 / 11 / 12 / Ôn tập KHTN 9). Lớp 10: 21 mô phỏng bám 34 bài SGK *Kết nối tri thức*; lớp 11: con lắc, sóng, định luật Ohm; lớp 12: khí lí tưởng; KHTN 9: khúc xạ. Bài chưa có mô phỏng được ghi rõ (bài lí thuyết, bài tập, chưa có mô phỏng). |
| **3D** | Mọi mô phỏng có cảnh 3D (three.js): xoay, phóng to, nhãn và đồ thị nổi. Mặc định 3D nếu máy hỗ trợ WebGL; nút **3D / 2D** để chuyển về hình 2D gốc (máy yếu, máy chiếu). Phần tính toán vật lí dùng chung, nên số liệu 2D và 3D trùng nhau. |
| **Bài toán** | Mỗi mô phỏng trình bày theo mạch **Vấn đề → Cho / Tìm → Công thức → Thay số → Kết quả**; công thức viết đúng kí hiệu SGK (KaTeX) và tự thay số theo thông số đang chọn. Nội dung ở `shared/content/problems.ts`; `shared/tests/problems.test.ts` tự tính lại từng biểu thức thay số để bắt lỗi công thức. |
| **Bài tập vận dụng** | Dưới mỗi mô phỏng có 2 bài tập (soạn theo dạng bài SGK, giáo viên duyệt/thay bằng bài trong sách): học sinh nhập đáp số → Kiểm tra → xem lời giải → **Thử trên mô phỏng** (đặt số liệu của đề lên thanh điều chỉnh). Nội dung ở `shared/content/exercises.ts`; `shared/tests/exercises.test.ts` kiểm tra số liệu nằm trong dải thanh kéo và đáp số khớp kết quả mô phỏng. |
| **Ảnh thẻ 3D** | Ảnh trên trang danh sách chụp từ chính cảnh 3D (`frontend/public/thumbs/<id>.webp`). Sau khi sửa cảnh 3D, chạy lại: bật trang (`npm run build -w frontend && npm run start -w frontend`) rồi `npm run thumbs -w frontend`. Thiếu ảnh thì thẻ tự vẽ hình 2D. |
| **Học tập** | Mỗi mô phỏng có bảng điều chỉnh, kiến thức, từ vựng có phiên âm IPA và phát âm, câu hỏi, chế độ VI / VI+EN / EN. |
| **POE** | Nhiệm vụ Dự đoán – Quan sát – Giải thích ở 7 mô phỏng (rơi tự do, ném, quán tính, ma sát, cơ năng, Newton III, chuyển động tròn). Giáo viên chọn mô phỏng nào dùng trong buổi thực nghiệm. |
| **Học sinh** | Đăng nhập bằng mã ẩn danh (ví dụ `10A1-K7QM`), không cần họ tên hay email. Trang `/study` dẫn từng bước: đồng ý tham gia → khảo sát đầu vào → kiểm tra trước → học mô phỏng + POE → kiểm tra sau → khảo sát cuối → (kiểm tra ghi nhớ). |
| **Giáo viên** | Tạo lớp, sinh và in mã học sinh, mở/đóng từng bước, theo dõi tiến độ trực tiếp, xem trang **Kết quả** với thống kê tự động, tải CSV. |
| **Thẩm định** | Giáo viên hoặc chuyên gia (vai trò *Thẩm định*) chấm 10 tiêu chí cho từng mô phỏng tại `/review`. Trang tổng hợp nằm ở `/teacher/reviews`. |
| **Kiểm chứng** | Trang `/verify` chạy chính mã mô phỏng và so với công thức lí thuyết: 90 trường hợp, sai số lớn nhất < 0,1 %. |

## Cấu trúc dự án

Dự án gồm hai ứng dụng tách riêng, **backend** và **frontend**, cùng dùng chung thư mục `shared/` (quản lí bằng npm workspaces).

```
physics-sim-lab/
├── backend/              API máy chủ: Node.js + Express + Prisma (PostgreSQL), cổng 4000
│   ├── prisma/               schema.prisma, migrations, seed.ts (tạo quản trị + lớp thử)
│   ├── src/
│   │   ├── index.ts              khởi động máy chủ
│   │   ├── app.ts                gắn middleware và các nhóm route dưới /api
│   │   ├── config.ts             đọc biến môi trường
│   │   ├── routes/               định nghĩa API, mỗi file một nhóm
│   │   │   ├── auth.routes.ts        /api/auth: đăng nhập, đăng xuất, người dùng hiện tại
│   │   │   ├── student.routes.ts     /api/study, /api/tests, /api/surveys, /api/poe, /api/events…
│   │   │   ├── teacher.routes.ts     /api/teacher: lớp, mã học sinh, kết quả, xuất CSV
│   │   │   ├── admin.routes.ts       /api/admin: tài khoản
│   │   │   └── review.routes.ts      /api/reviews: thẩm định
│   │   ├── services/             nghiệp vụ: research (phân tích thực nghiệm), export (CSV), study, teacher, review
│   │   ├── middleware/auth.ts    đọc phiên, yêu cầu học sinh / giáo viên theo vai trò
│   │   └── lib/                  db (Prisma), session (JWT cookie), http (lỗi, kiểm tra dữ liệu), codes
│   ├── tests/                kiểm thử API
│   └── Dockerfile
│
├── frontend/             Giao diện: Next.js + React, cổng 3000
│   ├── src/
│   │   ├── app/                  các trang (/, /simulations, /sim/[id], /study, /teacher, /review, /verify, /glossary, /login)
│   │   ├── components/           theo chức năng: common, catalog (danh mục bài theo khối), sim, study, teacher, review, auth, glossary
│   │   ├── sims3d/               cảnh 3D của từng mô phỏng: kit.ts (bộ dựng hình, sân khấu), kinematics, dynamics, energy, matter, waves-elec, index.ts
│   │   ├── lib/api.ts            trang (chạy trên server) gọi backend, chuyển tiếp cookie đăng nhập
│   │   ├── lib/browser.ts        phía trình duyệt: gọi /api, ghi nhật ký thao tác, phát âm
│   │   └── styles/globals.css
│   ├── public/               logo, favicon
│   ├── tests/                kiểm tra ranh giới frontend ↔ backend
│   └── Dockerfile
│
├── shared/               Dùng chung cho cả hai
│   ├── sims/                 26 mô phỏng (mỗi mô phỏng 1 file) + index.ts + types.ts
│   ├── engine/core.ts        hàm vẽ, đồ thị, định dạng số, ngôn ngữ
│   ├── content/              curriculum (lớp 10/11/12, bài SGK ↔ mô phỏng), problems (bài toán, công thức), assessment (đề A/B), surveys (khảo sát)
│   ├── stats.ts, verify.ts   thống kê; kiểm chứng độ chính xác mô phỏng
│   └── tests/                độ chính xác mô phỏng, thống kê (đối chiếu SciPy)
│
├── docs/                 tài liệu nội bộ, KHÔNG đưa lên git
├── docker-compose.yml    chạy db + backend + frontend
└── package.json          khai báo workspaces và các lệnh chung
```

**Frontend nói chuyện với backend thế nào**

- Trình duyệt chỉ gọi `/api/...` trên địa chỉ của frontend. Next.js chuyển tiếp các request đó sang backend (cấu hình `rewrites` trong `frontend/next.config.ts`), nên cookie đăng nhập dùng chung một tên miền và không cần CORS.
- Các trang chạy trên máy chủ Next.js lấy dữ liệu bằng `lib/api.ts`, gọi thẳng backend qua `BACKEND_URL` và gửi kèm cookie của người dùng.
- Frontend không truy cập CSDL. Nó chỉ `import type` từ backend để có kiểu dữ liệu của API; `frontend/tests/boundaries.test.ts` kiểm tra điều này.

**Thêm một API:** viết route trong `backend/src/routes/<nhóm>.routes.ts`, đặt logic dài vào `backend/src/services/`.
**Thêm một trang:** tạo `frontend/src/app/<đường-dẫn>/page.tsx`, lấy dữ liệu bằng `load<Kiểu>('/đường-dẫn-api')`.

## Chạy trên máy (phát triển)

Cần Node.js ≥ 22 và PostgreSQL ≥ 14.

```bash
npm install                                   # cài cho cả 3 phần
cp backend/.env.example backend/.env          # sửa DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
cp frontend/.env.example frontend/.env        # BACKEND_URL (mặc định http://localhost:4000)
npm run db:migrate                            # tạo bảng
npm run db:seed                               # tạo tài khoản quản trị + lớp thử THU (mã THU-0001..0003)
npm run dev                                   # chạy backend :4000 và frontend :3000 cùng lúc
```

Mở http://localhost:3000.

| Lệnh (ở thư mục gốc) | Việc |
|---|---|
| `npm run lint` | kiểm tra kiểu TypeScript cả 3 phần |
| `npm test` | toàn bộ kiểm thử |
| `npm run verify -w shared` | chỉ kiểm chứng độ chính xác mô phỏng |
| `npm run dev -w backend` / `npm run dev -w frontend` | chạy riêng từng phần |

## Triển khai

**Bản chính thức: https://physic.aiteco.tech** — tự động deploy mỗi lần đẩy lên nhánh `main` (GitLab CI, runner tag `physic-deploy`, file `docker-compose.prod.yml`). Chi tiết máy chủ, runner, vhost, sao lưu: [`deploy/RUNNER.md`](deploy/RUNNER.md).

**Máy chủ của trường hoặc VPS có Docker** (khuyên dùng). Tạo file `.env` cạnh `docker-compose.yml`:

```bash
AUTH_SECRET=...          # openssl rand -base64 48
DB_PASSWORD=...
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
```

```bash
docker compose up -d --build
docker compose exec backend npx tsx prisma/seed.ts     # chỉ chạy lần đầu
```

- Chỉ frontend mở cổng ra ngoài (3000). Backend và CSDL nằm trong mạng nội bộ của Docker.
- Nếu học sinh truy cập qua `http://` trong mạng LAN (không có HTTPS), giữ `INSECURE_COOKIE=1` (mặc định), nếu không trình duyệt sẽ không lưu đăng nhập. Khi đã có tên miền và HTTPS (ví dụ qua Caddy hoặc Nginx), đặt `INSECURE_COOKIE=0`.

**Sao lưu dữ liệu thực nghiệm:** ngoài CSV tải ở trang Kết quả, nên sao lưu CSDL sau mỗi buổi:
`docker compose exec db pg_dump -U physics physics_lab > backup-$(date +%F).sql`

## Tài khoản và vai trò

- **Quản trị** (tạo bằng seed): toàn quyền, quản lí tài khoản tại `/teacher/accounts`.
- **Giáo viên**: quản lí lớp của mình, xem kết quả, thẩm định.
- **Thẩm định**: chỉ dùng `/review`.
- **Học sinh**: không có tài khoản, chỉ có mã do giáo viên sinh ra.

## Thêm hoặc sửa mô phỏng

1. Tạo `shared/sims/<id>.js` theo kiểu `shared/sims/types.ts`, lấy một file có sẵn làm mẫu (ví dụ `free-fall.js`). Các phần chính: `init/step/draw`, `controls`, `readouts`, `describe`, `ideas`, `vocab`, `quiz`, và tuỳ chọn `poe` và `verify`.
2. Đăng kí trong `shared/sims/index.ts` và gắn với bài SGK trong `shared/content/curriculum.ts` (đúng khối lớp).
3. Viết cảnh 3D trong `frontend/src/sims3d/` (hàm `(k, s, p) => { camera, update, hud }`, chỉ đọc trạng thái, không tính lại vật lí) và đăng kí trong `frontend/src/sims3d/index.ts`. Thiếu cảnh 3D thì mô phỏng tự hiển thị 2D.
4. Thêm các trường hợp `verify` (đại lượng mô phỏng ↔ công thức), rồi chạy `npm run verify -w shared`. Trang `/verify` tự cập nhật.

## Lưu ý trước khi thực nghiệm

- Danh mục bài lớp 11, 12 và KHTN 9 trong `shared/content/curriculum.ts` cần giáo viên đối chiếu lại với SGK đang dùng.
- Đề kiểm tra trong `shared/content/assessment.ts` là **bản nháp**: tổ Vật lí và tổ Tiếng Anh cần duyệt từng câu (đáp án, độ khó, tính tương đương giữa đề A và B) trước khi dùng thật.
- Không ghi họ tên học sinh vào hệ thống. Bảng đối chiếu mã ↔ học sinh (nếu cần) do giáo viên giữ trên giấy.
