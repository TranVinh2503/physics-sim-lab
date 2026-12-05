import { describe, it, expect } from 'vitest';
import { sims } from '../sims';
import { problems, type Result, type Law } from '../content/problems';

/** Chuyển biểu thức thay số (TeX đơn giản) thành số để kiểm tra lại kết quả. */
function evalTex(tex: string, vars: Record<string, number>): number {
  const src = tex.replace(/#([A-Za-z0-9]+)/g, (_, k) => `(${vars[k]})`).replace(/\{,\}/g, '.');
  /** Nội dung trong {...} bắt đầu tại i của chuỗi x; trả về [nội dung, vị trí sau dấu }]. */
  const arg = (x: string, i: number): [string, number] => {
    let d = 0, j = i;
    for (; j < x.length; j++) { if (x[j] === '{') d++; else if (x[j] === '}' && --d === 0) break; }
    return [x.slice(i + 1, j), j + 1];
  };
  const FN: Record<string, string> = { cos: 'Math.cos', sin: 'Math.sin', arctan: '180/Math.PI*Math.atan', arcsin: '180/Math.PI*Math.asin' };
  const conv = (x: string): string => {
    let out = '', i = 0;
    while (i < x.length) {
      const rest = x.slice(i);
      let m;
      if ((m = rest.match(/^\\[dt]?frac/))) {
        const [a, j] = arg(x, i + m[0].length), [b2, k] = arg(x, j);
        out += `((${conv(a)})/(${conv(b2)}))`; i = k; continue;
      }
      if ((m = rest.match(/^\\sqrt/))) { const [a, j] = arg(x, i + m[0].length); out += `Math.sqrt(${conv(a)})`; i = j; continue; }
      if ((m = rest.match(/^\\(cos|sin|arctan|arcsin)\s*(\([^()]*\))(\^\\circ)?/))) {
        out += m[3] ? `${FN[m[1]]}(${m[2]}*Math.PI/180)` : `${FN[m[1]]}${m[2]}`; i += m[0].length; continue;
      }
      if ((m = rest.match(/^\\(arctan|arcsin)\s*(?=\\[dt]?frac)/))) {
        const f = rest.slice(m[0].length).match(/^\\[dt]?frac/)!;
        const [a, j] = arg(x, i + m[0].length + f[0].length), [b2, k] = arg(x, j);
        out += `${FN[m[1]]}((${conv(a)})/(${conv(b2)}))`; i = k; continue;
      }
      if ((m = rest.match(/^\^\{([^}]*)\}/)) || (m = rest.match(/^\^(\d)/))) { out += `**(${m[1]})`; i += m[0].length; continue; }
      if ((m = rest.match(/^\\cdot/))) { out += '*'; i += m[0].length; continue; }
      if ((m = rest.match(/^\\pi/))) { out += '(Math.PI)'; i += m[0].length; continue; }
      if ((m = rest.match(/^\\%/))) { i += m[0].length; continue; }
      if (x[i] === '{') { const [a, j] = arg(x, i); out += `(${conv(a)})`; i = j; continue; }
      out += x[i]; i++;
    }
    return out;
  };
  // nhân ngầm: "2(…)", ")(" , "2Math", ")Math"
  const js = conv(src).replace(/\)\s*\(/g, ')*(').replace(/([\d)])\s*(Math|\(\(?Math)/g, '$1*$2').replace(/(\d)\s*\(/g, '$1*(');
  return Function(`return (${js});`)() as number;
}

/** Trạng thái sau khi chạy mô phỏng t giây với thông số mặc định. */
function run(id: string, t = 3) {
  const sim = sims.find((s) => s.id === id)!;
  const p: Record<string, number | string | boolean> = {};
  sim.controls.forEach((c) => (p[c.key] = c.value));
  const s = sim.init(p);
  if (id === 'gas') s.dims = { wMax: 300, h: 200 };
  for (let i = 0; i < t * 240; i++) sim.step(s, 1 / 240, p);
  return { sim, p, s };
}

describe('Bài toán của từng mô phỏng (Cho / Công thức / Thay số)', () => {
  it('mọi mô phỏng đều có bài toán', () => {
    expect(sims.map((s) => s.id).filter((id) => !problems[id])).toEqual([]);
  });
  for (const sim of sims) {
    it(`${sim.id}: kí hiệu thay số đều có giá trị`, () => {
      const pr = problems[sim.id];
      const { p, s } = run(sim.id);
      const num = Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'number')) as Record<string, number>;
      const vars = { ...num, ...(pr.vars?.(p, s) || {}) };
      const keys = new Set(sim.controls.map((c) => c.key));
      for (const g of pr.given) {
        expect(keys.has(g.key), `given ${g.key}`).toBe(true);
        expect(typeof vars[g.v ?? g.key], `given value ${g.v ?? g.key}`).toBe('number');
      }
      const results: Result[] = typeof pr.results === 'function' ? pr.results(p) : pr.results;
      const laws: Law[] = typeof pr.laws === 'function' ? pr.laws(p) : pr.laws;
      expect(laws.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.v in vars, `result ${r.sym} → ${r.v}`).toBe(true);
        for (const m of (r.sub || '').matchAll(/#([A-Za-z0-9]+)/g)) expect(m[1] in vars, `${r.sym}: #${m[1]}`).toBe(true);
        const ok = !r.when || r.when(vars);
        if (ok) expect(Number.isNaN(vars[r.v]), `${r.sym} is NaN`).toBe(false);
        if (ok && r.sub) {
          const got = evalTex(r.sub, vars), want = vars[r.v];
          expect(Math.abs(got - want), `${r.sym}: ${r.sub} = ${got}, kết quả hiển thị ${want}`).toBeLessThan(Math.max(1e-6, Math.abs(want) * 1e-3));
        }
      }
    });
  }
});
