/* Hoạt tính enzyme (Bài 13, 15): ảnh hưởng của nhiệt độ, pH và nồng độ cơ chất.
   Tốc độ phản ứng v = Vmax·[S]/(Km + [S]) · f(T) · g(pH) (Michaelis–Menten; đường cong f, g dạng chuông – mô hình minh hoạ).
   Trên nhiệt độ tối ưu, hoạt tính giảm nhanh vì enzyme bị biến tính. Cơ chất bị tiêu thụ dần: d[S]/dt = −v. */
import { draw as D, num, pick, n } from '../../engine/core';

export const ENZ = {
  amylase: { vi: 'Amylase (nước bọt)', en: 'Amylase (saliva)', T: 37, pH: 6.8, sub: { vi: 'tinh bột', en: 'starch' } },
  pepsin: { vi: 'Pepsin (dạ dày)', en: 'Pepsin (stomach)', T: 37, pH: 2, sub: { vi: 'protein', en: 'protein' } },
  thermo: { vi: 'Enzyme vi khuẩn suối nước nóng', en: 'Hot-spring bacterial enzyme', T: 75, pH: 7, sub: { vi: 'tinh bột', en: 'starch' } },
};
const VMAX = 0.5, KM = 2; // mM/s, mM
export const fT = (T, opt) => Math.exp(-Math.pow((T - opt) / (T <= opt ? 20 : 9), 2));
export const gPH = (pH, opt) => Math.exp(-Math.pow((pH - opt) / 1.6, 2));
/** Tốc độ ban đầu tương đối (0–1) tại nồng độ cơ chất S. */
export const relRate = (e, T, pH, S) => fT(T, ENZ[e].T) * gPH(pH, ENZ[e].pH) * (S / (KM + S)) / (10 / (KM + 10));

const sim = {
  id: 'enzyme',
  subject: 'biology',
  grade: 10,
  topic: 'bio-energy',
  thumbT: 3,
  title: { en: 'Enzyme activity: temperature, pH and substrate', vi: 'Hoạt tính enzyme: nhiệt độ, pH và cơ chất' },
  summary: {
    en: 'Change temperature, pH and substrate amount. Find each enzyme’s optimum, and see what happens when it is denatured.',
    vi: 'Thay đổi nhiệt độ, pH, lượng cơ chất. Tìm điều kiện tối ưu của mỗi enzyme và xem điều gì xảy ra khi enzyme bị biến tính.',
  },
  controls: [
    { type: 'choice', key: 'e', label: { en: 'Enzyme', vi: 'Enzyme' }, value: 'amylase', reset: true, options: Object.entries(ENZ).map(([value, z]) => ({ value, label: { vi: z.vi, en: z.en } })) },
    { type: 'slider', key: 'T', label: { en: 'Temperature', vi: 'Nhiệt độ' }, min: 0, max: 90, step: 5, value: 37, unit: '°C', reset: true },
    { type: 'slider', key: 'pH', label: { en: 'pH', vi: 'pH' }, min: 1, max: 12, step: 0.5, value: 7, unit: '', reset: true },
    { type: 'slider', key: 'S', label: { en: 'Substrate concentration', vi: 'Nồng độ cơ chất' }, min: 0.5, max: 10, step: 0.5, value: 5, unit: 'mM', reset: true },
  ],
  hint: { en: 'Amylase: try 0 °C, 37 °C and 70 °C at pH 7. Then keep 37 °C and try pH 2.', vi: 'Amylase: thử 0 °C, 37 °C và 70 °C ở pH 7. Sau đó giữ 37 °C và thử pH 2.' },

  init(p) { return { t: 0, S: p.S, S0: p.S, v: 0 }; },
  step(s, dt, p) {
    const f = fT(p.T, ENZ[p.e].T) * gPH(p.pH, ENZ[p.e].pH);
    s.v = VMAX * f * s.S / (KM + s.S);
    s.S = Math.max(0, s.S - s.v * dt);
    s.t += dt;
  },
  done: (s) => s.S < 0.01 * s.S0 || s.t > 60,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f8f7f2');
    const z = ENZ[p.e], left = s.S / s.S0;
    // ống nghiệm: thử iodine (tinh bột: xanh tím → vàng nâu) hoặc protein (đục → trong)
    const tx = 70, ty = 50, tw = 64, th = H - 140;
    const mix = (a, b, t) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;
    const col = p.e === 'pepsin' ? mix([235, 235, 228], [214, 222, 236], left) : mix([201, 162, 39], [42, 44, 110], left);
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(tx, ty + th * 0.25, tw, th * 0.75, [0, 0, 32, 32]); ctx.fill();
    ctx.strokeStyle = '#7f8796'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + th - 32); ctx.arc(tx + tw / 2, ty + th - 32, tw / 2, Math.PI, 0, true); ctx.lineTo(tx + tw, ty); ctx.stroke();
    D.text(ctx, p.e === 'pepsin' ? pick({ en: 'cloudy = protein left', vi: 'đục = còn protein' }) : pick({ en: 'iodine test', vi: 'thử bằng iodine' }), tx + tw / 2, ty - 14, { align: 'center', size: 11, weight: 700 });
    D.text(ctx, `${pick(z.sub)}: ${n(left * 100, 0)} %`, tx + tw / 2, ty + th + 16, { align: 'center', size: 12, weight: 700 });
    // nhiệt kế + pH
    D.text(ctx, `${n(p.T, 0)} °C · pH ${n(p.pH, 1)}`, tx + tw / 2, ty + th + 36, { align: 'center', size: 12, color: '#6b7280' });
    // đồ thị: tốc độ theo nhiệt độ và theo pH (đường cong của enzyme đang chọn), điểm đỏ = điều kiện hiện tại
    const gx = 230, gw = W - gx - 30, gh = (H - 150) / 2;
    if (gw > 160) {
      const rT = []; for (let T = 0; T <= 90; T += 1) rT.push([T, 100 * relRate(p.e, T, p.pH, p.S)]);
      const rP = []; for (let q = 1; q <= 12; q += 0.1) rP.push([q, 100 * relRate(p.e, p.T, q, p.S)]);
      D.plot(ctx, gx + 40, 44, gw - 52, gh, { xMax: 90, yMax: 100, xLabel: 'T (°C)', yLabel: pick({ en: 'rate %', vi: 'tốc độ %' }), title: pick({ en: 'Rate vs temperature', vi: 'Tốc độ theo nhiệt độ' }), series: [{ pts: rT, color: '#e2533f', width: 2.4 }], marker: [p.T, 100 * relRate(p.e, p.T, p.pH, p.S)] });
      D.plot(ctx, gx + 40, 44 + gh + 70, gw - 52, gh, { xMax: 12, yMax: 100, xLabel: 'pH', yLabel: pick({ en: 'rate %', vi: 'tốc độ %' }), title: pick({ en: 'Rate vs pH', vi: 'Tốc độ theo pH' }), series: [{ pts: rP, color: '#3a8fd0', width: 2.4 }], marker: [p.pH, 100 * relRate(p.e, p.T, p.pH, p.S)] });
    }
  },

  readouts: (s, p) => [
    { label: { en: 'Reaction rate (vs. maximum)', vi: 'Tốc độ phản ứng (so với tối đa)' }, value: 100 * relRate(p.e, p.T, p.pH, p.S), unit: '%', d: 0 },
    { label: { en: 'Substrate left', vi: 'Cơ chất còn lại' }, value: (100 * s.S) / s.S0, unit: '%', d: 0 },
    { label: { en: 'Optimum temperature', vi: 'Nhiệt độ tối ưu' }, value: ENZ[p.e].T, unit: '°C', d: 0 },
    { label: { en: 'Optimum pH', vi: 'pH tối ưu' }, value: ENZ[p.e].pH, unit: '', d: 1 },
  ],

  describe(s, p) {
    const z = ENZ[p.e], r = relRate(p.e, p.T, p.pH, p.S);
    if (p.T > z.T + 15) return { en: `At ${num(p.T, 0, 'en')} °C the enzyme is denatured: its shape (active site) changes, so it barely works (${num(r * 100, 0, 'en')} %).`, vi: `Ở ${num(p.T, 0, 'vi')} °C enzyme bị biến tính: cấu trúc (trung tâm hoạt động) bị thay đổi nên gần như mất hoạt tính (${num(r * 100, 0, 'vi')} %).` };
    if (p.T < z.T - 25) return { en: `At ${num(p.T, 0, 'en')} °C molecules move slowly, so the reaction is slow (${num(r * 100, 0, 'en')} %). The enzyme is not destroyed: warm it up and it works again.`, vi: `Ở ${num(p.T, 0, 'vi')} °C các phân tử chuyển động chậm nên phản ứng chậm (${num(r * 100, 0, 'vi')} %). Enzyme không bị phá huỷ: nâng nhiệt độ lên thì hoạt động trở lại.` };
    if (Math.abs(p.pH - z.pH) > 2.5) return { en: `pH ${num(p.pH, 1, 'en')} is far from the optimum (pH ${num(z.pH, 1, 'en')}), so activity is low (${num(r * 100, 0, 'en')} %).`, vi: `pH ${num(p.pH, 1, 'vi')} khác xa pH tối ưu (${num(z.pH, 1, 'vi')}) nên hoạt tính thấp (${num(r * 100, 0, 'vi')} %).` };
    if (s.S < 0.01 * s.S0) return { en: `All the ${z.sub.en} has been broken down.`, vi: `Toàn bộ ${z.sub.vi} đã bị phân giải.` };
    return { en: `Near the optimum, ${z.en} works fast (${num(r * 100, 0, 'en')} %): the ${z.sub.en} is broken down quickly.`, vi: `Gần điều kiện tối ưu, ${z.vi} hoạt động mạnh (${num(r * 100, 0, 'vi')} %): ${z.sub.vi} bị phân giải nhanh.` };
  },

  ideas: [
    { en: 'Enzymes are biological catalysts (mostly proteins) that speed up reactions in the cell.', vi: 'Enzyme là chất xúc tác sinh học (phần lớn là protein), làm tăng tốc độ phản ứng trong tế bào.' },
    { en: 'Each enzyme has an optimum temperature and pH where it works fastest.', vi: 'Mỗi enzyme có nhiệt độ và pH tối ưu, tại đó enzyme hoạt động mạnh nhất.' },
    { en: 'Too high a temperature or the wrong pH changes the active site: the enzyme is denatured.', vi: 'Nhiệt độ quá cao hoặc pH không phù hợp làm biến đổi trung tâm hoạt động: enzyme bị biến tính.' },
    { en: 'More substrate increases the rate until all enzyme molecules are busy (the rate levels off).', vi: 'Tăng nồng độ cơ chất làm tăng tốc độ phản ứng cho tới khi enzyme bão hoà (tốc độ không tăng nữa).' },
  ],
  vocab: [
    { en: 'enzyme', ipa: '/ˈen.zaɪm/', vi: 'enzyme', ex: { en: 'Amylase is an enzyme that breaks down starch.', vi: 'Amylase là enzyme phân giải tinh bột.' } },
    { en: 'substrate', ipa: '/ˈsʌb.streɪt/', vi: 'cơ chất', ex: { en: 'Starch is the substrate of amylase.', vi: 'Tinh bột là cơ chất của amylase.' } },
    { en: 'active site', ipa: '/ˈæk.tɪv ˌsaɪt/', vi: 'trung tâm hoạt động', ex: { en: 'The substrate binds to the active site.', vi: 'Cơ chất liên kết với trung tâm hoạt động.' } },
    { en: 'optimum', ipa: '/ˈɒp.tɪ.məm/', vi: 'tối ưu', ex: { en: 'The optimum temperature of amylase is about 37 °C.', vi: 'Nhiệt độ tối ưu của amylase khoảng 37 °C.' } },
    { en: 'denature', ipa: '/diːˈneɪ.tʃər/', vi: 'biến tính', ex: { en: 'High heat denatures enzymes.', vi: 'Nhiệt độ cao làm enzyme biến tính.' } },
    { en: 'catalyst', ipa: '/ˈkæt.əl.ɪst/', vi: 'chất xúc tác', ex: { en: 'Enzymes are biological catalysts.', vi: 'Enzyme là chất xúc tác sinh học.' } },
  ],
  quiz: [
    {
      q: { en: 'Amylase is kept at 0 °C, then warmed to 37 °C. Its activity…', vi: 'Amylase để ở 0 °C rồi đưa về 37 °C. Hoạt tính của nó…' },
      options: [{ en: 'returns, because it was not denatured', vi: 'phục hồi, vì chưa bị biến tính' }, { en: 'is lost forever', vi: 'mất vĩnh viễn' }, { en: 'is always zero', vi: 'luôn bằng 0' }],
      answer: 0,
    },
    {
      q: { en: 'Why does pepsin work in the stomach but not in the small intestine (pH about 8)?', vi: 'Vì sao pepsin hoạt động ở dạ dày nhưng không hoạt động ở ruột non (pH khoảng 8)?' },
      options: [{ en: 'Its optimum pH is about 2', vi: 'Vì pH tối ưu của pepsin khoảng 2' }, { en: 'The intestine is too cold', vi: 'Vì ruột non quá lạnh' }, { en: 'There is no protein there', vi: 'Vì ở đó không có protein' }],
      answer: 0,
    },
    {
      q: { en: 'At 80 °C amylase stops working because…', vi: 'Ở 80 °C amylase ngừng hoạt động vì…' },
      options: [{ en: 'its active site is changed (denatured)', vi: 'trung tâm hoạt động bị biến đổi (biến tính)' }, { en: 'there is too much substrate', vi: 'có quá nhiều cơ chất' }, { en: 'the pH is too high', vi: 'pH quá cao' }],
      answer: 0,
    },
  ],
};
export default sim;
