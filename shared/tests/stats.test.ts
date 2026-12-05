/* Đối chiếu các hàm thống kê với giá trị chuẩn (tính tay / bảng tra / R). */
import { describe, expect, it } from 'vitest';
import { cronbachAlpha, hakeGain, kr20, mcnemar, pairedT, pearson, susScore, tCritical, wilcoxon } from '../stats';

describe('thống kê', () => {
  it('t ghép cặp (đối chiếu SciPy ttest_rel)', () => {
    const r = pairedT([1, 2, 3, 4, 5], [2, 4, 5, 4, 8])!;
    expect(r.meanDiff).toBeCloseTo(1.6, 10);
    expect(r.t).toBeCloseTo(3.1379, 3);
    expect(r.df).toBe(4);
    expect(r.p).toBeCloseTo(0.034920, 5);
    expect(r.ciLow).toBeCloseTo(0.1843, 3);
    expect(r.ciHigh).toBeCloseTo(3.0157, 3);
  });
  it('giá trị tới hạn t', () => {
    expect(tCritical(4)).toBeCloseTo(2.7764, 3);
    expect(tCritical(29)).toBeCloseTo(2.0452, 3);
  });
  it('McNemar chính xác', () => {
    expect(mcnemar(0, 5)).toBeCloseTo(0.0625, 10);
    expect(mcnemar(1, 9)).toBeCloseTo(0.02148, 4);
    expect(mcnemar(0, 0)).toBe(1);
  });
  it('Wilcoxon: tất cả tăng → W+ = n(n+1)/2', () => {
    const w = wilcoxon([1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10, 12]);
    expect(w.W).toBe(21);
    expect(w.z).toBeGreaterThan(2);
  });
  it('Hake, SUS', () => {
    expect(hakeGain([50], [75])).toBeCloseTo(0.5, 10);
    expect(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50);
    expect(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100);
  });
  it('Cronbach alpha, KR-20', () => {
    // các câu giống hệt nhau → alpha = 1
    expect(cronbachAlpha([[1, 1], [2, 2], [3, 3], [5, 5]])).toBeCloseTo(1, 10);
    expect(cronbachAlpha([[2, 3, 3], [4, 4, 5], [3, 3, 4], [5, 4, 5], [1, 2, 2]])).toBeCloseTo(0.95556, 4);
    expect(kr20([[1, 1, 1], [1, 1, 0], [1, 0, 0], [0, 0, 0]])).toBeCloseTo(0.75, 10);
  });
  it('Pearson', () => {
    expect(pearson([1, 2, 3, 4], [2, 4, 6, 8]).r).toBeCloseTo(1, 10);
    const r = pearson([1, 2, 3, 4, 5], [2, 1, 4, 3, 5]);
    expect(r.r).toBeCloseTo(0.8, 10);
    expect(r.p).toBeCloseTo(0.1041, 3);
  });
});
