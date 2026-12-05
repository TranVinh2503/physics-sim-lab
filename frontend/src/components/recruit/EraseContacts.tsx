'use client';
/* Xoá họ tên / SĐT / email của mọi phiếu (sau khi kết thúc thực nghiệm). Câu trả lời ẩn danh được giữ. */
import { useState } from 'react';
import { postJSON } from '@/lib/browser';

export function EraseContacts() {
  const [msg, setMsg] = useState('');
  const go = async () => {
    if (!confirm('Xoá họ tên, số điện thoại, email của TẤT CẢ phiếu? Không khôi phục được. Câu trả lời khảo sát (ẩn danh) vẫn được giữ.')) return;
    const r = await postJSON<{ erased: number }>('/api/teacher/recruits/erase-contacts', {});
    setMsg(r.ok ? `Đã xoá thông tin liên hệ của ${r.data.erased} phiếu.` : r.data.error || 'Không xoá được');
    if (r.ok) setTimeout(() => location.reload(), 800);
  };
  return <span><button type="button" className="btn" onClick={go}>🗑 Xoá thông tin liên hệ</button> {msg && <span className="muted small">{msg}</span>}</span>;
}
