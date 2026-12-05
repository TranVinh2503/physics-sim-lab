/* Hô hấp tế bào và lên men (Bài 14, 21, 23): bình nấm men + dung dịch đường, bóng bay trên miệng bình.
   - Có O₂ (hiếu khí): C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O, nhiều ATP (khoảng 30–32 ATP/glucose, theo cách viết của sách mới – giáo viên xác nhận).
   - Không có O₂ (lên men rượu): C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂, chỉ 2 ATP/glucose. Nấm men phải dùng nhiều đường hơn để có cùng năng lượng.
   Tốc độ phụ thuộc nhiệt độ (tối ưu khoảng 30–35 °C, nấm men chết trên khoảng 50 °C) – mô hình minh hoạ. */
import { draw as D, num, pick, n } from '../../engine/core';

export const fYeast = (T) => (T >= 50 ? 0 : T <= 32 ? Math.exp(-Math.pow((T - 32) / 14, 2)) : Math.exp(-Math.pow((T - 32) / 9, 2)));
const ATP = { aerobic: 32, anaerobic: 2 };
const CO2_PER_GLU = { aerobic: 6, anaerobic: 2 };
/* Tốc độ dùng đường (g/s): lên men được ít ATP hơn nên phải dùng đường nhanh hơn. Tỉ lệ thật ~16 lần (32/2);
   ở đây thu nhỏ còn ~4 lần (căn bậc hai) để cả hai điều kiện đều quan sát được trong 1–2 phút. */
const useRate = (o2) => 0.23 * Math.sqrt(6 / ATP[o2]);

const sim = {
  id: 'respiration',
  subject: 'biology',
  grade: 10,
  topic: 'bio-energy',
  thumbT: 6,
  title: { en: 'Cellular respiration and fermentation (yeast)', vi: 'Hô hấp tế bào và lên men (nấm men)' },
  summary: {
    en: 'Yeast breaks down sugar with or without oxygen. Compare the CO₂ in the balloon, the alcohol made and the ATP gained.',
    vi: 'Nấm men phân giải đường khi có và khi không có oxygen. So sánh lượng CO₂ trong bóng, rượu tạo ra và ATP thu được.',
  },
  controls: [
    { type: 'choice', key: 'o2', label: { en: 'Oxygen', vi: 'Oxygen' }, value: 'anaerobic', reset: true, options: [
      { value: 'aerobic', label: { en: 'With oxygen (aerobic respiration)', vi: 'Có O₂ (hô hấp hiếu khí)' } },
      { value: 'anaerobic', label: { en: 'No oxygen (alcoholic fermentation)', vi: 'Không có O₂ (lên men rượu)' } },
    ] },
    { type: 'slider', key: 'T', label: { en: 'Temperature', vi: 'Nhiệt độ' }, min: 5, max: 60, step: 5, value: 30, unit: '°C', reset: true },
    { type: 'slider', key: 'G', label: { en: 'Sugar in the flask', vi: 'Lượng đường trong bình' }, min: 2, max: 20, step: 2, value: 10, unit: 'g', reset: true },
  ],
  hint: { en: 'Compare the two conditions at 30 °C: which uses up the sugar faster? Which makes alcohol?', vi: 'So sánh hai điều kiện ở 30 °C: điều kiện nào dùng hết đường nhanh hơn? Điều kiện nào tạo rượu?' },

  init(p) { return { t: 0, glu: p.G, co2: 0, eth: 0, atp: 0 }; },
  step(s, dt, p) {
    const f = fYeast(p.T);
    if (f <= 0 || s.glu <= 0) { s.t += dt; return; }
    const use = Math.min(s.glu, useRate(p.o2) * f * dt);
    s.glu -= use;
    s.co2 += use * CO2_PER_GLU[p.o2] * 0.12; // lít, quy đổi minh hoạ
    if (p.o2 === 'anaerobic') s.eth += use * 0.51; // g ethanol (≈ 0,51 g/g glucose)
    s.atp += use * ATP[p.o2];
    s.t += dt;
  },
  done: (s) => s.glu <= 1e-6 || s.t > 150,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#faf7f0');
    const fx = 150, base = H - 60, r = Math.min(110, H * 0.25);
    // bóng bay trên cổ bình: thể tích ∝ CO₂
    const vol = Math.min(s.co2 / 6, 1), br = 14 + 70 * Math.cbrt(vol), neckTop = base - r * 2 - 50;
    ctx.fillStyle = '#e8566c'; ctx.beginPath(); ctx.ellipse(fx, neckTop - br, br * 0.85, br, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(fx - br * 0.3, neckTop - br * 1.35, br * 0.18, br * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
    // bình tam giác
    ctx.fillStyle = `rgba(233,${210 - 30 * (s.glu / p.G)},140,.75)`;
    ctx.beginPath(); ctx.moveTo(fx - 18, neckTop); ctx.lineTo(fx + 18, neckTop); ctx.lineTo(fx + 18, base - r * 1.2); ctx.lineTo(fx + r, base); ctx.lineTo(fx - r, base); ctx.lineTo(fx - 18, base - r * 1.2); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillRect(fx - r, base - r * 1.1, 2 * r, r * 1.1); ctx.restore();
    ctx.strokeStyle = '#7f8796'; ctx.lineWidth = 2; ctx.stroke();
    // tế bào nấm men + bọt khí
    const f = fYeast(p.T);
    for (let i = 0; i < 26; i++) {
      const x = fx + ((i * 47) % 100 - 50) / 50 * r * 0.7, y = base - 10 - ((i * 31) % 70);
      ctx.fillStyle = f > 0 ? '#c89b5e' : '#9b9b9b'; ctx.beginPath(); ctx.ellipse(x, y, 5, 4, i, 0, Math.PI * 2); ctx.fill();
      if (f > 0 && s.glu > 0) { const by = y - ((s.t * 40 * f + i * 13) % 60); ctx.strokeStyle = 'rgba(80,110,150,.5)'; ctx.beginPath(); ctx.arc(x + 3, by, 2, 0, Math.PI * 2); ctx.stroke(); }
    }
    D.text(ctx, p.o2 === 'aerobic' ? pick({ en: 'air pumped in', vi: 'có sục khí' }) : pick({ en: 'sealed, no oxygen', vi: 'đậy kín, không có O₂' }), fx, base + 18, { align: 'center', size: 12, weight: 700 });
    // cột so sánh
    const x0 = 330;
    D.text(ctx, pick({ en: 'Products so far', vi: 'Sản phẩm thu được' }), x0, 36, { weight: 800 });
    D.bars(ctx, x0, 56, Math.max(200, W - x0 - 40), 170, [
      { label: pick({ en: 'sugar left (g)', vi: 'đường còn (g)' }), value: s.glu, color: '#d6a51f' },
      { label: 'CO₂ (L)', value: s.co2, color: '#3a8fd0' },
      { label: pick({ en: 'alcohol (g)', vi: 'rượu (g)' }), value: s.eth, color: '#a05fd0' },
    ], Math.max(p.G, 8), '');
    D.text(ctx, `ATP: ${n(ATP[p.o2], 0)} ${pick({ en: 'per glucose', vi: 'trên 1 glucose' })}`, x0, 270, { weight: 800, color: p.o2 === 'aerobic' ? '#1f8a4c' : '#c0302a' });
    D.text(ctx, p.o2 === 'aerobic' ? 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O' : 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂', x0, 296, { size: 14, weight: 700, color: '#1d3a5f' });
    if (f <= 0) D.text(ctx, pick({ en: '⚠ Too hot: the yeast cells are dead', vi: '⚠ Quá nóng: nấm men đã chết' }), x0, 324, { weight: 800, color: '#c0302a' });
  },

  readouts: (s, p) => [
    { label: { en: 'Sugar left', vi: 'Đường còn lại' }, value: s.glu, unit: 'g', d: 1 },
    { label: { en: 'CO₂ produced', vi: 'CO₂ sinh ra' }, value: s.co2, unit: 'L', d: 2 },
    { label: { en: 'Alcohol (ethanol)', vi: 'Rượu (ethanol)' }, value: s.eth, unit: 'g', d: 1 },
    { label: { en: 'ATP per glucose', vi: 'ATP trên 1 glucose' }, value: ATP[p.o2], unit: '', d: 0 },
  ],

  describe(s, p) {
    if (fYeast(p.T) <= 0) return { en: `At ${num(p.T, 0, 'en')} °C the yeast cells die: no respiration, no CO₂, the balloon stays flat.`, vi: `Ở ${num(p.T, 0, 'vi')} °C nấm men bị chết: không hô hấp, không có CO₂, bóng không phồng.` };
    if (s.glu <= 1e-6) return p.o2 === 'anaerobic'
      ? { en: 'All the sugar is used. Without oxygen, the yeast made alcohol and CO₂, and only 2 ATP per glucose – so it had to use sugar fast.', vi: 'Đường đã hết. Không có oxygen, nấm men tạo rượu và CO₂, chỉ được 2 ATP từ 1 glucose nên phải dùng đường rất nhanh.' }
      : { en: 'All the sugar is used. With oxygen, glucose was fully broken down to CO₂ and water, releasing much more ATP.', vi: 'Đường đã hết. Có oxygen, glucose bị phân giải hoàn toàn thành CO₂ và nước, giải phóng nhiều ATP hơn hẳn.' };
    return p.o2 === 'anaerobic'
      ? { en: 'No oxygen: alcoholic fermentation. CO₂ inflates the balloon and alcohol builds up in the flask.', vi: 'Không có oxygen: lên men rượu. CO₂ làm bóng phồng lên, rượu tích luỹ trong bình.' }
      : { en: 'With oxygen: aerobic respiration in the mitochondria. Sugar is used slowly because each glucose gives a lot of ATP.', vi: 'Có oxygen: hô hấp hiếu khí trong ti thể. Đường được dùng chậm vì mỗi glucose cho rất nhiều ATP.' };
  },

  ideas: [
    { en: 'Cellular respiration breaks down glucose to release energy stored as ATP.', vi: 'Hô hấp tế bào phân giải glucose, giải phóng năng lượng tích luỹ trong ATP.' },
    { en: 'Aerobic respiration (with O₂) happens mainly in mitochondria and gives much more ATP.', vi: 'Hô hấp hiếu khí (có O₂) diễn ra chủ yếu trong ti thể, tạo nhiều ATP.' },
    { en: 'Fermentation (no O₂) happens in the cytoplasm and gives only 2 ATP per glucose.', vi: 'Lên men (không có O₂) diễn ra trong tế bào chất, chỉ tạo 2 ATP từ 1 glucose.' },
    { en: 'Yeast fermentation is used to make bread, rice wine and beer.', vi: 'Lên men của nấm men được ứng dụng làm bánh mì, rượu, bia.' },
  ],
  vocab: [
    { en: 'respiration', ipa: '/ˌres.pəˈreɪ.ʃən/', vi: 'hô hấp', ex: { en: 'Respiration releases energy from glucose.', vi: 'Hô hấp giải phóng năng lượng từ glucose.' } },
    { en: 'fermentation', ipa: '/ˌfɜː.menˈteɪ.ʃən/', vi: 'sự lên men', ex: { en: 'Yeast carries out fermentation without oxygen.', vi: 'Nấm men lên men khi không có oxygen.' } },
    { en: 'aerobic', ipa: '/eəˈrəʊ.bɪk/', vi: 'hiếu khí', ex: { en: 'Aerobic respiration needs oxygen.', vi: 'Hô hấp hiếu khí cần oxygen.' } },
    { en: 'anaerobic', ipa: '/ˌæn.əˈrəʊ.bɪk/', vi: 'kị khí', ex: { en: 'Fermentation is anaerobic.', vi: 'Lên men là quá trình kị khí.' } },
    { en: 'yeast', ipa: '/jiːst/', vi: 'nấm men', ex: { en: 'Yeast makes bread rise.', vi: 'Nấm men làm bánh mì nở.' } },
    { en: 'ethanol', ipa: '/ˈeθ.ə.nɒl/', vi: 'rượu ethanol', ex: { en: 'Fermentation produces ethanol.', vi: 'Lên men tạo ra ethanol.' } },
  ],
  quiz: [
    {
      q: { en: 'Why does the balloon inflate?', vi: 'Vì sao bóng bay phồng lên?' },
      options: [{ en: 'Yeast releases CO₂', vi: 'Nấm men thải ra CO₂' }, { en: 'Yeast releases O₂', vi: 'Nấm men thải ra O₂' }, { en: 'The sugar evaporates', vi: 'Đường bay hơi' }],
      answer: 0,
    },
    {
      q: { en: 'How many ATP does fermentation produce from one glucose?', vi: 'Lên men tạo bao nhiêu ATP từ một phân tử glucose?' },
      options: [{ en: '2', vi: '2' }, { en: '6', vi: '6' }, { en: 'about 30', vi: 'khoảng 30' }],
      answer: 0,
    },
    {
      q: { en: 'At 60 °C the balloon does not inflate because…', vi: 'Ở 60 °C bóng không phồng vì…' },
      options: [{ en: 'the yeast cells are killed', vi: 'nấm men bị chết' }, { en: 'there is no sugar', vi: 'không có đường' }, { en: 'CO₂ cannot form when it is hot', vi: 'nhiệt độ cao không tạo được CO₂' }],
      answer: 0,
    },
  ],
};
export default sim;
