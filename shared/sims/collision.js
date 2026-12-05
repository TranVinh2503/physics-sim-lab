/* Động lượng, định luật bảo toàn động lượng (Bài 28, 29, 30): hai xe trên đệm khí va chạm.
   Đàn hồi: v₁' = ((m₁−m₂)v₁ + 2m₂v₂)/(m₁+m₂), v₂' = ((m₂−m₁)v₂ + 2m₁v₁)/(m₁+m₂).
   Mềm (dính nhau): v' = (m₁v₁ + m₂v₂)/(m₁+m₂). */
import { draw as D, num, pick, n } from '../engine/core';

const CART = 0.6, T_MAX = 8, LIM = 7;

export function after(p) {
  const M = p.m1 + p.m2;
  if (p.type === 'stick') { const v = (p.m1 * p.v1 + p.m2 * p.v2) / M; return [v, v]; }
  return [((p.m1 - p.m2) * p.v1 + 2 * p.m2 * p.v2) / M, ((p.m2 - p.m1) * p.v2 + 2 * p.m1 * p.v1) / M];
}

const sim = {
  id: 'collision',
  grade: 10,
  topic: 'mech',
  title: { en: 'Momentum and collisions', vi: 'Động lượng và va chạm' },
  summary: {
    en: 'Crash two carts on an air track. Check that the total momentum before and after the collision is the same.',
    vi: 'Cho hai xe trên đệm khí va chạm. Kiểm tra tổng động lượng trước và sau va chạm có bằng nhau không.',
  },
  autoplay: false,
  controls: [
    { type: 'slider', key: 'm1', label: { en: 'Mass of cart 1', vi: 'Khối lượng xe 1' }, min: 0.5, max: 4, step: 0.5, value: 1, unit: 'kg', reset: true },
    { type: 'slider', key: 'v1', label: { en: 'Velocity of cart 1', vi: 'Vận tốc xe 1' }, min: 0, max: 3, step: 0.5, value: 2, unit: 'm/s', reset: true },
    { type: 'slider', key: 'm2', label: { en: 'Mass of cart 2', vi: 'Khối lượng xe 2' }, min: 0.5, max: 4, step: 0.5, value: 2, unit: 'kg', reset: true },
    { type: 'slider', key: 'v2', label: { en: 'Velocity of cart 2', vi: 'Vận tốc xe 2' }, min: -3, max: 1, step: 0.5, value: 0, unit: 'm/s', reset: true },
    { type: 'choice', key: 'type', label: { en: 'Type of collision', vi: 'Loại va chạm' }, value: 'elastic', reset: true, options: [
      { value: 'elastic', label: { en: 'Elastic (bounce)', vi: 'Đàn hồi (nảy ra)' } },
      { value: 'stick', label: { en: 'Perfectly inelastic (stick together)', vi: 'Mềm (dính vào nhau)' } },
    ] },
  ],

  init: (p) => ({ t: 0, x1: -3, x2: 3, u1: p.v1, u2: p.v2, hit: false }),
  done: (s) => s.t >= T_MAX || (Math.abs(s.x1) > LIM && Math.abs(s.x2) > LIM),

  step(s, dt, p) {
    s.t += dt;
    s.x1 += s.u1 * dt; s.x2 += s.u2 * dt;
    if (!s.hit && s.x2 - s.x1 <= CART && s.u1 > s.u2) {
      [s.u1, s.u2] = after(p);
      s.hit = true;
      s.x1 = s.x2 - CART;
    }
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f8fc');
    const k = (W - 60) / (2 * LIM), cx = W / 2, ty = H * 0.42;
    ctx.fillStyle = '#9aa3b5'; ctx.fillRect(20, ty, W - 40, 10);
    for (let i = 30; i < W - 30; i += 14) { ctx.fillStyle = '#7d869a'; ctx.fillRect(i, ty + 3, 3, 3); }
    const cart = (x, m, c, lab) => {
      const px = cx + x * k, w = CART * k, h = 22 + m * 6;
      ctx.fillStyle = c; ctx.fillRect(px - w / 2, ty - h, w, h);
      D.text(ctx, `${lab} · ${n(m, 1)} kg`, px, ty - h - 12, { align: 'center', weight: 700, color: c, size: 12 });
      return px;
    };
    const p1 = cart(s.x1, p.m1, '#2f5bea', '1'), p2 = cart(s.x2, p.m2, '#e0453a', '2');
    if (p.type === 'stick') { ctx.fillStyle = '#555'; ctx.fillRect(p1 + (CART * k) / 2 - 4, ty - 16, 8, 8); }
    const vk = 40;
    if (Math.abs(s.u1) > 0.01) D.arrow(ctx, p1, ty + 30, p1 + s.u1 * vk, ty + 30, '#2f5bea', 3);
    if (Math.abs(s.u2) > 0.01) D.arrow(ctx, p2, ty + 48, p2 + s.u2 * vk, ty + 48, '#e0453a', 3);
    // cột động lượng
    const before = [p.m1 * p.v1, p.m2 * p.v2], now = [p.m1 * s.u1, p.m2 * s.u2];
    const pMax = Math.max(1, ...[...before, ...now, before[0] + before[1]].map(Math.abs));
    const bx = 40, by = H - 34, bw = (W - 80) / 2, sc = (H * 0.28) / pMax;
    const group = (vals, x, title) => {
      D.text(ctx, title, x + bw / 2 - 20, by - H * 0.3 - 18, { align: 'center', weight: 700, color: '#4b5470', size: 12 });
      const items = [[vals[0], '#2f5bea', 'p₁'], [vals[1], '#e0453a', 'p₂'], [vals[0] + vals[1], '#6b4fd6', 'Σp']];
      items.forEach(([v, c, l], i) => {
        const x0 = x + i * 60, h = v * sc, mid = by - H * 0.15;
        ctx.fillStyle = c; ctx.fillRect(x0, Math.min(mid, mid - h), 40, Math.abs(h));
        D.text(ctx, `${l} ${n(v, 1)}`, x0 + 20, h >= 0 ? mid + 14 : mid - 14, { align: 'center', size: 11, color: c, weight: 700 });
      });
      D.dashed(ctx, x - 6, by - H * 0.15, x + 180, by - H * 0.15, '#c3c9d6', 1);
    };
    group(before, bx, pick({ en: 'Before (kg·m/s)', vi: 'Trước va chạm (kg·m/s)' }));
    group(now, bx + bw, pick({ en: s.hit ? 'After (kg·m/s)' : 'Now (kg·m/s)', vi: s.hit ? 'Sau va chạm (kg·m/s)' : 'Hiện tại (kg·m/s)' }));
  },

  readouts: (s, p) => {
    const Kb = 0.5 * p.m1 * p.v1 ** 2 + 0.5 * p.m2 * p.v2 ** 2, Kn = 0.5 * p.m1 * s.u1 ** 2 + 0.5 * p.m2 * s.u2 ** 2;
    return [
      { label: { en: 'Velocity of cart 1', vi: 'Vận tốc xe 1' }, value: s.u1, unit: 'm/s' },
      { label: { en: 'Velocity of cart 2', vi: 'Vận tốc xe 2' }, value: s.u2, unit: 'm/s' },
      { label: { en: 'Total momentum before', vi: 'Tổng động lượng trước' }, value: p.m1 * p.v1 + p.m2 * p.v2, unit: 'kg·m/s' },
      { label: { en: 'Total momentum now', vi: 'Tổng động lượng hiện tại' }, value: p.m1 * s.u1 + p.m2 * s.u2, unit: 'kg·m/s' },
      { label: { en: 'Total kinetic energy now', vi: 'Tổng động năng hiện tại' }, value: Kn, unit: 'J' },
      { label: { en: 'Kinetic energy lost', vi: 'Động năng bị mất' }, value: Kb - Kn, unit: 'J' },
    ];
  },

  describe(s, p) {
    const e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    const P = p.m1 * p.v1 + p.m2 * p.v2;
    if (!s.hit) return { en: `Before the collision the total momentum is ${e(P)} kg·m/s. Predict the velocities after the crash.`, vi: `Trước va chạm, tổng động lượng là ${v(P)} kg·m/s. Hãy dự đoán vận tốc hai xe sau va chạm.` };
    if (p.type === 'stick') return { en: `The carts stuck together and move at ${e(s.u1)} m/s. Momentum is still ${e(P)} kg·m/s, but some kinetic energy turned into heat and sound.`, vi: `Hai xe dính vào nhau và chuyển động với ${v(s.u1)} m/s. Động lượng vẫn là ${v(P)} kg·m/s, nhưng một phần động năng đã chuyển thành nhiệt và âm thanh.` };
    return { en: `After the elastic collision: v₁' = ${e(s.u1)} m/s, v₂' = ${e(s.u2)} m/s. Both total momentum and total kinetic energy are conserved.`, vi: `Sau va chạm đàn hồi: v₁' = ${v(s.u1)} m/s, v₂' = ${v(s.u2)} m/s. Cả tổng động lượng và tổng động năng đều được bảo toàn.` };
  },

  ideas: [
    { en: 'Momentum p = m·v is a vector, measured in kg·m/s.', vi: 'Động lượng p = m·v là đại lượng vectơ, đơn vị kg·m/s.' },
    { en: 'In an isolated system, total momentum is conserved: m₁v₁ + m₂v₂ = m₁v₁\' + m₂v₂\'.', vi: 'Trong hệ kín (hệ cô lập), tổng động lượng được bảo toàn: m₁v₁ + m₂v₂ = m₁v₁\' + m₂v₂\'.' },
    { en: 'Elastic collision: kinetic energy is also conserved. Perfectly inelastic: the objects stick and kinetic energy is lost.', vi: 'Va chạm đàn hồi: động năng cũng bảo toàn. Va chạm mềm: hai vật dính nhau và động năng giảm.' },
    { en: 'Force and momentum: F·Δt = Δp (impulse).', vi: 'Lực và động lượng: F·Δt = Δp (xung lượng của lực).' },
  ],
  vocab: [
    { en: 'momentum', ipa: '/məˈmen.təm/', vi: 'động lượng', ex: { en: 'A heavy truck has a large momentum.', vi: 'Xe tải nặng có động lượng lớn.' } },
    { en: 'collision', ipa: '/kəˈlɪʒ.ən/', vi: 'va chạm', ex: { en: 'The two carts have a head-on collision.', vi: 'Hai xe va chạm trực diện.' } },
    { en: 'elastic collision', ipa: '/ɪˌlæs.tɪk kəˈlɪʒ.ən/', vi: 'va chạm đàn hồi', ex: { en: 'Billiard balls have nearly elastic collisions.', vi: 'Các quả bi-a va chạm gần như đàn hồi.' } },
    { en: 'inelastic collision', ipa: '/ˌɪn.ɪˌlæs.tɪk kəˈlɪʒ.ən/', vi: 'va chạm mềm (không đàn hồi)', ex: { en: 'In an inelastic collision, kinetic energy is lost.', vi: 'Trong va chạm mềm, động năng bị mất đi.' } },
    { en: 'isolated system', ipa: '/ˌaɪ.sə.leɪ.tɪd ˈsɪs.təm/', vi: 'hệ kín (hệ cô lập)', ex: { en: 'Momentum is conserved in an isolated system.', vi: 'Động lượng được bảo toàn trong hệ kín.' } },
    { en: 'impulse', ipa: '/ˈɪm.pʌls/', vi: 'xung lượng', ex: { en: 'Impulse equals the change in momentum.', vi: 'Xung lượng bằng độ biến thiên động lượng.' } },
  ],
  quiz: [
    {
      q: { en: 'A 2 kg ball moves at 3 m/s. Its momentum is…', vi: 'Quả bóng 2 kg chuyển động 3 m/s. Động lượng của nó là…' },
      options: [{ en: '1.5 kg·m/s', vi: '1,5 kg·m/s' }, { en: '6 kg·m/s', vi: '6 kg·m/s' }, { en: '9 kg·m/s', vi: '9 kg·m/s' }],
      answer: 1, explain: { en: 'p = m·v = 2 × 3 = 6 kg·m/s.', vi: 'p = m·v = 2 × 3 = 6 kg·m/s.' },
    },
    {
      q: { en: 'A 1 kg cart at 2 m/s hits and sticks to a resting 1 kg cart. Their common velocity is…', vi: 'Xe 1 kg chạy 2 m/s va vào và dính với xe 1 kg đang đứng yên. Vận tốc chung là…' },
      options: [{ en: '0.5 m/s', vi: '0,5 m/s' }, { en: '1 m/s', vi: '1 m/s' }, { en: '2 m/s', vi: '2 m/s' }],
      answer: 1, explain: { en: '1 × 2 = (1 + 1)v → v = 1 m/s.', vi: '1 × 2 = (1 + 1)v → v = 1 m/s.' },
    },
    {
      q: { en: 'In a perfectly inelastic collision, what is conserved?', vi: 'Trong va chạm mềm, đại lượng nào được bảo toàn?' },
      options: [{ en: 'Momentum only', vi: 'Chỉ động lượng' }, { en: 'Kinetic energy only', vi: 'Chỉ động năng' }, { en: 'Both', vi: 'Cả hai' }],
      answer: 0, explain: { en: 'Momentum is conserved; some kinetic energy becomes heat.', vi: 'Động lượng bảo toàn; một phần động năng chuyển thành nhiệt.' },
    },
  ],
  verify: [
    ...[[1, 2, 2, 0, 'elastic'], [2, 1.5, 1, -1, 'elastic'], [1, 2, 1, 0, 'stick'], [3, 1, 1, -2, 'stick']].map(([m1, v1, m2, v2, type]) => ({
      quantity: { en: `Cart 2 after (${type}): m₁ = ${m1}, v₁ = ${v1}, m₂ = ${m2}, v₂ = ${v2}`, vi: `Xe 2 sau va chạm (${type === 'stick' ? 'mềm' : 'đàn hồi'}): m₁ = ${m1}, v₁ = ${String(v1).replace('.', ',')}, m₂ = ${m2}, v₂ = ${v2}` },
      params: { m1, v1, m2, v2, type }, until: 4, measure: (s) => s.u2,
      expected: (p) => (p.type === 'stick' ? (p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2) : ((p.m2 - p.m1) * p.v2 + 2 * p.m1 * p.v1) / (p.m1 + p.m2)),
      unit: 'm/s', formula: p0Formula(type),
    })),
    {
      quantity: { en: 'Total momentum after an elastic collision (m₁ = 2, v₁ = 1.5, m₂ = 1, v₂ = −1)', vi: 'Tổng động lượng sau va chạm đàn hồi (m₁ = 2, v₁ = 1,5, m₂ = 1, v₂ = −1)' },
      params: { m1: 2, v1: 1.5, m2: 1, v2: -1, type: 'elastic' }, until: 4, measure: (s, p) => p.m1 * s.u1 + p.m2 * s.u2,
      expected: (p) => p.m1 * p.v1 + p.m2 * p.v2, unit: 'kg·m/s', formula: 'Σp sau = Σp trước',
    },
  ],
};
function p0Formula(type) { return type === 'stick' ? "v' = (m₁v₁ + m₂v₂)/(m₁ + m₂)" : "v₂' = ((m₂−m₁)v₂ + 2m₁v₁)/(m₁+m₂)"; }
export default sim;
