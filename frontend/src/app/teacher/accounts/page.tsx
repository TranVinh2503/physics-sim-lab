import { load, requireStaff, type Jsonify } from '@/lib/api';
import type { UserList } from '@backend/services/teacher';
export const metadata = { title: 'Tài khoản' };
const ROLE = { ADMIN: 'Quản trị', TEACHER: 'Giáo viên', REVIEWER: 'Người thẩm định' };
const ERR: Record<string, string> = { invalid: 'Thông tin chưa hợp lệ (email đúng định dạng, mật khẩu ≥ 8 kí tự).', self: 'Không thể tự xoá tài khoản đang dùng.', hasclasses: 'Tài khoản còn lớp học, hãy xoá hoặc chuyển lớp trước.' };

export default async function Accounts({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireStaff(['ADMIN']);
  const sp = await searchParams;
  const users = await load<Jsonify<UserList>>('/admin/users');
  return (
    <>
      <div className="hero small"><h1>Tài khoản giáo viên và người thẩm định</h1><p>Người thẩm định (giáo viên Vật lí, tiếng Anh, chuyên gia) chỉ vào được phiếu thẩm định, không xem được dữ liệu học sinh.</p></div>
      {sp.ok && <p className="flash">Đã cập nhật.</p>}
      {sp.err && <p className="form-err">{ERR[sp.err] || 'Có lỗi.'}</p>}
      <div className="grid2">
        <section className="panel">
          <table className="table"><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th></th></tr></thead>
            <tbody>{users.map((x) => (
              <tr key={x.id}><td>{x.name}{x.subject && <span className="muted"> · {x.subject}</span>}</td><td>{x.email}</td><td>{ROLE[x.role]}</td>
                <td><form method="post" action="/api/admin/users"><input type="hidden" name="delete" value={x.id} /><button className="linkbtn danger">Xoá</button></form></td></tr>
            ))}</tbody></table>
        </section>
        <section className="panel">
          <h3>Thêm / đặt lại mật khẩu</h3>
          <form method="post" action="/api/admin/users" className="stack">
            <label className="field"><span>Họ tên</span><input name="name" required /></label>
            <label className="field"><span>Email</span><input name="email" type="email" required /></label>
            <label className="field"><span>Mật khẩu (≥ 8 kí tự)</span><input name="password" type="password" minLength={8} required /></label>
            <label className="field"><span>Vai trò</span><select name="role" defaultValue="REVIEWER"><option value="TEACHER">Giáo viên</option><option value="REVIEWER">Người thẩm định</option><option value="ADMIN">Quản trị</option></select></label>
            <label className="field"><span>Chuyên môn (Vật lí, Tiếng Anh…)</span><input name="subject" /></label>
            <button className="btn primary">Lưu</button>
          </form>
        </section>
      </div>
    </>
  );
}
