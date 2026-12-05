import Link from 'next/link';
import { load, type Jsonify } from '@/lib/api';
import type { ClassDetail } from '@backend/services/teacher';
import { sims } from '@bpl/shared/sims';
import { FORMS } from '@bpl/shared/content/assessment';
import AutoRefresh from '@/components/teacher/AutoRefresh';

export const metadata = { title: 'Điều khiển lớp' };

export default async function ClassPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; made?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { classroom: c, students } = await load<Jsonify<ClassDetail>>(`/teacher/classes/${id}`);
  const poeSims = sims.filter((s) => s.poe);
  const tick = (b: boolean) => (b ? '✅' : '·');
  const count = (f: (s: (typeof students)[number]) => boolean) => students.filter(f).length;
  return (
    <>
      <AutoRefresh seconds={20} />
      <div className="hero small">
        <h1>Lớp {c.name}</h1>
        <p><Link href={`/teacher/class/${id}/results`}>📊 Xem kết quả phân tích</Link> · <Link href={`/teacher/class/${id}/codes`}>🖨 In phiếu mã học sinh</Link> · <a href={`/api/teacher/export?classId=${id}&kind=students`}>⬇ CSV tổng hợp</a></p>
      </div>
      {sp.saved && <p className="flash">Đã lưu cài đặt.</p>}
      {sp.made && <p className="flash">Đã tạo {sp.made} mã học sinh.</p>}

      <div className="grid2">
        <section className="panel">
          <h3>Điều khiển buổi thực nghiệm</h3>
          <form method="post" action={`/api/teacher/classes/${id}`} className="stack">
            <input type="hidden" name="name" value={c.name} />
            <label className="switch"><input type="checkbox" name="openPre" defaultChecked={c.openPre} /> <span><b>Bước 1–2.</b> Mở khảo sát đầu vào + kiểm tra trước (đề <select name="formPre" defaultValue={c.formPre}>{Object.keys(FORMS).map((f) => <option key={f}>{f}</option>)}</select>)</span></label>
            <label className="switch"><input type="checkbox" name="openLearn" defaultChecked={c.openLearn} /> <span><b>Bước 3.</b> Mở học mô phỏng + POE (học sinh phải làm xong kiểm tra trước)</span></label>
            <label className="switch"><input type="checkbox" name="openPost" defaultChecked={c.openPost} /> <span><b>Bước 4–5.</b> Mở kiểm tra sau (đề <select name="formPost" defaultValue={c.formPost}>{Object.keys(FORMS).map((f) => <option key={f}>{f}</option>)}</select>) + khảo sát cuối</span></label>
            <label className="switch"><input type="checkbox" name="openDelayed" defaultChecked={c.openDelayed} /> <span><b>Bước 6.</b> Mở kiểm tra ghi nhớ sau 3–7 ngày (đề <select name="formDelayed" defaultValue={c.formDelayed}>{Object.keys(FORMS).map((f) => <option key={f}>{f}</option>)}</select>)</span></label>
            <fieldset className="checks"><legend>Mô phỏng dùng cho nhiệm vụ POE</legend>
              {poeSims.map((s) => <label key={s.id}><input type="checkbox" name="poeSims" value={s.id} defaultChecked={c.poeSims.includes(s.id)} /> {s.title.vi}</label>)}
            </fieldset>
            <button className="btn primary">Lưu</button>
          </form>
          <p className="muted small">Khuyến nghị: đề trước = A, đề sau = B, đề ghi nhớ = A (hai đề tương đương, tránh học sinh nhớ đáp án).</p>
        </section>

        <section className="panel">
          <h3>Tiến độ ({students.length} học sinh)</h3>
          <div className="kpis small">
            <div className="kpi"><b>{count((s) => s.consent)}</b><span>đã đồng ý</span></div>
            <div className="kpi"><b>{count((s) => s.tests.some((t) => t.phase === 'PRE'))}</b><span>xong KT trước</span></div>
            <div className="kpi"><b>{count((s) => c.poeSims.every((p) => s.poe.some((x) => x.simId === p)))}</b><span>xong POE</span></div>
            <div className="kpi"><b>{count((s) => s.tests.some((t) => t.phase === 'POST'))}</b><span>xong KT sau</span></div>
          </div>
          <form method="post" action={`/api/teacher/classes/${id}/students`} className="row">
            <input type="number" name="count" min={1} max={60} defaultValue={students.length ? 5 : 35} style={{ width: 90 }} />
            <button className="btn">Tạo thêm mã học sinh</button>
          </form>
          <p className="muted small">Trang tự làm mới mỗi 20 giây trong buổi thực nghiệm.</p>
        </section>
      </div>

      <section className="panel">
        <div className="table-wrap"><table className="table compact">
          <thead><tr><th>Mã</th><th>Đồng ý</th><th>KS đầu</th><th>KT trước</th>{c.poeSims.map((p) => <th key={p} title={p}>POE {p}</th>)}<th>KT sau</th><th>KS cuối</th><th>KT ghi nhớ</th><th>Sự kiện</th><th></th></tr></thead>
          <tbody>{students.map((s) => (
            <tr key={s.id}>
              <td><code>{s.code}</code></td><td>{tick(s.consent)}</td><td>{tick(s.surveys.some((x) => x.surveyId === 'attitude-pre'))}</td>
              <td>{tick(s.tests.some((t) => t.phase === 'PRE'))}</td>
              {c.poeSims.map((p) => <td key={p}>{tick(s.poe.some((x) => x.simId === p))}</td>)}
              <td>{tick(s.tests.some((t) => t.phase === 'POST'))}</td><td>{tick(s.surveys.some((x) => x.surveyId === 'experience'))}</td>
              <td>{tick(s.tests.some((t) => t.phase === 'DELAYED'))}</td><td className="num">{s._count.events}</td>
              <td><form method="post" action={`/api/teacher/classes/${id}/students`}><input type="hidden" name="delete" value={s.id} /><button className="linkbtn danger" title="Xoá mã và toàn bộ dữ liệu của học sinh này (khi học sinh rút khỏi nghiên cứu)">Xoá</button></form></td>
            </tr>
          ))}</tbody>
        </table></div>
      </section>

      <details className="panel danger-zone"><summary>Xoá lớp</summary>
        <form method="post" action={`/api/teacher/classes/${id}`}><input type="hidden" name="_action" value="delete" /><p>Xoá lớp sẽ xoá toàn bộ mã học sinh và dữ liệu thực nghiệm của lớp. Hãy xuất CSV trước.</p><button className="btn danger">Xoá vĩnh viễn lớp {c.name}</button></form>
      </details>
    </>
  );
}
