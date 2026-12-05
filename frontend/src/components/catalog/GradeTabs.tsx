'use client';
/* Thanh tab chọn khối lớp (trang Mô phỏng, trang Từ vựng). Nội dung từng khối do trang (server) dựng sẵn; ở đây chỉ ẩn/hiện.
   Nhớ khối đang chọn qua địa chỉ (#lop-11) để gửi link cho học sinh. */
import { useEffect, useState, type ReactNode } from 'react';

export function GradeTabs({ tabs }: { tabs: { key: string; label: ReactNode; count: ReactNode; content: ReactNode }[] }) {
  const [cur, setCur] = useState(tabs[0].key);
  useEffect(() => {
    const pick = () => {
      /* #lop-11 → khối 11; #ch-11-2 (nhảy tới chương) → cũng mở khối 11 */
      const m = location.hash.match(/^#(?:lop|ch)-(\d+)/);
      if (m && tabs.some((t) => t.key === m[1])) setCur(m[1]);
    };
    pick();
    window.addEventListener('hashchange', pick);
    return () => window.removeEventListener('hashchange', pick);
  }, [tabs]);
  const choose = (k: string) => { setCur(k); history.replaceState(null, '', '#lop-' + k); };
  return (
    <>
      <div className="grade-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={cur === t.key} className={t.key === '9' ? 'gt-extra' : ''} onClick={() => choose(t.key)}>
            <b>{t.label}</b><span>{t.count}</span>
          </button>
        ))}
      </div>
      {tabs.map((t) => <div key={t.key} role="tabpanel" hidden={cur !== t.key}>{t.content}</div>)}
    </>
  );
}
