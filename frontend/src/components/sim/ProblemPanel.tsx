'use client';
/* Bảng bài toán bên dưới hình mô phỏng: ① Cho – Tìm  ② Công thức  ③ Thay số → Kết quả (cập nhật theo thông số và trạng thái). */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Problem, Result, Law, Vars } from '@bpl/shared/content/problems';
import { Bi, B } from '@/components/common/Bi';
import { Tex, texNum } from '@/components/common/Tex';
import { useLang } from '@/components/common/Lang';

/** Mỗi bước một dòng, thẳng hàng theo dấu "=": kí hiệu = công thức = thay số = kết quả. */
const steps = (sym: string, parts: (string | undefined | false)[]) => {
  const ls = parts.filter(Boolean) as string[];
  return ls.length === 1 ? `${sym} = ${ls[0]}` : `\\begin{aligned} ${sym} &= ${ls.join(' \\\\ &= ')} \\end{aligned}`;
};

const sp = (unit: string) => (!unit ? '' : unit.startsWith('^') || unit === '\\%' ? unit : `\\,${unit}`);

export function problemVars(pr: Problem, p: any, s: any): Vars {
  const num = Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'number')) as Vars;
  return { ...num, ...(pr.vars?.(p, s) || {}) };
}

export function ProblemPanel({ pr, p, s }: { pr: Problem; p: any; s: any }) {
  const { lang } = useLang();
  const vi = lang !== 'en';
  const x = problemVars(pr, p, s);
  const laws: Law[] = typeof pr.laws === 'function' ? pr.laws(p) : pr.laws;
  const results: Result[] = typeof pr.results === 'function' ? pr.results(p) : pr.results;
  const fill = (tpl: string) => tpl.replace(/#([A-Za-z0-9]+)/g, (_, k) => texNum(x[k], { vi, paren: true }));

  return (
    <section className="problem" aria-label="Bài toán">
      <div className="pb-col">
        <h3><span className="pb-n">1</span><B en="Given – Find" vi="Cho – Tìm" /></h3>
        <div className="pb-label"><B en="Given (change them in the Controls tab)" vi="Cho (thay đổi ở thẻ Điều chỉnh)" /></div>
        <ul className="pb-given">
          {pr.given.map((g) => (
            <li key={g.key + g.sym}><Tex t={`${g.sym} = ${texNum(x[g.v ?? g.key], { vi })}${sp(g.unit)}`} /> <span className="pb-name"><Bi t={g.name} inline /></span></li>
          ))}
        </ul>
        <div className="pb-label"><B en="Find" vi="Tìm" /></div>
        <ul className="pb-find">
          {results.filter((r) => !r.measured).map((r) => <li key={r.sym} title={r.name.vi + ' / ' + r.name.en}><Tex t={`${r.sym} = \\,?`} /></li>)}
        </ul>
      </div>

      <div className="pb-col">
        <h3><span className="pb-n">2</span><B en="Formulas" vi="Công thức" /></h3>
        <ul className="pb-laws">
          {laws.map((l, i) => <li key={i}><div className="pb-name"><Bi t={l.name} inline /></div><Tex t={l.tex} block /></li>)}
        </ul>
      </div>

      <div className="pb-col pb-wide">
        <h3><span className="pb-n">3</span><B en="Substitute – Result" vi="Thay số – Kết quả" /></h3>
        <ul className="pb-results">
          {results.map((r) => {
            const ok = !r.when || r.when(x);
            const val = `\\boxed{${texNum(x[r.v], { d: r.d, vi })}${sp(r.unit)}}`;
            return (
              <li key={r.sym} className={r.measured ? 'measured' : ''}>
                <div className="pb-name"><Bi t={r.name} inline />{r.measured && <span className="tag t-meas"><B en="measured" vi="đo trên mô phỏng" /></span>}</div>
                {ok
                  ? <Tex block t={steps(r.sym, [r.tex, r.sub && fill(r.sub), val])} />
                  : <div className="pb-na"><Tex t={r.sym} />: <Bi t={r.otherwise || { en: 'not applicable', vi: 'không tính được' }} inline /></div>}
              </li>
            );
          })}
        </ul>
        {pr.note && <p className="pb-note">ⓘ <Bi t={pr.note} inline /></p>}
      </div>
    </section>
  );
}
