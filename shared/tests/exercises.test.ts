import { describe, it, expect } from 'vitest';
import { sims } from '../sims';
import { problems } from '../content/problems';
import { exercises } from '../content/exercises';

describe('Bài tập vận dụng', () => {
  it('mọi mô phỏng đều có ít nhất 2 bài tập', () => {
    expect(sims.filter((s) => (exercises[s.id] || []).length < 2).map((s) => s.id)).toEqual([]);
  });
  for (const sim of sims) {
    (exercises[sim.id] || []).forEach((ex, k) => {
      it(`${sim.id} #${k + 1}: số liệu đặt được lên mô phỏng và đáp số khớp`, () => {
        const p: Record<string, any> = {};
        sim.controls.forEach((c: any) => (p[c.key] = c.value));
        for (const [key, val] of Object.entries(ex.preset)) {
          const c: any = sim.controls.find((x: any) => x.key === key);
          expect(c, `control ${key}`).toBeTruthy();
          expect(typeof val, `type ${key}`).toBe(typeof c.value);
          if (c.type === 'slider') {
            expect(val as number).toBeGreaterThanOrEqual(c.min);
            expect(val as number).toBeLessThanOrEqual(c.max);
            const n = ((val as number) - c.min) / c.step;
            expect(Math.abs(n - Math.round(n)), `${key} on step`).toBeLessThan(1e-6);
          }
          if (c.type === 'choice') expect(c.options.map((o: any) => o.value)).toContain(val);
          p[key] = val;
        }
        const pr: any = problems[sim.id];
        const vars = { ...Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'number')), ...(pr.vars?.(p, sim.init(p)) || {}) };
        for (const a of ex.asks) {
          if (!a.v) continue;
          expect(a.v in vars, `${a.v}`).toBe(true);
          const want = vars[a.v];
          expect(Math.abs(want - a.ans), `${sim.id} ${a.sym}: đáp số ${a.ans}, mô phỏng ${want}`).toBeLessThanOrEqual(Math.max(0.5 * 10 ** -a.d + 1e-9, Math.abs(want) * 0.005));
        }
      });
    });
  }
});
