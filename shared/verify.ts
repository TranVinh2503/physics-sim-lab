/* Kiểm chứng độ chính xác (tầng 1): chạy mô phỏng không giao diện với cùng bước thời gian như trình duyệt
   (dt = 1/240 s) rồi so sánh với kết quả tính theo công thức lí thuyết. */
import type { Sim, VerifyCase, Params } from './sims/types';

export const DT = 1 / 240;
export const TOLERANCE_PCT = 1; // sai số tương đối cho phép

export type VerifyRow = {
  simId: string; quantity: VerifyCase['quantity']; formula: string; unit: string;
  params: Params; expected: number; measured: number; errorPct: number; absError: number; pass: boolean;
};

export function defaults(sim: Sim): Params {
  const p: Params = {};
  sim.controls.forEach((c) => (p[c.key] = c.value));
  return p;
}

export function runCase(sim: Sim, c: VerifyCase): VerifyRow {
  const p = { ...defaults(sim), ...c.params };
  const s = sim.init(p);
  if (c.until === 'done') {
    let guard = 0;
    while (!(sim.done && sim.done(s)) && guard++ < 240 * 600) sim.step(s, DT, p);
  } else {
    const n = Math.round(c.until / DT);
    for (let i = 0; i < n; i++) sim.step(s, DT, p);
  }
  const measured = c.measure(s, p), expected = c.expected(p);
  const absError = Math.abs(measured - expected);
  const errorPct = Math.abs(expected) > 1e-9 ? (absError / Math.abs(expected)) * 100 : 0;
  const pass = Math.abs(expected) > 1e-9 ? errorPct < TOLERANCE_PCT : absError < 1e-3;
  return { simId: sim.id, quantity: c.quantity, formula: c.formula, unit: c.unit, params: c.params, expected, measured, errorPct, absError, pass };
}

export const runAll = (list: Sim[]) => list.flatMap((sim) => (sim.verify || []).map((c) => runCase(sim, c)));
