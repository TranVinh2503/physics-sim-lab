import { describe, it, expect } from 'vitest';
import { sims } from '../sims';
import { runCase, TOLERANCE_PCT } from '../verify';

describe('Độ chính xác mô phỏng so với công thức lí thuyết', () => {
  for (const sim of sims) {
    for (const c of sim.verify || []) {
      it(`${sim.id}: ${c.quantity.vi}`, () => {
        const r = runCase(sim, c);
        if (Math.abs(r.expected) > 1e-9) expect(r.errorPct).toBeLessThan(TOLERANCE_PCT);
        else expect(r.absError).toBeLessThan(1e-3);
      });
    }
  }
  it('mọi mô phỏng lớp 10 đều có bộ kiểm chứng', () => {
    const missing = sims.filter((s) => s.grade === 10 && !(s.verify && s.verify.length)).map((s) => s.id);
    expect(missing).toEqual([]);
  });
  it('mọi mô phỏng đều có đủ nội dung song ngữ', () => {
    for (const s of sims) {
      expect(s.title.en && s.title.vi).toBeTruthy();
      expect(s.vocab.length).toBeGreaterThanOrEqual(5);
      expect(s.quiz.length).toBeGreaterThanOrEqual(3);
      s.quiz.forEach((q) => expect(q.answer).toBeLessThan(q.options.length));
      if (s.poe) {
        expect(s.poe.predict.answer).toBeLessThan(s.poe.predict.options.length);
        expect(s.poe.transfer.answer).toBeLessThan(s.poe.transfer.options.length);
      }
    }
  });
});
