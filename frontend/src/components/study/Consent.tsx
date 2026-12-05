'use client';
import { useState } from 'react';
import { postJSON } from '@/lib/browser';

export default function Consent({ code }: { code: string }) {
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="panel">
      <h2>Thông tin về hoạt động nghiên cứu</h2>
      <p>Em đang tham gia thử nghiệm trang web học Vật lí song ngữ của nhóm nghiên cứu khoa học Trường THPT Mông Dương.</p>
      <ul>
        <li>Hệ thống chỉ biết <b>mã {code}</b>, không lưu họ tên, email hay số điện thoại của em.</li>
        <li>Hệ thống ghi lại kết quả bài kiểm tra, phiếu khảo sát và thao tác trên mô phỏng (bấm chạy, đổi thông số, nghe từ vựng…) để đánh giá hiệu quả của trang web.</li>
        <li>Điểm bài kiểm tra trong thực nghiệm <b>không tính vào điểm học tập</b> của em.</li>
        <li>Kết quả chỉ được công bố dưới dạng thống kê chung, không chỉ ra cá nhân nào.</li>
        <li>Em có thể dừng tham gia bất cứ lúc nào bằng cách báo với giáo viên; dữ liệu của em sẽ bị xoá.</li>
      </ul>
      <label className="toggle"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> Em đã đọc và đồng ý tham gia (nhà trường và gia đình đã được thông báo).</label>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary" disabled={!agree || busy} onClick={async () => { setBusy(true); await postJSON('/api/consent', { consent: true }); window.location.reload(); }}>Tiếp tục</button>
      </div>
    </div>
  );
}
