'use client';
import { useState } from 'react';
import { B } from '@/components/common/Bi';
import { postJSON } from '@/lib/browser';

export default function LoginForms({ teacher }: { teacher: boolean }) {
  const [tab, setTab] = useState(teacher ? 'staff' : 'student');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>, url: string) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await postJSON<{ next: string }>(url, body);
    if (r.ok) window.location.href = r.data.next;
    else { setErr(r.data.error || 'Không đăng nhập được'); setBusy(false); }
  };
  return (
    <div className="panel login">
      <div className="tabs two" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'student'} onClick={() => setTab('student')}><B en="Student" vi="Học sinh" /></button>
        <button type="button" role="tab" aria-selected={tab === 'staff'} onClick={() => setTab('staff')}><B en="Teacher / reviewer" vi="Giáo viên / thẩm định" /></button>
      </div>
      {tab === 'student' ? (
        <form onSubmit={(e) => submit(e, '/api/auth/student')}>
          <p className="muted"><B inline={false} en="Enter the code on the card your teacher gave you. You do not need your name or email." vi="Nhập mã in trên phiếu giáo viên phát cho em. Không cần họ tên hay email." /></p>
          <label className="field"><span><B en="Student code" vi="Mã học sinh" /></span>
            <input name="code" required autoComplete="off" autoCapitalize="characters" placeholder="10A1-K7QD" className="code-input" /></label>
          <button className="btn primary wide" disabled={busy}><B en="Sign in" vi="Vào học" /></button>
        </form>
      ) : (
        <form onSubmit={(e) => submit(e, '/api/auth/staff')}>
          <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="username" /></label>
          <label className="field"><span><B en="Password" vi="Mật khẩu" /></span><input name="password" type="password" required autoComplete="current-password" /></label>
          <button className="btn primary wide" disabled={busy}><B en="Sign in" vi="Đăng nhập" /></button>
        </form>
      )}
      {err && <p className="form-err">{err}</p>}
    </div>
  );
}
