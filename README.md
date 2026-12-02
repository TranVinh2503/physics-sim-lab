# Vật lí Song ngữ · Bilingual Physics Lab

**Trường THPT Mông Dương – Quảng Ninh**

Hệ thống học Vật lí qua mô phỏng tương tác, song ngữ Việt – Anh. Học sinh vừa làm thí nghiệm ảo vừa học thuật ngữ và câu tiếng Anh chuyên ngành.

Đây là **web tĩnh thuần**: HTML + CSS + JavaScript, không có backend, không database, không cần đăng nhập, không có bước build. Mở `index.html` bằng trình duyệt là chạy được, kể cả khi không có mạng.

## Có gì trong bản này

| Mô phỏng | Lớp | Chủ đề |
|---|---|---|
| Chuyển động ném (Projectile motion) | 10 | Cơ học |
| Định luật II Newton (Newton's second law) | 10 | Cơ học |
| Con lắc đơn (Simple pendulum) | 11 | Dao động & sóng |
| Sóng trên sợi dây (Waves on a string) | 11 | Dao động & sóng |
| Định luật Ohm cho toàn mạch | 11 | Điện học |
| Khúc xạ ánh sáng (Refraction of light) | 9 (KHTN) | Quang học |
| Khí lí tưởng: p, V, T (Ideal gas) | 12 | Nhiệt học |

Mỗi mô phỏng có:

- **Hình mô phỏng tương tác**: chạy, tạm dừng, làm lại, chỉnh tốc độ (×0.25 đến ×2), toàn màn hình. Riêng bài khúc xạ kéo được tia sáng, bài khí lí tưởng kéo được pít-tông.
- **"Điều gì đang xảy ra?"**: lời giải thích bằng tiếng Anh và tiếng Việt, cập nhật theo đúng trạng thái đang diễn ra. Bấm 🔊 để nghe câu tiếng Anh.
- **Bảng số liệu** đo trực tiếp từ mô phỏng.
- **4 tab bên phải**: Điều chỉnh · Kiến thức (công thức) · Từ vựng (10 từ, có phiên âm IPA, phát âm, câu ví dụ) · Câu hỏi (4 câu, có giải thích).
- **3 chế độ ngôn ngữ**: VI · VI + EN · EN, chuyển ở góc trên bên phải, trình duyệt sẽ nhớ lựa chọn.

Trang **Từ vựng** (`glossary.html`) gom toàn bộ 70 thuật ngữ, có ô tìm kiếm, lọc theo chủ đề và chế độ tự kiểm tra (ẩn nghĩa tiếng Việt, bấm vào thẻ để xem).

Điểm câu hỏi được lưu trong trình duyệt (localStorage) và hiện dấu ✓ trên trang danh mục. Chưa có tài khoản nên điểm không đồng bộ giữa các máy.

Phát âm dùng giọng đọc có sẵn của trình duyệt (Web Speech API), không gọi dịch vụ ngoài. Chrome, Edge và Safari đều hỗ trợ.

## Chạy thử trên máy

Mở thẳng `index.html` bằng trình duyệt là được. Nếu muốn chạy qua localhost:

```bash
cd physics-sim-lab
python3 -m http.server 8000
# mở http://localhost:8000
```

## Đưa lên mạng cho khách xem (miễn phí, không cần server)

Chọn **một** trong các cách dưới đây.

**1. Netlify Drop (nhanh nhất, khoảng 1 phút)**
Vào https://app.netlify.com/drop, đăng ký tài khoản miễn phí, rồi kéo thả cả thư mục `physics-sim-lab` vào trang. Netlify sẽ cấp ngay một link dạng `https://ten-gi-do.netlify.app`, có thể đổi tên trong Site settings.

**2. GitLab Pages** (nếu `git.bitsness.vn` đã bật Pages)
Repo đã có sẵn file `.gitlab-ci.yml`. Đẩy code lên nhánh `main`, đợi pipeline chạy xong, rồi xem link trong *Deploy → Pages*.

**3. GitHub Pages**
Đẩy repo lên GitHub, vào *Settings → Pages*, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`. Repo đã có file `.nojekyll`.

**4. Cloudflare Pages / Vercel**
Tạo project mới từ repo hoặc tải thư mục lên. Không cần lệnh build, thư mục xuất bản là thư mục gốc.

## Cấu trúc thư mục

```
index.html          trang danh mục mô phỏng
sim.html            trang xem một mô phỏng (sim.html?id=projectile)
glossary.html       trang từ vựng
assets/             logo nhà trường, favicon
css/style.css       giao diện
js/core.js          lõi: chế độ ngôn ngữ, phát âm, lưu tiến độ, hàm vẽ
js/pages.js         dựng 3 trang
js/sims/*.js        mỗi file là một mô phỏng (vật lí + nội dung song ngữ)
```

## Thêm một mô phỏng mới

1. Sao chép một file trong `js/sims/`, ví dụ `pendulum.js`, rồi đổi `id`.
2. Khai báo các phần sau:
   - `title`, `summary`: mỗi mục có cả `{ en, vi }`.
   - `controls`: thanh trượt `slider`, nhóm lựa chọn `choice` hoặc ô tích `check`.
   - Các hàm `init`, `step`, `draw`, `readouts`, `describe`.
   - `ideas`, `vocab`, `quiz`.
3. Thêm một dòng `<script src="js/sims/ten-file.js"></script>` vào cả 3 file HTML, đặt trước `js/pages.js`.

Tất cả nội dung đều là dữ liệu viết thẳng trong file JS (không tải JSON). Nhờ vậy trang vẫn chạy được khi mở trực tiếp từ ổ đĩa.

## Hướng phát triển tiếp

- Tài khoản giáo viên/học sinh, lưu điểm lên máy chủ, giao bài theo lớp.
- Thêm mô phỏng: cảm ứng điện từ, giao thoa sóng, mạch RLC, phóng xạ…
- Ghi âm học sinh đọc câu tiếng Anh và chấm phát âm.
