import Link from 'next/link';
import { load, type Jsonify } from '@/lib/api';
import type { Analysis } from '@backend/services/research';
import { fmt, fmtP, hakeLevel, effectLevel, susGrade, type PairedResult } from '@bpl/shared/stats';
import { PrePostChart } from '@/components/teacher/PrePostChart';

export const metadata = { title: 'Kết quả thực nghiệm' };

function PairedRow({ name, r, g, w }: { name: string; r: PairedResult | null; g: number; w: { z: number; p: number; n: number } }) {
  if (!r) return <tr><td>{name}</td><td colSpan={9} className="muted">Chưa đủ dữ liệu ghép cặp (cần ≥ 2 học sinh làm cả hai bài)</td></tr>;
  return (
    <tr>
      <td><b>{name}</b></td>
      <td className="num">{fmt(r.meanPre, 1)} ({fmt(r.sdPre, 1)})</td>
      <td className="num">{fmt(r.meanPost, 1)} ({fmt(r.sdPost, 1)})</td>
      <td className="num">{fmt(r.meanDiff, 1)} [{fmt(r.ciLow, 1)}; {fmt(r.ciHigh, 1)}]</td>
      <td className="num">t({r.df}) = {fmt(r.t, 2)}</td><td className="num">{fmtP(r.p)}</td>
      <td className="num">{fmtP(w.p)}</td>
      <td className="num">{fmt(r.dz, 2)} <span className="muted">({effectLevel(r.dz)})</span></td>
      <td className="num">{fmt(g, 2)} <span className="muted">({hakeLevel(g)})</span></td>
    </tr>
  );
}

export default async function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { classroom: c, analysis: a } = await load<{ classroom: { name: string }; analysis: Jsonify<Analysis> }>(`/teacher/classes/${id}/results`);
  const exp = (k: string) => `/api/teacher/export?classId=${id}&kind=${k}`;
  return (
    <>
      <div className="hero small">
        <h1>Kết quả thực nghiệm · lớp {c.name}</h1>
        <p>Thiết kế một nhóm kiểm tra trước – sau, kết hợp nhiệm vụ POE. Chỉ tính học sinh đã đồng ý tham gia. <Link href={`/teacher/class/${id}`}>← Điều khiển lớp</Link></p>
        <p className="row wrap-row">
          {[['students', 'Tổng hợp theo học sinh'], ['tests', 'Bài kiểm tra (từng câu)'], ['poe', 'POE'], ['surveys', 'Khảo sát'], ['events', 'Nhật ký thao tác'], ['reviews', 'Thẩm định']].map(([k, l]) => <a key={k} className="btn small" href={exp(k)}>⬇ {l} (CSV)</a>)}
        </p>
      </div>

      <div className="kpis">
        <div className="kpi"><b>{a.n}</b><span>học sinh đồng ý</span></div>
        <div className="kpi"><b>{a.nPaired}</b><span>có đủ trước – sau</span></div>
        <div className="kpi"><b>{a.poeAll.n}</b><span>lượt POE</span></div>
        <div className="kpi"><b>{a.sus.n ? fmt(a.sus.mean, 1) : '—'}</b><span>điểm SUS trung bình</span></div>
      </div>

      <section className="panel">
        <h3>1. Kiến thức Vật lí và tiếng Anh: trước – sau (RQ2, RQ3)</h3>
        <PrePostChart title="Điểm trung bình (% đúng) – học sinh có đủ hai bài" rows={[
          { label: 'Vật lí', pre: a.physics.t?.meanPre ?? NaN, post: a.physics.t?.meanPost ?? NaN },
          { label: 'Tiếng Anh', pre: a.english.t?.meanPre ?? NaN, post: a.english.t?.meanPost ?? NaN },
          { label: 'Tổng', pre: a.total.t?.meanPre ?? NaN, post: a.total.t?.meanPost ?? NaN },
        ]} />
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Phần</th><th>Trước M (SD)</th><th>Sau M (SD)</th><th>Chênh lệch [KTC 95%]</th><th>t ghép cặp</th><th>p</th><th>p Wilcoxon</th><th>Cohen d<sub>z</sub></th><th>Hake ⟨g⟩</th></tr></thead>
          <tbody>
            <PairedRow name="Vật lí (%)" r={a.physics.t} g={a.physics.g} w={a.physics.w} />
            <PairedRow name="Tiếng Anh (%)" r={a.english.t} g={a.english.g} w={a.english.w} />
            <PairedRow name="Tổng (%)" r={a.total.t} g={a.total.g} w={a.total.w} />
          </tbody>
        </table></div>
        <p className="muted small">Đọc kết quả: p &lt; 0,05 → chênh lệch có ý nghĩa thống kê. Cohen d: 0,2 nhỏ · 0,5 trung bình · 0,8 lớn. Hake ⟨g⟩ = (sau − trước)/(100 − trước): &lt; 0,3 thấp · 0,3–0,7 trung bình · ≥ 0,7 cao. Với n nhỏ hoặc phân phối lệch, báo cáo thêm p Wilcoxon. Thiết kế một nhóm không có đối chứng nên không kết luận nhân quả tuyệt đối.</p>
        {a.retention.n > 1 && <p>Kiểm tra ghi nhớ (n = {a.retention.n}): Vật lí sau → ghi nhớ thay đổi {fmt(a.retention.physics?.meanDiff ?? NaN, 1)} điểm % (p = {fmtP(a.retention.physics?.p ?? NaN)}); tiếng Anh {fmt(a.retention.english?.meanDiff ?? NaN, 1)} (p = {fmtP(a.retention.english?.p ?? NaN)}).</p>}
      </section>

      <section className="panel">
        <h3>2. Theo chủ đề (câu Vật lí)</h3>
        <PrePostChart title="Tỉ lệ trả lời đúng theo chủ đề" rows={a.byTopic.map((t) => ({ label: t.title, pre: t.pre, post: t.post }))} />
        <table className="table"><thead><tr><th>Chủ đề</th><th>Trước</th><th>Sau</th><th>Thay đổi</th></tr></thead>
          <tbody>{a.byTopic.map((t) => <tr key={t.topic}><td>{t.title}</td><td className="num">{fmt(t.pre, 0)}%</td><td className="num">{fmt(t.post, 0)}%</td><td className="num">{fmt(t.post - t.pre, 0)}</td></tr>)}</tbody></table>
      </section>

      <section className="panel">
        <h3>3. Thay đổi nhận thức qua POE (Dự đoán – Quan sát – Giải thích) (RQ2)</h3>
        <PrePostChart title="Tỉ lệ trả lời đúng: lúc dự đoán và sau khi quan sát mô phỏng" preLabel="Dự đoán" postLabel="Sau quan sát" rows={a.poe.map((p) => ({ label: p.title, pre: p.before, post: p.after }))} />
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Mô phỏng</th><th>n</th><th>Đúng khi dự đoán</th><th>Đúng sau quan sát</th><th>Sai→Đúng</th><th>Đúng→Sai</th><th>Sai→Sai</th><th>Tỉ lệ chuyển đổi*</th><th>McNemar p</th><th>Tình huống mới</th><th>Tự tin trước→sau</th><th>Số lần chạy TB</th></tr></thead>
          <tbody>
            {a.poe.map((p) => (
              <tr key={p.simId}><td>{p.title}</td><td className="num">{p.n}</td><td className="num">{fmt(p.before, 0)}%</td><td className="num">{fmt(p.after, 0)}%</td>
                <td className="num">{p.wr}</td><td className="num">{p.rw}</td><td className="num">{p.ww}</td><td className="num">{fmt(p.conversion, 0)}%</td>
                <td className="num">{fmtP(p.p)}</td><td className="num">{fmt(p.transfer, 0)}%</td><td className="num">{fmt(p.confBefore, 1)} → {fmt(p.confAfter, 1)}</td><td className="num">{fmt(p.runs, 1)}</td></tr>
            ))}
            <tr className="total"><td>Tất cả</td><td className="num">{a.poeAll.n}</td><td className="num">{fmt(a.poeAll.before, 0)}%</td><td className="num">{fmt(a.poeAll.after, 0)}%</td><td className="num">{a.poeAll.wr}</td><td className="num">{a.poeAll.rw}</td><td className="num">{a.poeAll.ww}</td><td className="num">{fmt(a.poeAll.conversion, 0)}%</td><td className="num">{fmtP(a.poeAll.p)}</td><td className="num">{fmt(a.poeAll.transfer, 0)}%</td><td></td><td></td></tr>
          </tbody>
        </table></div>
        <p className="muted small">* Tỉ lệ chuyển đổi = số học sinh dự đoán sai nhưng trả lời đúng sau quan sát ÷ số học sinh dự đoán sai. Kiểm định McNemar so sánh số ca Sai→Đúng với Đúng→Sai. &ldquo;Tình huống mới&rdquo; cho biết học sinh có vận dụng được sang bối cảnh khác hay chỉ nhớ kết quả mô phỏng.</p>
        <details><summary>Đọc lời giải thích của học sinh (dùng cho phân tích định tính)</summary>
          {a.poe.map((p) => (
            <div key={p.simId}><h4>{p.title}</h4><ul className="quotes">{p.explanations.map((e, i) => (
              <li key={i}><span className="pill">{e.correctBefore ? 'Đ' : 'S'}→{e.correctAfter ? 'Đ' : 'S'}</span> {e.text}{e.reason && <span className="muted"> (lí do dự đoán: {e.reason})</span>}</li>
            ))}</ul></div>
          ))}
        </details>
      </section>

      <section className="panel">
        <h3>4. Thái độ, hứng thú (khảo sát Likert 1–5, trước – sau) (RQ4)</h3>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Thang đo</th><th>Số câu</th><th>Cronbach α (trước)</th><th>Trước M</th><th>Sau M</th><th>Chênh lệch</th><th>p</th><th>d<sub>z</sub></th></tr></thead>
          <tbody>{a.constructs.map((k) => (
            <tr key={k.construct}><td>{k.label}</td><td className="num">{k.items}</td><td className="num">{fmt(k.alpha, 2)}</td><td className="num">{fmt(k.preMean, 2)}</td><td className="num">{fmt(k.postMean, 2)}</td>
              <td className="num">{fmt(k.t?.meanDiff ?? NaN, 2)}</td><td className="num">{fmtP(k.t?.p ?? NaN)}</td><td className="num">{fmt(k.t?.dz ?? NaN, 2)}</td></tr>
          ))}</tbody>
        </table></div>
        <p className="muted small">Câu &ldquo;rào cản ngôn ngữ&rdquo; đã được đảo chiều (điểm cao = ít rào cản). Cronbach α ≥ 0,7 là chấp nhận được; với thang đo chỉ 2 câu, α thường thấp, nên báo cáo từng câu. Khảo sát là minh chứng bổ trợ, không thay thế điểm kiểm tra.</p>
      </section>

      <section className="panel">
        <h3>5. Khả năng sử dụng và đánh giá sản phẩm (RQ5)</h3>
        <p>SUS: <b>{fmt(a.sus.mean, 1)}</b> (SD {fmt(a.sus.sd, 1)}, n = {a.sus.n}) → xếp loại <b>{susGrade(a.sus.mean)}</b>. Mốc tham chiếu: 68 là trung bình của các phần mềm.</p>
        <table className="table"><thead><tr><th>Nhận định</th><th>M</th><th>SD</th><th>% đồng ý (4–5)</th></tr></thead>
          <tbody>{a.product.map((p) => <tr key={p.id}><td>{p.text}</td><td className="num">{fmt(p.mean, 2)}</td><td className="num">{fmt(p.sd, 2)}</td><td className="num">{fmt(p.agree, 0)}%</td></tr>)}</tbody></table>
        <details><summary>Câu trả lời mở</summary>
          {a.openAnswers.map((o) => <div key={o.id}><h4>{o.text}</h4><ul className="quotes">{o.answers.map((t, i) => <li key={i}>{t}</li>)}</ul></div>)}
        </details>
      </section>

      <section className="panel">
        <h3>6. Hành vi học tập (dữ liệu tự động)</h3>
        <div className="table-wrap"><table className="table compact">
          <thead><tr><th>Mã</th><th>Phút học</th><th>Mô phỏng đã mở</th><th>Lần chạy</th><th>Đổi thông số</th><th>Đổi ngôn ngữ</th><th>Nghe phát âm</th><th>Phút tiếp xúc tiếng Anh</th><th>Câu hỏi</th><th>POE</th><th>Δ Vật lí</th><th>Δ Tiếng Anh</th></tr></thead>
          <tbody>{a.perStudent.map(({ s, e, gain, gainEn, poeDone, poeConverted }) => (
            <tr key={s.id}><td><code>{s.code}</code></td><td className="num">{fmt(e.minutes || 0, 1)}</td><td className="num">{e.simsOpened || 0}</td><td className="num">{e.sim_run || 0}</td><td className="num">{e.param_change || 0}</td>
              <td className="num">{e.lang_switch || 0}</td><td className="num">{e.speak || 0}</td><td className="num">{fmt(e.minEnglishExposure || 0, 1)}</td><td className="num">{e.quiz_submit || 0}</td><td className="num">{poeDone} ({poeConverted} S→Đ)</td>
              <td className="num">{fmt(gain, 0)}</td><td className="num">{fmt(gainEn, 0)}</td></tr>
          ))}</tbody>
        </table></div>
        <h4>Tương quan (tham khảo, không chứng minh nhân quả)</h4>
        <table className="table"><tbody>
          {[['Số lần chạy mô phỏng ↔ mức tăng điểm Vật lí', a.corr.runsVsGain], ['Thời gian học ↔ mức tăng điểm Vật lí', a.corr.minutesVsGain], ['Số lần nghe phát âm ↔ mức tăng điểm tiếng Anh', a.corr.speakVsEnglishGain], ['Thời gian ở chế độ có tiếng Anh ↔ mức tăng điểm tiếng Anh', a.corr.englishExposureVsEnglishGain]].map(([l, r]) => {
            const x = r as { r: number; p: number; n: number };
            return <tr key={l as string}><td>{l as string}</td><td className="num">r = {fmt(x.r, 2)}</td><td className="num">p = {fmtP(x.p)}</td><td className="num">n = {x.n}</td></tr>;
          })}
        </tbody></table>
      </section>

      <section className="panel">
        <h3>7. Chất lượng bộ đề (độ tin cậy, độ khó, độ phân biệt)</h3>
        {a.reliability.filter((r) => r.n > 0).map((r) => (
          <details key={r.phase}><summary>{r.phase} · đề {r.form} · n = {r.n} · KR-20 Vật lí = {fmt(r.krPhys, 2)} · KR-20 tiếng Anh = {fmt(r.krEng, 2)}</summary>
            <table className="table compact"><thead><tr><th>Câu</th><th>Phần</th><th>Chủ đề</th><th>Mức độ</th><th>Độ khó p (tỉ lệ đúng)</th><th>Độ phân biệt D</th></tr></thead>
              <tbody>{r.items.map(({ it, p, D }) => <tr key={it.id} className={D < 0.2 ? 'warn' : ''}><td>{it.id}</td><td>{it.section === 'physics' ? 'Vật lí' : 'Tiếng Anh'}</td><td>{it.topic}</td><td>{it.level}</td><td className="num">{fmt(p, 2)}</td><td className="num">{fmt(D, 2)}</td></tr>)}</tbody></table>
            <p className="muted small">Câu có D &lt; 0,2 (tô vàng) phân biệt kém, nên xem lại. p quá gần 0 hoặc 1 là câu quá khó/quá dễ.</p>
          </details>
        ))}
      </section>
    </>
  );
}
