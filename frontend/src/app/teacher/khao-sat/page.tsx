import { load, requireStaff, type Jsonify } from '@/lib/api';
import type { RecruitSummary } from '@backend/routes/recruit.routes';
import { EraseContacts } from '@/components/recruit/EraseContacts';
export const metadata = { title: 'Kết quả khảo sát & đăng kí' };

const JOIN: Record<string, string> = { yes: 'Tham gia', maybe: 'Chưa chắc', no: 'Không' };
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) + '%' : '—');
const time = (s: string) => new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default async function RecruitResults() {
  await requireStaff();
  const s = await load<Jsonify<RecruitSummary>>('/teacher/recruits');
  const uniq = s.contacts.filter((c) => !c.duplicate);
  const classes = Object.entries(s.byClass).sort(([a], [b]) => a.localeCompare(b, 'vi', { numeric: true }));
  return (
    <>
      <div className="hero small">
        <h1>Khảo sát việc học Vật lí & đăng kí thực nghiệm</h1>
        <p>Link gửi học sinh: <a href="/khao-sat" target="_blank">{'/khao-sat'}</a> (không cần đăng nhập).</p>
      </div>

      <div className="kpis">
        <div className="kpi"><b>{s.total}</b><span>phiếu đã nhận</span></div>
        <div className="kpi"><b>{s.join.yes}</b><span>đồng ý tham gia</span></div>
        <div className="kpi"><b>{s.join.maybe}</b><span>chưa chắc</span></div>
        <div className="kpi"><b>{s.join.no}</b><span>không tham gia</span></div>
      </div>

      <section className="panel">
        <h3>Gợi ý chọn 10 bài thực nghiệm</h3>
        <p className="muted small">Máy đề xuất ★ 10 nội dung: ưu tiên nội dung ít nhất 70% học sinh <b>đã học</b>, xếp theo số em <b>thấy khó</b> + <b>muốn luyện tập thêm</b>; nếu chưa đủ 10 thì bù bằng nội dung nhiều em đã học nhất. Giáo viên xem lại và chốt.</p>
        <div className="table-wrap"><table className="table"><thead><tr><th>Đề xuất</th><th>Nội dung</th><th>Đã học</th><th>Thấy khó</th><th>Muốn luyện tập</th></tr></thead>
          <tbody>{s.topics.map((t) => (
            <tr key={t.topic} className={t.recommended ? 'rec' : ''}><td>{t.recommended ? '★' : ''}</td><td>{t.topic}{!t.learnedByMost && s.total > 0 && <span className="pill">dưới 70% đã học</span>}</td><td className="num">{t.studied} · {pct(t.studied, s.total)}</td><td className="num">{t.hardest} · {pct(t.hardest, s.total)}</td><td className="num">{t.practice} · {pct(t.practice, s.total)}</td></tr>
          ))}</tbody></table></div>
      </section>

      <section className="panel">
        <h3>Đăng kí theo lớp <span className="muted small">(đã bỏ phiếu trùng số điện thoại)</span></h3>
        {classes.length === 0 ? <p className="muted">Chưa có em nào đăng kí.</p> : (
          <table className="table"><thead><tr><th>Lớp</th><th>Tham gia</th><th>Chưa chắc</th><th>Cộng</th></tr></thead>
            <tbody>{classes.map(([k, v]) => <tr key={k}><td><b>{k}</b></td><td className="num">{v.yes}</td><td className="num">{v.maybe}</td><td className="num">{v.yes + v.maybe}</td></tr>)}
              <tr><td><b>Tổng</b></td><td className="num"><b>{uniq.filter((c) => c.join === 'yes').length}</b></td><td className="num"><b>{uniq.filter((c) => c.join === 'maybe').length}</b></td><td className="num"><b>{uniq.length}</b></td></tr></tbody></table>
        )}
      </section>

      <section className="panel">
        <h3>Danh sách đăng kí ({uniq.length} em)</h3>
        <p className="small"><a className="btn" href="/api/teacher/recruits.csv?kind=contacts">⬇ Tải danh sách (Excel/CSV)</a> <EraseContacts /></p>
        <div className="table-wrap"><table className="table"><thead><tr><th>#</th><th>Họ và tên</th><th>Lớp</th><th>SĐT</th><th>Tham gia</th><th>Buổi có thể</th><th>Thiết bị</th><th>Gửi lúc</th></tr></thead>
          <tbody>{s.contacts.map((c, i) => (
            <tr key={c.id} className={c.duplicate ? 'dup' : ''} title={c.duplicate ? 'Phiếu cũ, em này đã gửi lại phiếu mới hơn' : ''}>
              <td className="num">{i + 1}</td><td>{c.fullName}{c.duplicate && <span className="pill">trùng</span>}</td><td>{c.className}</td><td>{c.phone}</td>
              <td>{JOIN[c.join]}</td><td className="small">{c.sessions.join(', ')}</td><td className="small">{c.device.join(', ')}</td><td className="small">{time(c.createdAt)}</td>
            </tr>))}</tbody></table></div>
      </section>

      <section className="panel">
        <h3>Kết quả khảo sát ({s.total} phiếu)</h3>
        <p className="small"><a className="btn" href="/api/teacher/recruits.csv?kind=answers">⬇ Tải câu trả lời (ẩn danh, không có họ tên/SĐT)</a></p>
        {s.items.map((it, k) => (
          <div key={it.id} className="rs-item">
            <b>{k + 1}. {it.q}</b>
            {'counts' in it && it.counts ? (
              <ul className="rs-bars">{it.counts.map((c) => (
                <li key={c.option}><span className="rs-lab">{c.option}</span><span className="rs-bar"><i style={{ width: pct(c.n, s.total) }} /></span><span className="rs-n">{c.n} · {pct(c.n, s.total)}</span></li>
              ))}</ul>
            ) : (
              <ul className="quotes">{('texts' in it ? it.texts : [])?.map((t, j) => <li key={j}>{t}</li>)}{!('texts' in it && it.texts?.length) && <li className="muted">Chưa có câu trả lời.</li>}</ul>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
