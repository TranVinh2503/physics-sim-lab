import Link from 'next/link';
import { load, requireStaff, type Jsonify } from '@/lib/api';
import type { ClassList } from '@backend/services/teacher';
export const metadata = { title: 'Giáo viên' };

export default async function TeacherHome() {
  const u = await requireStaff();
  const classes = await load<Jsonify<ClassList>>('/teacher/classes');
  return (
    <>
      <div className="hero small"><h1>Xin chào, {u.name}</h1><p>Tạo lớp, cấp mã học sinh, mở từng bước trong buổi thực nghiệm và xem kết quả phân tích.</p></div>
      <div className="grid2">
        <section className="panel">
          <h3>Lớp của tôi</h3>
          {classes.length ? (
            <table className="table"><thead><tr><th>Lớp</th><th>Học sinh</th>{u.role === 'ADMIN' && <th>Giáo viên</th>}<th></th></tr></thead>
              <tbody>{classes.map((c) => (
                <tr key={c.id}><td><b>{c.name}</b> <span className="muted">(khối {c.grade})</span></td><td>{c._count.students}</td>{u.role === 'ADMIN' && <td>{c.teacher.name}</td>}
                  <td className="right"><Link href={`/teacher/class/${c.id}`}>Điều khiển</Link> · <Link href={`/teacher/class/${c.id}/results`}>Kết quả</Link></td></tr>
              ))}</tbody></table>
          ) : <p className="muted">Chưa có lớp nào.</p>}
        </section>
        <section className="panel">
          <h3>Tạo lớp mới</h3>
          <form method="post" action="/api/teacher/classes" className="stack">
            <label className="field"><span>Tên lớp (dùng làm tiền tố mã học sinh)</span><input name="name" required maxLength={40} placeholder="10A1" /></label>
            <label className="field"><span>Khối</span><select name="grade" defaultValue="10">{[10, 11, 12].map((g) => <option key={g}>{g}</option>)}</select></label>
            <button className="btn primary">Tạo lớp</button>
          </form>
          <p className="muted small">Gợi ý: tạo riêng một lớp &ldquo;THU&rdquo; để nhóm nghiên cứu tự chạy thử toàn bộ quy trình trước buổi thực nghiệm.</p>
        </section>
      </div>
    </>
  );
}
