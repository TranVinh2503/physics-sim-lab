/* Động năng, thế năng, cơ năng, hiệu suất (Bài 25, 26, 27): viên bi lăn không ma sát (hoặc trượt có ma sát)
   trong máng tròn bán kính R. Biến góc θ: θ'' = −(g/R)·sinθ − ma sát. Ma sát trượt = μ·N với
   N = m(g·cosθ + R·θ'²). Nhiệt toả ra = công của lực ma sát. Tích phân RK4. */
import { draw as D, num, pick, n } from '../engine/core';

const R = 10, G = 9.8;

function deriv(th, om, mu) {
  const base = -(G / R) * Math.sin(th);
  if (!mu || om === 0) return base;
  const fr = (mu * (G * Math.cos(th) + R * om * om)) / R; // gia tốc góc do ma sát
  return base - Math.sign(om) * Math.max(fr, 0);
}

const sim = {
  id: 'energy',
  grade: 10,
  topic: 'mech',
  title: { en: 'Kinetic, potential and mechanical energy', vi: 'Động năng, thế năng và cơ năng' },
  summary: {
    en: 'Release a ball in a curved track. Watch kinetic and potential energy change into each other, and see where energy goes when there is friction.',
    vi: 'Thả viên bi trong máng cong. Quan sát động năng và thế năng chuyển hoá cho nhau, và xem năng lượng đi đâu khi có ma sát.',
  },
  autoplay: false,
  runLabel: { en: 'Release', vi: 'Thả' },
  controls: [
    { type: 'slider', key: 'h', label: { en: 'Release height h', vi: 'Độ cao thả h' }, min: 1, max: 10, step: 0.5, value: 5, unit: 'm', reset: true },
    { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 0.5, max: 5, step: 0.5, value: 1, unit: 'kg', reset: true },
    { type: 'choice', key: 'mu', label: { en: 'Friction', vi: 'Ma sát' }, value: 0, reset: true, options: [
      { value: 0, label: { en: 'None (μ = 0)', vi: 'Không có (μ = 0)' } },
      { value: 0.05, label: { en: 'Small (μ = 0.05)', vi: 'Nhỏ (μ = 0,05)' } },
      { value: 0.15, label: { en: 'Large (μ = 0.15)', vi: 'Lớn (μ = 0,15)' } },
    ] },
  ],

  init(p) {
    const th0 = -Math.acos(1 - p.h / R);
    return { t: 0, th: th0, om: 0, heat: 0, E0: p.m * G * p.h, vmax: 0, hRight: 0, stopped: false, trail: [] };
  },
  done: (s) => s.stopped || s.t > 60,

  step(s, dt, p) {
    if (s.stopped) return;
    const mu = p.mu;
    const th0 = s.th, om0 = s.om;
    const f = (th, om) => [om, deriv(th, om, mu)];
    const [a1, b1] = f(th0, om0);
    const [a2, b2] = f(th0 + (dt / 2) * a1, om0 + (dt / 2) * b1);
    const [a3, b3] = f(th0 + (dt / 2) * a2, om0 + (dt / 2) * b2);
    const [a4, b4] = f(th0 + dt * a3, om0 + dt * b3);
    let th = th0 + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    let om = om0 + (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    if (mu && Math.sign(om) !== Math.sign(om0) && om0 !== 0) {
      // vận tốc đổi chiều: nếu ma sát nghỉ đủ giữ vật thì dừng hẳn
      if (Math.abs(Math.tan(th)) <= mu) { om = 0; s.stopped = true; }
    }
    s.t += dt;
    s.th = th; s.om = om;
    const v = Math.abs(om) * R;
    s.vmax = Math.max(s.vmax, v);
    if (th > 0) s.hRight = Math.max(s.hRight, R * (1 - Math.cos(th)));
    // nhiệt = cơ năng ban đầu − cơ năng hiện tại (bảo toàn năng lượng toàn phần)
    const Ek = 0.5 * p.m * v * v, Ep = p.m * G * R * (1 - Math.cos(th));
    s.heat = mu ? Math.max(0, s.E0 - Ek - Ep) : 0;
    if (Math.abs(om) < 1e-3 && Math.abs(th) < 1e-3 && mu) s.stopped = true;
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f8fd');
    const barsW = Math.min(250, W * 0.34);
    const sceneW = W - barsW - 30;
    const k = Math.min((sceneW - 40) / (2 * R), (H - 70) / R);
    const cx = 20 + sceneW / 2, cy = H - 30 - R * k; // tâm máng
    const P = (th, r = R) => [cx + r * k * Math.sin(th), cy + r * k * Math.cos(th)];
    // vạch độ cao
    for (let y = 0; y <= R; y += 2) {
      const yy = cy + R * k - y * k;
      D.dashed(ctx, 20, yy, 20 + sceneW, yy, '#e5e9f2', 1, [2, 4]);
      D.text(ctx, `${y} m`, 24, yy - 7, { size: 10, color: '#9aa3b5' });
    }
    // máng
    ctx.strokeStyle = p.mu ? '#a07c52' : '#7a86a8';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, R * k + 9, Math.PI * 0, Math.PI); ctx.stroke();
    // mức độ cao ban đầu
    const yh = cy + R * k - p.h * k;
    D.dashed(ctx, 20, yh, 20 + sceneW, yh, '#e08a1e', 1.5);
    D.text(ctx, `h = ${n(p.h, 1)} m`, 20 + sceneW - 4, yh - 9, { align: 'right', color: '#b5650d', size: 12, weight: 700 });
    // bi
    const [bx, by] = P(s.th);
    ctx.fillStyle = '#ef4b4b';
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a82a2a'; ctx.lineWidth = 1.5; ctx.stroke();
    if (Math.abs(s.om) > 0.01) {
      const v = s.om * R, tx = Math.cos(s.th), ty = -Math.sin(s.th);
      D.arrow(ctx, bx, by, bx + tx * v * 6, by + ty * v * 6, '#2f5bea', 2.5);
    }
    // cột năng lượng
    const v = Math.abs(s.om) * R;
    const Ek = 0.5 * p.m * v * v, Ep = p.m * G * R * (1 - Math.cos(s.th));
    const items = [
      { label: pick({ en: 'KE', vi: 'Wđ' }), value: Ek, color: '#2f5bea' },
      { label: pick({ en: 'PE', vi: 'Wt' }), value: Ep, color: '#1f8a4c' },
      { label: pick({ en: 'Heat', vi: 'Nhiệt' }), value: s.heat, color: '#e0453a' },
      { label: pick({ en: 'ME', vi: 'W' }), value: Ek + Ep, color: '#6b4fd6' },
    ];
    D.bars(ctx, W - barsW - 10, 40, barsW, H - 110, items, s.E0 * 1.05, ' J');
    D.text(ctx, pick({ en: 'Energy (J)', vi: 'Năng lượng (J)' }), W - barsW - 10, 22, { weight: 700, color: '#4b5470' });
  },

  readouts: (s, p) => {
    const v = Math.abs(s.om) * R, Ek = 0.5 * p.m * v * v, Ep = p.m * G * R * (1 - Math.cos(s.th));
    return [
      { label: { en: 'Speed v', vi: 'Tốc độ v' }, value: v, unit: 'm/s' },
      { label: { en: 'Height', vi: 'Độ cao' }, value: R * (1 - Math.cos(s.th)), unit: 'm' },
      { label: { en: 'Kinetic energy ½mv²', vi: 'Động năng ½mv²' }, value: Ek, unit: 'J' },
      { label: { en: 'Potential energy mgh', vi: 'Thế năng mgh' }, value: Ep, unit: 'J' },
      { label: { en: 'Mechanical energy', vi: 'Cơ năng' }, value: Ek + Ep, unit: 'J' },
      { label: { en: 'Efficiency (ME kept)', vi: 'Hiệu suất (cơ năng còn lại)' }, value: ((Ek + Ep) / s.E0) * 100, unit: '%', d: 1 },
    ];
  },

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), vi = (x, d = 1) => num(x, d, 'vi');
    const v = Math.abs(s.om) * R, Ek = 0.5 * p.m * v * v, Ep = p.m * G * R * (1 - Math.cos(s.th));
    if (s.t === 0) return { en: `The ball has ${e(s.E0)} J of potential energy and no kinetic energy. Predict how high it will go on the other side, then press Release.`, vi: `Viên bi có thế năng ${vi(s.E0)} J và động năng bằng 0. Hãy dự đoán bi lên được độ cao bao nhiêu ở phía bên kia, rồi bấm Thả.` };
    if (s.stopped) return { en: `The ball has stopped. Friction turned all ${e(s.heat)} J of lost mechanical energy into heat.`, vi: `Viên bi đã dừng. Ma sát đã biến ${vi(s.heat)} J cơ năng bị mất thành nhiệt năng.` };
    if (!p.mu) return { en: `KE = ${e(Ek)} J, PE = ${e(Ep)} J. Their sum is always ${e(Ek + Ep)} J: mechanical energy is conserved.`, vi: `Wđ = ${vi(Ek)} J, Wt = ${vi(Ep)} J. Tổng của chúng luôn bằng ${vi(Ek + Ep)} J: cơ năng được bảo toàn.` };
    return { en: `Friction is changing mechanical energy into heat (${e(s.heat)} J so far). The ball cannot climb back to h = ${e(p.h)} m.`, vi: `Ma sát đang chuyển cơ năng thành nhiệt (đến giờ ${vi(s.heat)} J). Viên bi không thể lên lại độ cao h = ${vi(p.h)} m.` };
  },

  ideas: [
    { en: 'Kinetic energy: Wđ = ½·m·v². Gravitational potential energy: Wt = m·g·h.', vi: 'Động năng: Wđ = ½·m·v². Thế năng trọng trường: Wt = m·g·h.' },
    { en: 'Mechanical energy W = Wđ + Wt. With only gravity doing work, W stays constant.', vi: 'Cơ năng W = Wđ + Wt. Khi chỉ có trọng lực sinh công, W được bảo toàn.' },
    { en: 'When KE goes up, PE goes down by the same amount, so the total does not change.', vi: 'Khi động năng tăng thì thế năng giảm đúng bấy nhiêu, nên tổng không đổi.' },
    { en: 'Friction changes part of the mechanical energy into heat. Efficiency H = useful energy ÷ total energy × 100%.', vi: 'Ma sát chuyển một phần cơ năng thành nhiệt năng. Hiệu suất H = năng lượng có ích ÷ năng lượng toàn phần × 100%.' },
  ],

  vocab: [
    { en: 'kinetic energy', ipa: '/kɪˌnet.ɪk ˈen.ə.dʒi/', vi: 'động năng', ex: { en: 'The ball has the most kinetic energy at the bottom.', vi: 'Viên bi có động năng lớn nhất ở đáy máng.' } },
    { en: 'potential energy', ipa: '/pəˌten.ʃəl ˈen.ə.dʒi/', vi: 'thế năng', ex: { en: 'Potential energy depends on the height.', vi: 'Thế năng phụ thuộc vào độ cao.' } },
    { en: 'mechanical energy', ipa: '/məˌkæn.ɪ.kəl ˈen.ə.dʒi/', vi: 'cơ năng', ex: { en: 'Without friction, mechanical energy is conserved.', vi: 'Khi không có ma sát, cơ năng được bảo toàn.' } },
    { en: 'conservation of energy', ipa: '/ˌkɒn.səˈveɪ.ʃən əv ˈen.ə.dʒi/', vi: 'sự bảo toàn năng lượng', ex: { en: 'Conservation of energy means energy is never lost, only changed.', vi: 'Bảo toàn năng lượng nghĩa là năng lượng không mất đi, chỉ chuyển hoá.' } },
    { en: 'efficiency', ipa: '/ɪˈfɪʃ.ən.si/', vi: 'hiệu suất', ex: { en: 'The efficiency of this machine is 80 percent.', vi: 'Hiệu suất của máy này là 80 phần trăm.' } },
    { en: 'heat', ipa: '/hiːt/', vi: 'nhiệt; nhiệt năng', ex: { en: 'Friction changes kinetic energy into heat.', vi: 'Ma sát biến động năng thành nhiệt năng.' } },
    { en: 'joule', ipa: '/dʒuːl/', vi: 'jun (đơn vị năng lượng)', ex: { en: 'Energy is measured in joules.', vi: 'Năng lượng được đo bằng jun.' } },
  ],

  quiz: [
    {
      q: { en: 'Without friction, a ball released from 5 m in a track rises on the other side to…', vi: 'Không có ma sát, viên bi thả từ độ cao 5 m trong máng sẽ lên tới phía bên kia ở độ cao…' },
      options: [{ en: 'less than 5 m', vi: 'nhỏ hơn 5 m' }, { en: 'exactly 5 m', vi: 'đúng 5 m' }, { en: 'more than 5 m', vi: 'lớn hơn 5 m' }],
      answer: 1,
      explain: { en: 'Mechanical energy is conserved, so at the highest point PE = mgh again.', vi: 'Cơ năng bảo toàn nên ở điểm cao nhất thế năng lại bằng mgh.' },
    },
    {
      q: { en: 'A 2 kg ball moves at 3 m/s. Its kinetic energy is…', vi: 'Viên bi 2 kg chuyển động với tốc độ 3 m/s. Động năng của nó là…' },
      options: [{ en: '3 J', vi: '3 J' }, { en: '6 J', vi: '6 J' }, { en: '9 J', vi: '9 J' }, { en: '18 J', vi: '18 J' }],
      answer: 2,
      explain: { en: 'Wđ = ½ × 2 × 3² = 9 J.', vi: 'Wđ = ½ × 2 × 3² = 9 J.' },
    },
    {
      q: { en: 'Released from height h (no friction), the speed at the bottom is…', vi: 'Thả từ độ cao h (không ma sát), tốc độ ở đáy là…' },
      options: [{ en: '√(2gh)', vi: '√(2gh)' }, { en: '2gh', vi: '2gh' }, { en: 'gh', vi: 'gh' }, { en: 'it depends on the mass', vi: 'phụ thuộc khối lượng' }],
      answer: 0,
      explain: { en: 'mgh = ½mv², so v = √(2gh). The mass cancels out.', vi: 'mgh = ½mv² nên v = √(2gh). Khối lượng bị triệt tiêu.' },
    },
    {
      q: { en: 'With friction, where does the "lost" mechanical energy go?', vi: 'Khi có ma sát, phần cơ năng "bị mất" đi đâu?' },
      options: [{ en: 'It disappears', vi: 'Biến mất' }, { en: 'It becomes heat (internal energy)', vi: 'Chuyển thành nhiệt năng' }, { en: 'It becomes mass', vi: 'Chuyển thành khối lượng' }],
      answer: 1,
      explain: { en: 'Energy is conserved overall: friction converts it into heat.', vi: 'Năng lượng toàn phần được bảo toàn: ma sát chuyển nó thành nhiệt năng.' },
    },
  ],

  poe: {
    setup: { h: 5, m: 1, mu: 0 },
    situation: { en: 'A ball is released from a height of 5 m in a smooth curved track with no friction.', vi: 'Thả một viên bi từ độ cao 5 m trong một máng cong nhẵn, không có ma sát.' },
    predict: {
      q: { en: 'As the ball rolls down, its kinetic energy increases. What happens to its mechanical energy (KE + PE)?', vi: 'Khi bi lăn xuống, động năng tăng. Cơ năng (Wđ + Wt) của bi thay đổi thế nào?' },
      options: [{ en: 'It increases', vi: 'Tăng' }, { en: 'It decreases', vi: 'Giảm' }, { en: 'It stays the same', vi: 'Không đổi' }],
      answer: 2,
    },
    observe: { en: 'Press Release. Watch the KE, PE and ME bars, and how high the ball goes on the other side. Then choose a friction level and try again.', vi: 'Bấm Thả. Quan sát các cột Wđ, Wt, W và độ cao bi lên được ở phía bên kia. Sau đó chọn có ma sát và thử lại.' },
    explanation: { en: 'Only gravity does work, so the decrease in PE is exactly the increase in KE. Mechanical energy stays the same and the ball reaches 5 m again. With friction, part of it turns into heat.', vi: 'Chỉ có trọng lực sinh công nên thế năng giảm bao nhiêu thì động năng tăng bấy nhiêu. Cơ năng không đổi và bi lên lại đúng 5 m. Khi có ma sát, một phần cơ năng chuyển thành nhiệt.' },
    transfer: {
      q: { en: 'A ball is thrown straight up (no air resistance). As it rises, its KE decreases. Its mechanical energy…', vi: 'Ném một quả bóng thẳng đứng lên trên (bỏ qua sức cản). Khi đi lên, động năng giảm. Cơ năng của bóng…' },
      options: [{ en: 'decreases', vi: 'giảm' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'increases', vi: 'tăng' }],
      answer: 1,
    },
  },

  verify: [
    ...[2, 5, 8].map((h) => ({
      quantity: { en: `Speed at the bottom, h = ${h} m`, vi: `Tốc độ ở đáy máng, h = ${h} m` },
      params: { h, m: 1, mu: 0 }, until: 10, measure: (s) => s.vmax, expected: (p) => Math.sqrt(2 * G * p.h), unit: 'm/s', formula: 'v = √(2gh)',
    })),
    {
      quantity: { en: 'Height reached on the other side, h = 5 m', vi: 'Độ cao lên được ở phía bên kia, h = 5 m' },
      params: { h: 5, m: 1, mu: 0 }, until: 10, measure: (s) => s.hRight, expected: (p) => p.h, unit: 'm', formula: 'h′ = h (bảo toàn cơ năng)',
    },
    {
      quantity: { en: 'Mechanical energy after 20 s, h = 5 m, m = 2 kg', vi: 'Cơ năng sau 20 s, h = 5 m, m = 2 kg' },
      params: { h: 5, m: 2, mu: 0 }, until: 20,
      measure: (s, p) => { const v = Math.abs(s.om) * R; return 0.5 * p.m * v * v + p.m * G * R * (1 - Math.cos(s.th)); },
      expected: (p) => p.m * G * p.h, unit: 'J', formula: 'W = mgh',
    },
  ],
};
export default sim;
