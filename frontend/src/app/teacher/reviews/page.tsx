import { load, requireStaff, type Jsonify } from '@/lib/api';
import type { AllReviews } from '@backend/services/review';
import { REVIEW_CRITERIA } from '@bpl/shared/content/surveys';
import { simById } from '@bpl/shared/sims';
import { fmt, mean, sd } from '@bpl/shared/stats';
export const metadata = { title: 'Kết quả thẩm định' };

export default async function Reviews() {
  await requireStaff();
  const rv = await load<Jsonify<AllReviews>>('/reviews');
  const reviewers = new Set(rv.map((r) => r.reviewerId)).size;
  const val = (c: string) => rv.map((r) => (r.scores as Record<string, number>)[c]).filter((x) => typeof x === 'number');
  return (
    <>
      <div className="hero small"><h1>Kết quả thẩm định của giáo viên</h1><p>{reviewers} người thẩm định · {rv.length} phiếu. <a href="/api/teacher/export?kind=reviews">⬇ Xuất CSV</a></p></div>
      <section className="panel">
        <table className="table"><thead><tr><th>Tiêu chí</th><th>Số lượt chấm</th><th>Điểm TB (1–5)</th><th>SD</th><th>% ≥ 4</th></tr></thead>
          <tbody>{REVIEW_CRITERIA.map((c) => { const v = val(c.id); return (
            <tr key={c.id}><td><b>{c.id}</b> {c.text}</td><td className="num">{v.length}</td><td className="num">{fmt(mean(v), 2)}</td><td className="num">{fmt(sd(v), 2)}</td><td className="num">{v.length ? fmt((v.filter((x) => x >= 4).length / v.length) * 100, 0) + '%' : '—'}</td></tr>); })}</tbody></table>
      </section>
      <section className="panel">
        <h3>Góp ý cần chỉnh sửa</h3>
        <p className="muted small">Gợi ý: lập bảng &ldquo;góp ý → đã sửa gì → minh chứng&rdquo; cho báo cáo (thể hiện quá trình cải tiến sản phẩm).</p>
        <ul className="quotes">{rv.flatMap((r) => [
          ...Object.entries(r.notes as Record<string, string>).filter(([, t]) => t?.trim()).map(([k, t]) => <li key={r.id + k}><span className="pill">{r.target === 'overall' ? 'Tổng thể' : simById[r.target]?.title.vi || r.target} · {k}</span> {t} <span className="muted">— {r.reviewer.name}</span></li>),
          ...(r.comment ? [<li key={r.id + 'c'}><span className="pill">{r.target === 'overall' ? 'Tổng thể' : simById[r.target]?.title.vi || r.target} · nhận xét</span> {r.comment} <span className="muted">— {r.reviewer.name}</span></li>] : []),
        ])}</ul>
      </section>
    </>
  );
}
