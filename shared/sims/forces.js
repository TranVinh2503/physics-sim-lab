/* Tổng hợp và phân tích lực, cân bằng lực (Bài 13, 22): hai lực đồng quy F₁, F₂ hợp với nhau góc α.
   F = √(F₁² + F₂² + 2F₁F₂cosα). Bật "lực cân bằng" để thêm F₃ = −F⃗. */
import { draw as D, num, pick, n, deg } from '../engine/core';

const resultant = (p) => {
  const a = p.alpha * deg;
  const x = p.F1 + p.F2 * Math.cos(a), y = p.F2 * Math.sin(a);
  return { x, y, F: Math.hypot(x, y), dir: Math.atan2(y, x) / deg };
};

const sim = {
  id: 'forces',
  grade: 10,
  topic: 'mech',
  static: true,
  title: { en: 'Adding forces and equilibrium', vi: 'Tổng hợp lực và cân bằng lực' },
  summary: {
    en: 'Add two forces with the parallelogram rule, then add a third force to balance them.',
    vi: 'Tổng hợp hai lực bằng quy tắc hình bình hành, rồi thêm lực thứ ba để cân bằng chúng.',
  },
  controls: [
    { type: 'slider', key: 'F1', label: { en: 'Force F₁', vi: 'Lực F₁' }, min: 0, max: 10, step: 0.5, value: 6, unit: 'N' },
    { type: 'slider', key: 'F2', label: { en: 'Force F₂', vi: 'Lực F₂' }, min: 0, max: 10, step: 0.5, value: 8, unit: 'N' },
    { type: 'slider', key: 'alpha', label: { en: 'Angle α between them', vi: 'Góc α giữa hai lực' }, min: 0, max: 180, step: 5, value: 90, unit: '°' },
    { type: 'check', key: 'para', label: { en: 'Show parallelogram', vi: 'Hiện hình bình hành' }, value: true },
    { type: 'check', key: 'bal', label: { en: 'Add a balancing force F₃', vi: 'Thêm lực cân bằng F₃' }, value: false },
  ],
  init: () => ({}),
  step() {},

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f8f9fd');
    const r = resultant(p), a = p.alpha * deg;
    const k = Math.min(W, H) / 2 / 12.5;
    const ox = W / 2 - 40, oy = H / 2 + 50;
    // lưới
    ctx.strokeStyle = '#eceff6';
    for (let x = ox % (k * 2); x < W; x += k * 2) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = oy % (k * 2); y < H; y += k * 2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const P = (x, y) => [ox + x * k, oy - y * k];
    const [x1, y1] = P(p.F1, 0), [x2, y2] = P(p.F2 * Math.cos(a), p.F2 * Math.sin(a)), [xr, yr] = P(r.x, r.y);
    if (p.para) { D.dashed(ctx, x1, y1, xr, yr, '#a8b0c4'); D.dashed(ctx, x2, y2, xr, yr, '#a8b0c4'); }
    D.arrow(ctx, ox, oy, x1, y1, '#2f5bea', 4);
    D.arrow(ctx, ox, oy, x2, y2, '#e08a1e', 4);
    D.arrow(ctx, ox, oy, xr, yr, '#1f8a4c', 4.5);
    if (p.bal) { const [xb, yb] = P(-r.x, -r.y); D.arrow(ctx, ox, oy, xb, yb, '#c0302a', 4); D.text(ctx, `F₃ = ${n(r.F, 1)} N`, xb - 6, yb + 16, { color: '#c0302a', weight: 700, align: 'center' }); }
    ctx.fillStyle = '#3b4256'; ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI * 2); ctx.fill();
    D.text(ctx, `F₁ = ${n(p.F1, 1)} N`, x1 + 8, y1 + 16, { color: '#2f5bea', weight: 700 });
    D.text(ctx, `F₂ = ${n(p.F2, 1)} N`, x2 + 8, y2 - 12, { color: '#e08a1e', weight: 700 });
    D.text(ctx, `F = ${n(r.F, 2)} N`, xr + 10, yr - 4, { color: '#1f8a4c', weight: 800, bg: 'rgba(255,255,255,.85)' });
    // cung góc
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 30, -a, 0); ctx.stroke();
    D.text(ctx, `α = ${p.alpha}°`, ox + 36 * Math.cos(a / 2), oy - 36 * Math.sin(a / 2) - 6, { size: 12, color: '#4b5470', weight: 700 });
    if (p.bal) D.text(ctx, pick({ en: 'Net force = 0 → equilibrium', vi: 'Hợp lực = 0 → vật cân bằng' }), 16, 24, { weight: 700, color: '#c0302a' });
  },

  readouts: (s, p) => {
    const r = resultant(p);
    return [
      { label: { en: 'Resultant F', vi: 'Hợp lực F' }, value: r.F, unit: 'N' },
      { label: { en: 'Angle of F from F₁', vi: 'Góc giữa F và F₁' }, value: r.dir, unit: '°', d: 1 },
      { label: { en: 'Smallest possible |F₁ − F₂|', vi: 'Nhỏ nhất |F₁ − F₂|' }, value: Math.abs(p.F1 - p.F2), unit: 'N' },
      { label: { en: 'Largest possible F₁ + F₂', vi: 'Lớn nhất F₁ + F₂' }, value: p.F1 + p.F2, unit: 'N' },
      { label: { en: 'Net force (with F₃)', vi: 'Hợp lực (kể cả F₃)' }, value: p.bal ? 0 : r.F, unit: 'N' },
    ];
  },

  describe(s, p) {
    const r = resultant(p), e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    if (p.alpha === 0) return { en: `Same direction: the forces simply add, F = F₁ + F₂ = ${e(r.F)} N.`, vi: `Cùng hướng: hai lực cộng trực tiếp, F = F₁ + F₂ = ${v(r.F)} N.` };
    if (p.alpha === 180) return { en: `Opposite directions: F = |F₁ − F₂| = ${e(r.F)} N.`, vi: `Ngược hướng: F = |F₁ − F₂| = ${v(r.F)} N.` };
    if (p.alpha === 90) return { en: `Perpendicular forces: F = √(F₁² + F₂²) = ${e(r.F)} N.`, vi: `Hai lực vuông góc: F = √(F₁² + F₂²) = ${v(r.F)} N.` };
    return { en: `The resultant is the diagonal of the parallelogram: ${e(r.F)} N. A larger angle α gives a smaller resultant.`, vi: `Hợp lực là đường chéo của hình bình hành: ${v(r.F)} N. Góc α càng lớn thì hợp lực càng nhỏ.` };
  },

  ideas: [
    { en: 'Forces are vectors. Two forces acting at one point add by the parallelogram rule.', vi: 'Lực là đại lượng vectơ. Hai lực đồng quy được tổng hợp theo quy tắc hình bình hành.' },
    { en: 'F² = F₁² + F₂² + 2F₁F₂·cos α, and |F₁ − F₂| ≤ F ≤ F₁ + F₂.', vi: 'F² = F₁² + F₂² + 2F₁F₂·cos α, và |F₁ − F₂| ≤ F ≤ F₁ + F₂.' },
    { en: 'An object is in equilibrium when the net force is zero.', vi: 'Vật cân bằng khi hợp lực tác dụng lên nó bằng 0.' },
    { en: 'Resolving a force: replace it by two components, e.g. Fx = F·cos α and Fy = F·sin α.', vi: 'Phân tích lực: thay một lực bằng hai thành phần, ví dụ Fx = F·cos α và Fy = F·sin α.' },
  ],
  vocab: [
    { en: 'resultant force', ipa: '/rɪˌzʌl.tənt ˈfɔːs/', vi: 'hợp lực', ex: { en: 'The resultant force is 10 N.', vi: 'Hợp lực bằng 10 N.' } },
    { en: 'parallelogram', ipa: '/ˌpær.əˈlel.ə.ɡræm/', vi: 'hình bình hành', ex: { en: 'Draw a parallelogram to add the two forces.', vi: 'Vẽ hình bình hành để tổng hợp hai lực.' } },
    { en: 'equilibrium', ipa: '/ˌiː.kwɪˈlɪb.ri.əm/', vi: 'trạng thái cân bằng', ex: { en: 'The lamp hangs in equilibrium.', vi: 'Chiếc đèn treo ở trạng thái cân bằng.' } },
    { en: 'component', ipa: '/kəmˈpəʊ.nənt/', vi: 'thành phần', ex: { en: 'Find the horizontal component of the force.', vi: 'Tìm thành phần nằm ngang của lực.' } },
    { en: 'balanced forces', ipa: '/ˌbæl.ənst ˈfɔː.sɪz/', vi: 'các lực cân bằng', ex: { en: 'Balanced forces do not change the motion.', vi: 'Các lực cân bằng không làm thay đổi chuyển động.' } },
    { en: 'newton', ipa: '/ˈnjuː.tən/', vi: 'niutơn (đơn vị lực)', ex: { en: 'Force is measured in newtons.', vi: 'Lực được đo bằng niutơn.' } },
  ],
  quiz: [
    {
      q: { en: 'F₁ = 6 N and F₂ = 8 N are perpendicular. The resultant is…', vi: 'F₁ = 6 N và F₂ = 8 N vuông góc với nhau. Hợp lực bằng…' },
      options: [{ en: '2 N', vi: '2 N' }, { en: '10 N', vi: '10 N' }, { en: '14 N', vi: '14 N' }],
      answer: 1, explain: { en: '√(36 + 64) = 10 N.', vi: '√(36 + 64) = 10 N.' },
    },
    {
      q: { en: 'Two forces of 5 N and 3 N. Which resultant is impossible?', vi: 'Hai lực 5 N và 3 N. Hợp lực nào không thể xảy ra?' },
      options: [{ en: '2 N', vi: '2 N' }, { en: '6 N', vi: '6 N' }, { en: '9 N', vi: '9 N' }],
      answer: 2, explain: { en: 'The resultant must be between 2 N and 8 N.', vi: 'Hợp lực phải nằm trong khoảng từ 2 N đến 8 N.' },
    },
    {
      q: { en: 'An object is in equilibrium when…', vi: 'Vật ở trạng thái cân bằng khi…' },
      options: [{ en: 'no forces act on it at all', vi: 'không có lực nào tác dụng' }, { en: 'the net force is zero', vi: 'hợp lực bằng 0' }, { en: 'it is moving fast', vi: 'nó chuyển động nhanh' }],
      answer: 1, explain: { en: 'Forces may act, but they cancel out.', vi: 'Có thể có nhiều lực tác dụng nhưng chúng triệt tiêu nhau.' },
    },
  ],
  verify: [[6, 8, 90], [5, 5, 60], [7, 3, 180], [4, 9, 120]].map(([F1, F2, alpha]) => ({
    quantity: { en: `Resultant: ${F1} N and ${F2} N at ${alpha}°`, vi: `Hợp lực: ${F1} N và ${F2} N, góc ${alpha}°` },
    params: { F1, F2, alpha, para: true, bal: false }, until: 0, measure: (s, p) => resultant(p).F,
    expected: (p) => Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos(p.alpha * deg)), unit: 'N', formula: 'F² = F₁² + F₂² + 2F₁F₂cosα',
  })),
};
export default sim;
