/* Kiểm thử mô phỏng Sinh học 10: danh mục, nội dung song ngữ, chạy/vẽ không lỗi, và mô hình cho kết quả đúng về sinh học. */
import { describe, it, expect } from 'vitest';
import { bioSims } from '../sims/bio';
import { simById } from '../sims';
import { bioGrades } from '../content/biology';
import { lessonsOf } from '../content/curriculum';
import { soaked, fullTime } from '../sims/bio/surface-volume';
import { vEq, C_IN } from '../sims/bio/osmosis';
import { relRate } from '../sims/bio/enzyme';
import { bubbles } from '../sims/bio/photosynthesis';
import { cells, NMAX } from '../sims/bio/microbe-growth';
import { counts as mitoCounts } from '../sims/bio/mitosis';
import { counts as meioCounts } from '../sims/bio/meiosis';
import { PARTS } from '../sims/bio/cell-explorer';
import { rate as transp, stomata } from '../sims/bio/transpiration';
import { minuteVent, alvVent } from '../sims/bio/breathing';
import { phases, output } from '../sims/bio/heart';
import { course } from '../sims/bio/immune';
import { simulate } from '../sims/bio/glucose';
import { vm, fires, travelMs } from '../sims/bio/nerve';
import { bendDir } from '../sims/bio/tropism';

/** Canvas giả: mọi lời gọi đều hợp lệ, đủ để chạy hàm draw. */
const fakeCtx = (): CanvasRenderingContext2D => {
  const h: ProxyHandler<object> = {
    get: (_t, k) => (k === 'measureText' ? () => ({ width: 40 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : typeof k === 'string' && /^[a-z]/.test(k) && !['fillStyle', 'strokeStyle', 'lineWidth', 'font', 'globalAlpha', 'shadowBlur', 'shadowColor', 'textAlign', 'textBaseline', 'lineCap'].includes(k) ? () => undefined : undefined),
    set: () => true,
  };
  return new Proxy({}, h) as CanvasRenderingContext2D;
};
const defaults = (id: string) => Object.fromEntries(simById[id].controls.map((c) => [c.key, c.value])) as Record<string, number | string | boolean>;
const bi = (o: { en: string; vi: string }) => typeof o.en === 'string' && o.en.length > 0 && typeof o.vi === 'string' && o.vi.length > 0;

describe('Sinh học 10–11 – danh mục và nội dung', () => {
  it('17 mô phỏng (10 bài lớp 10, 7 bài lớp 11), đều là môn Sinh học, mã không trùng', () => {
    expect(bioSims.length).toBe(17);
    expect(new Set(bioSims.map((s) => s.id)).size).toBe(17);
    expect(bioSims.filter((s) => s.grade === 10).length).toBe(10);
    expect(bioSims.filter((s) => s.grade === 11).length).toBe(7);
    bioSims.forEach((s) => { expect(s.subject).toBe('biology'); expect(simById[s.id]).toBe(s); });
  });
  it('mọi mô phỏng đều gắn với ít nhất một bài SGK, và mọi mã trong danh mục đều tồn tại', () => {
    bioSims.forEach((s) => expect(lessonsOf(s.id).length, s.id).toBeGreaterThan(0));
    bioGrades.forEach((g) => g.chapters.forEach((c) => c.lessons.forEach((l) => l.sims.forEach((id) => expect(simById[id], id).toBeTruthy()))));
  });
  for (const s of bioSims) {
    it(`${s.id}: đủ nội dung song ngữ, câu hỏi hợp lệ`, () => {
      expect(bi(s.title) && bi(s.summary)).toBe(true);
      expect(s.ideas.length).toBeGreaterThanOrEqual(4);
      expect(s.vocab.length).toBeGreaterThanOrEqual(5);
      expect(s.quiz.length).toBeGreaterThanOrEqual(3);
      s.ideas.forEach((x) => expect(bi(x)).toBe(true));
      s.vocab.forEach((w) => { expect(w.en && w.vi && w.ipa).toBeTruthy(); expect(bi(w.ex)).toBe(true); });
      s.quiz.forEach((q) => { expect(bi(q.q)).toBe(true); expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(q.options.length); });
    });
  }
});

describe('Sinh học 10–11 – chạy và vẽ với mọi lựa chọn', () => {
  for (const s of bioSims) {
    it(`${s.id}: init/step/draw/readouts/describe không lỗi`, () => {
      const variants: Record<string, number | string | boolean>[] = [defaults(s.id)];
      s.controls.forEach((c) => {
        if (c.type === 'choice') c.options.forEach((o) => variants.push({ ...defaults(s.id), [c.key]: o.value }));
        if (c.type === 'slider') [c.min, c.max].forEach((v) => variants.push({ ...defaults(s.id), [c.key]: v }));
        if (c.type === 'check') variants.push({ ...defaults(s.id), [c.key]: !c.value });
      });
      for (const p of variants) {
        const st = s.init(p);
        for (let k = 0; k <= 3600; k++) {
          if (k % 600 === 0) {
            s.draw(fakeCtx(), 900, 560, st, p);
            const d = s.describe(st, p);
            expect(bi(d), `${s.id} describe ${JSON.stringify(p)}`).toBe(true);
            s.readouts(st, p).forEach((r) => expect(r.value === undefined, `${s.id} ${r.label.vi}`).toBe(false));
          }
          if (!s.static) s.step(st, 1 / 60, p);
        }
      }
    });
  }
});

describe('Sinh học 10 – mô hình đúng về sinh học', () => {
  it('khối thạch: S/V = 6/a; khối nhỏ ngấm hết nhanh hơn (thời gian ∝ a²)', () => {
    const sim = simById['surface-volume'];
    expect(sim.readouts(sim.init({ a: 2 }), { a: 2 })[2].value).toBeCloseTo(3);
    expect(fullTime(2) / fullTime(1)).toBeCloseTo(4);
    expect(soaked(1, 0.5)).toBe(1);
    expect(soaked(2, 0)).toBe(0);
  });
  it('thẩm thấu: tế bào thực vật co nguyên sinh trong ưu trương, không vỡ trong nước cất; hồng cầu vỡ', () => {
    expect(vEq('plant', 0.6)).toBeCloseTo(C_IN / 0.6);
    expect(vEq('plant', 0)).toBe(1);
    expect(vEq('plant', C_IN)).toBe(1);
    const sim = simById['osmosis'];
    const p = { cell: 'animal', c: 0 }, s = sim.init(p);
    for (let k = 0; k < 600; k++) sim.step(s, 1 / 60, p);
    expect(s.burst).toBe(true);
    const q = { cell: 'plant', c: 0.6 }, t = sim.init(q);
    for (let k = 0; k < 900; k++) sim.step(t, 1 / 60, q);
    expect(t.v).toBeLessThan(0.6);
    q.c = 0; // chuyển sang nước cất: phản co nguyên sinh
    for (let k = 0; k < 900; k++) sim.step(t, 1 / 60, q);
    expect(t.v).toBeGreaterThan(0.97);
  });
  it('enzyme: hoạt tính cao nhất ở điều kiện tối ưu, gần như mất ở 80 °C (amylase) và ở pH 7 (pepsin)', () => {
    expect(relRate('amylase', 37, 6.8, 10)).toBeCloseTo(1, 2);
    expect(relRate('amylase', 80, 6.8, 10)).toBeLessThan(0.05);
    expect(relRate('amylase', 0, 6.8, 10)).toBeGreaterThan(0); // lạnh: chậm nhưng chưa mất hoạt tính
    expect(relRate('amylase', 10, 6.8, 10)).toBeGreaterThan(0.1);
    expect(relRate('pepsin', 37, 7, 10)).toBeLessThan(0.05);
    expect(relRate('thermo', 75, 7, 10)).toBeCloseTo(1, 2);
    expect(relRate('amylase', 37, 6.8, 10)).toBeGreaterThan(relRate('amylase', 37, 6.8, 1));
  });
  it('quang hợp: không có bọt khí trong tối; tăng ánh sáng/CO₂ làm tăng bọt khí', () => {
    expect(bubbles(0, 1, 25)).toBe(0);
    expect(bubbles(5, 0.5, 25)).toBe(0); // dưới điểm bù ánh sáng
    expect(bubbles(80, 0.5, 25)).toBeGreaterThan(bubbles(40, 0.5, 25));
    expect(bubbles(80, 2, 25)).toBeGreaterThan(bubbles(80, 0.5, 25));
    expect(bubbles(80, 2, 45)).toBeLessThan(bubbles(80, 2, 30));
  });
  it('hô hấp: lên men tạo rượu, hiếu khí không tạo rượu; nấm men chết ở 60 °C', () => {
    const sim = simById['respiration'];
    const run = (p: Record<string, number | string>) => { const s = sim.init(p); for (let k = 0; k < 60 * 30; k++) sim.step(s, 1 / 60, p); return s; };
    expect(run({ o2: 'anaerobic', T: 30, G: 10 }).eth).toBeGreaterThan(0);
    expect(run({ o2: 'aerobic', T: 30, G: 10 }).eth).toBe(0);
    expect(run({ o2: 'anaerobic', T: 60, G: 10 }).co2).toBe(0);
    expect(run({ o2: 'anaerobic', T: 30, G: 10 }).glu).toBeLessThan(run({ o2: 'aerobic', T: 30, G: 10 }).glu); // lên men dùng đường nhanh hơn
  });
  it('vi khuẩn: pha luỹ thừa N = N₀·2ⁿ; không vượt N_max', () => {
    expect(cells(60 + 120, 1000, 20, NMAX.mid)).toBeCloseTo(1000 * 2 ** 6);
    expect(cells(30, 1000, 20, NMAX.mid)).toBe(1000);
    for (let t = 0; t < 1440; t += 30) expect(cells(t, 1000, 20, NMAX.mid)).toBeLessThanOrEqual(NMAX.mid * 1.0001);
  });
  it('nguyên phân: kì sau có 4n NST đơn; tế bào con 2n', () => {
    const c = mitoCounts(8);
    expect(c[2]).toEqual([0, 8, 16, 8]);
    expect(c[3]).toEqual([16, 0, 0, 16]);
    expect(c[4]).toEqual([8, 0, 0, 8]);
  });
  it('giảm phân: cuối giảm phân I có n NST kép, cuối giảm phân II có n NST đơn', () => {
    const c = meioCounts(6);
    expect(c[4]).toEqual([0, 3, 6, 3]);
    expect(c[7]).toEqual([3, 0, 0, 3]);
    expect(simById['meiosis'].readouts(simById['meiosis'].init({ n2: 6, cross: false }), { n2: 6, cross: false })[2].value).toBe(8);
  });
  it('tế bào: nhân sơ không có ti thể, lục lạp; mọi tế bào có ribosome và màng sinh chất', () => {
    expect(PARTS.mito.in).not.toContain('bacteria');
    expect(PARTS.chloro.in).toEqual(['plant']);
    expect(PARTS.ribosome.in).toEqual(['bacteria', 'animal', 'plant']);
    expect(PARTS.membrane.in).toEqual(['bacteria', 'animal', 'plant']);
  });
});

describe('Sinh học 11 – mô hình đúng về sinh học', () => {
  const base = { light: 70, T: 28, RH: 60, wind: 'calm', water: 'ok' };
  it('thoát hơi nước: tăng khi có gió, giảm khi ẩm, gần ngừng khi hạn hoặc trong tối', () => {
    expect(transp({ ...base, wind: 'breeze' })).toBeGreaterThan(transp(base));
    expect(transp({ ...base, RH: 90 })).toBeLessThan(transp(base));
    expect(stomata(70, 'dry')).toBeLessThan(stomata(0, 'ok') + 0.01);
    expect(transp({ ...base, light: 0 })).toBeLessThan(transp(base) / 3);
  });
  it('hô hấp: thông khí = f·V_T; cùng thông khí, thở sâu cho thông khí phế nang lớn hơn', () => {
    expect(minuteVent(15, 500)).toBeCloseTo(7.5);
    expect(alvVent(20, 1200)).toBeGreaterThan(alvVent(40, 600));
    expect(minuteVent(20, 1200)).toBeCloseTo(minuteVent(40, 600));
  });
  it('tim: 75 nhịp/phút → 0,1 + 0,3 + 0,4 s; nhịp nhanh rút ngắn pha dãn; CO = HR·SV', () => {
    const [a, v, r] = phases(75);
    expect(a).toBeCloseTo(0.1); expect(v).toBeCloseTo(0.3); expect(r).toBeCloseTo(0.4);
    expect(phases(150)[2]).toBeLessThan(0.2);
    expect(phases(150).reduce((x, y) => x + y, 0)).toBeCloseTo(0.4);
    expect(output(80, 70)).toBeCloseTo(5.6);
  });
  it('miễn dịch: chưa tiêm thì có triệu chứng; đã tiêm thì không', () => {
    expect(course(false, 40, 80).sickDays).toBeGreaterThan(2);
    expect(course(true, 40, 80).sickDays).toBe(0);
  });
  it('đường huyết: người bình thường ổn định khi đói, sau ăn tăng rồi về bình thường; type 1 luôn cao', () => {
    const fast = simulate('none', 'normal', false).map((r) => r[1]);
    expect(Math.max(...fast) - Math.min(...fast)).toBeLessThan(0.3);
    const meal = simulate('big', 'normal', false).map((r) => r[1]);
    expect(Math.max(...meal)).toBeGreaterThan(7); expect(Math.max(...meal)).toBeLessThan(9);
    expect(meal[360]).toBeLessThan(5.6);
    const t1 = simulate('big', 't1', false).map((r) => r[1]);
    expect(Math.max(...t1)).toBeGreaterThan(13); expect(t1[360]).toBeGreaterThan(8);
    expect(Math.max(...simulate('big', 't2', false).map((r) => r[1]))).toBeGreaterThan(Math.max(...meal));
  });
  it('xung thần kinh: dưới ngưỡng không có điện thế hoạt động; đạt ngưỡng lên +30 mV; myelin nhanh gấp 100 lần', () => {
    expect(fires(10)).toBe(false); expect(fires(15)).toBe(true);
    expect(vm(1, 20)).toBeCloseTo(30);
    expect(vm(1, 30)).toBeCloseTo(30); // tất cả hoặc không: cùng đỉnh
    expect(Math.max(...Array.from({ length: 100 }, (_, i) => vm(i * 0.1, 10)))).toBeLessThan(-55);
    expect(travelMs('plain') / travelMs('myelin')).toBeCloseTo(100);
  });
  it('hướng sáng: uốn về phía ánh sáng; che đỉnh ngọn hoặc cắt ngọn thì không uốn; che phần dưới vẫn uốn', () => {
    expect(bendDir('right', 'none')).toBe(1);
    expect(bendDir('left', 'base')).toBe(-1);
    expect(bendDir('right', 'cap')).toBe(0);
    expect(bendDir('right', 'cut')).toBe(0);
    expect(bendDir('top', 'none')).toBe(0);
  });
});
