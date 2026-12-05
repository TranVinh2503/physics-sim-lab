import type { Metadata } from 'next';
import Link from 'next/link';
import { sims, simById } from '@bpl/shared/sims';
import { runAll, TOLERANCE_PCT, DT } from '@bpl/shared/verify';
import { B } from '@/components/common/Bi';
import { fmt } from '@bpl/shared/stats';

export const metadata: Metadata = { title: 'Kiểm chứng độ chính xác mô phỏng' };
// Bảng kiểm chứng tính sẵn lúc build (chạy chính mã mô phỏng), không cần backend.
export const dynamic = 'force-static';

const show = (x: number) => (Math.abs(x) >= 1000 ? x.toFixed(0) : Math.abs(x) >= 1 ? x.toFixed(3) : x.toFixed(4)).replace('.', ',');

export default function VerifyPage() {
  const rows = runAll(sims);
  const pass = rows.filter((r) => r.pass).length;
  const maxErr = Math.max(...rows.map((r) => r.errorPct));
  const bySim = sims.filter((s) => s.verify?.length);
  return (
    <main className="wrap">
      <div className="hero small">
        <h1><B en="Accuracy of the simulations" vi="Kiểm chứng độ chính xác của mô phỏng" /></h1>
        <p>Mỗi dòng chạy mô phỏng thật (cùng mã nguồn, cùng bước thời gian Δt = {fmt(DT * 1000, 2)} ms như trên trình duyệt) rồi so sánh với giá trị tính theo công thức lí thuyết trong SGK. Ngưỡng đạt: sai số tương đối &lt; {TOLERANCE_PCT}%. Bảng được tạo tự động, đồng thời chạy trong kiểm thử tự động (<code>npm run verify</code>).</p>
      </div>
      <div className="kpis">
        <div className="kpi"><b>{rows.length}</b><span>trường hợp kiểm thử</span></div>
        <div className="kpi"><b>{bySim.length}</b><span>mô phỏng được kiểm chứng</span></div>
        <div className="kpi ok"><b>{pass}/{rows.length}</b><span>đạt yêu cầu</span></div>
        <div className="kpi"><b>{fmt(maxErr, 4)}%</b><span>sai số lớn nhất</span></div>
      </div>
      {bySim.map((s) => (
        <section key={s.id} className="panel">
          <h3><Link href={`/sim/${s.id}`}>{simById[s.id].title.vi}</Link> <span className="muted">({s.title.en})</span></h3>
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Đại lượng kiểm tra</th><th>Công thức</th><th>Lí thuyết</th><th>Mô phỏng</th><th>Đơn vị</th><th>Sai số</th><th></th></tr></thead>
            <tbody>{rows.filter((r) => r.simId === s.id).map((r, i) => (
              <tr key={i}><td>{r.quantity.vi}</td><td><code>{r.formula}</code></td><td className="num">{show(r.expected)}</td><td className="num">{show(r.measured)}</td><td>{r.unit}</td>
                <td className="num">{Math.abs(r.expected) > 1e-9 ? fmt(r.errorPct, 4) + '%' : '|Δ| = ' + r.absError.toExponential(1)}</td><td>{r.pass ? '✅' : '❌'}</td></tr>
            ))}</tbody>
          </table></div>
        </section>
      ))}
    </main>
  );
}
