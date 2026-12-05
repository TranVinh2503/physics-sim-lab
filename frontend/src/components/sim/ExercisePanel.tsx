'use client';
/* Bài tập vận dụng dưới mô phỏng: tự giải → nhập đáp số → kiểm tra → xem lời giải → "Thử trên mô phỏng" đặt số liệu của đề lên thanh điều chỉnh. */
import { useState } from 'react';
import type { Exercise } from '@bpl/shared/content/exercises';
import { Bi, B } from '@/components/common/Bi';
import { Tex } from '@/components/common/Tex';
import { track } from '@/lib/browser';

/** Đọc số học sinh nhập: chấp nhận dấu phẩy thập phân, dấu cách nghìn. */
const parse = (x: string) => {
  const t = x.trim().replace(/\s/g, '').replace(/,/g, '.');
  return t === '' || isNaN(Number(t)) ? null : Number(t);
};
/** Đúng nếu lệch không quá 1 đơn vị ở chữ số cuối hoặc 1,5 % (cho phép làm tròn trung gian). */
const close = (x: number, ans: number, d: number) => Math.abs(x - ans) <= Math.max(10 ** -d, Math.abs(ans) * 0.015);

function ExerciseCard({ ex, n, simId, onTry }: { ex: Exercise; n: number; simId: string; onTry: (p: Exercise['preset']) => void }) {
  const [vals, setVals] = useState<string[]>(() => ex.asks.map(() => ''));
  const [res, setRes] = useState<(boolean | null)[] | null>(null);
  const [showSol, setShowSol] = useState(false);
  const check = () => {
    const r = ex.asks.map((a, i) => { const x = parse(vals[i]); return x === null ? null : close(x, a.ans, a.d); });
    setRes(r);
    track('exercise_check', simId, { n, ok: r.filter(Boolean).length, total: r.length });
  };
  const allOk = res?.every((x) => x === true);
  return (
    <li className="ex-card">
      <div className="ex-head"><span className="ex-n"><B en={`Exercise ${n}`} vi={`Bài ${n}`} /></span></div>
      <p className="ex-q"><Bi t={ex.q} /></p>
      <div className="ex-asks">
        {ex.asks.map((a, i) => (
          <label key={i} className={'ex-ask' + (res?.[i] === true ? ' ok' : res?.[i] === false ? ' no' : '')} title={a.name.vi + ' / ' + a.name.en}>
            <span className="ex-sym"><Tex t={a.sym + ' ='} /></span>
            <input inputMode="decimal" value={vals[i]} placeholder="?" aria-label={a.name.vi}
              onChange={(e) => { const v = [...vals]; v[i] = e.target.value; setVals(v); setRes(null); }}
              onKeyDown={(e) => e.key === 'Enter' && check()} />
            {a.unit && <span className="ex-unit"><Tex t={a.unit} /></span>}
            {res && <span className="ex-mark">{res[i] === true ? '✓' : res[i] === false ? '✗' : '–'}</span>}
          </label>
        ))}
      </div>
      {res && (
        <p className={'ex-fb ' + (allOk ? 'ok' : 'no')}>
          {allOk ? <B en="All correct! Check it on the simulation." vi="Đúng hết! Hãy kiểm chứng trên mô phỏng." />
            : <B en="Not quite yet: check the marked answers, or open the solution." vi="Chưa đúng hết: xem lại các ô đánh dấu ✗, hoặc mở lời giải." />}
        </p>
      )}
      <div className="ex-actions">
        <button type="button" className="btn primary" onClick={check}><B en="Check" vi="Kiểm tra" /></button>
        <button type="button" className="btn" onClick={() => { onTry(ex.preset); track('exercise_try', simId, { n }); }}>▶ <B en="Try it on the simulation" vi="Thử trên mô phỏng" /></button>
        <button type="button" className="btn ghost" aria-expanded={showSol} onClick={() => { setShowSol(!showSol); if (!showSol) track('exercise_solution', simId, { n }); }}>
          {showSol ? '▾' : '▸'} <B en="Solution" vi="Lời giải" />
        </button>
      </div>
      {showSol && (
        <div className="ex-sol">
          {ex.sol.map((t, i) => <Tex key={i} block t={t} />)}
          <p className="ex-ans"><b><B en="Answer:" vi="Đáp số:" /></b> {ex.asks.map((a, i) => <span key={i}><Tex t={`${a.sym} \\approx ${String(a.ans).replace('.', '{,}')}\\ ${a.unit}`} />{i < ex.asks.length - 1 ? '; ' : ''}</span>)}</p>
        </div>
      )}
      {ex.tip && <p className="ex-tip">🔬 <Bi t={ex.tip} inline /></p>}
    </li>
  );
}

export function ExercisePanel({ list, simId, onTry }: { list: Exercise[]; simId: string; onTry: (p: Exercise['preset']) => void }) {
  return (
    <section className="exercises" aria-label="Bài tập vận dụng">
      <h2><span className="pb-n">✎</span><B en="Practice problems" vi="Bài tập vận dụng" /></h2>
      <p className="ex-intro"><B en="Solve on paper, type your answers and press Check. Then press “Try it on the simulation”: the sliders take the values of the problem and section ③ shows the result."
        vi="Giải ra giấy, nhập đáp số rồi bấm Kiểm tra. Sau đó bấm “Thử trên mô phỏng”: các thanh điều chỉnh nhận đúng số liệu của đề và mục ③ hiện kết quả để em đối chiếu." /></p>
      <ol className="ex-list">{list.map((ex, i) => <ExerciseCard key={i} ex={ex} n={i + 1} simId={simId} onTry={onTry} />)}</ol>
    </section>
  );
}
