import { load, requireStaff, type Jsonify } from '@/lib/api';
import type { MyReviews } from '@backend/services/review';
import { sims } from '@bpl/shared/sims';
import ReviewForm from '@/components/review/ReviewForm';
export const metadata = { title: 'Phiếu thẩm định' };

export default async function Review({ searchParams }: { searchParams: Promise<{ target?: string }> }) {
  const u = await requireStaff(['ADMIN', 'TEACHER', 'REVIEWER']);
  const target = (await searchParams).target || 'overall';
  const { reviews: mine } = await load<{ reviews: Jsonify<MyReviews> }>('/reviews/mine');
  const current = mine.find((r) => r.target === target);
  const g10 = sims.filter((s) => s.grade === 10);
  return (
    <main className="wrap narrow">
      <div className="hero small"><h1>Phiếu thẩm định sản phẩm</h1>
        <p>Kính gửi thầy/cô {u.name}{u.subject ? ` (${u.subject})` : ''}. Thầy/cô chấm theo thang 1–5 những tiêu chí thuộc chuyên môn của mình (có thể bỏ trống tiêu chí khác) và ghi rõ nội dung cần chỉnh sửa. Có thể thẩm định tổng thể hoặc từng mô phỏng.</p></div>
      <form className="row wrap-row" method="get">
        <label className="field inline"><span>Đối tượng thẩm định</span>
          <select name="target" defaultValue={target}>
            <option value="overall">Toàn bộ hệ thống</option>
            {g10.map((s) => <option key={s.id} value={s.id}>{mine.some((r) => r.target === s.id) ? '✓ ' : ''}{s.title.vi}</option>)}
          </select></label>
        <button className="btn">Chọn</button>
        {target !== 'overall' && <a className="btn" href={`/sim/${target}`} target="_blank">Mở mô phỏng ↗</a>}
      </form>
      <ReviewForm key={target} target={target} initial={current ? { scores: current.scores as Record<string, number>, notes: current.notes as Record<string, string>, comment: current.comment || '' } : null} />
      <p className="muted small">Đã thẩm định: {mine.length} mục. Có thể quay lại sửa bất cứ lúc nào.</p>
    </main>
  );
}
