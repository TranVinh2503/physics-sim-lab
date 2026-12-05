/* Chuyển động biến đổi, gia tốc (Bài 8, 9): ô tô có vận tốc đầu v₀ và gia tốc a không đổi.
   v = v₀ + a·t; d = v₀·t + ½·a·t²; v² − v₀² = 2·a·d. Diện tích dưới đồ thị v–t là độ dịch chuyển. */
import { draw as D, num, pick, n } from '../engine/core';

const T_MAX = 10;

const sim = {
  id: 'uniform-accel',
  grade: 10,
  topic: 'mech',
  title: { en: 'Uniformly accelerated motion', vi: 'Chuyển động thẳng biến đổi đều' },
  summary: {
    en: 'Give a car a starting velocity and a constant acceleration. Read the velocity–time graph and its area.',
    vi: 'Cho ô tô một vận tốc đầu và gia tốc không đổi. Đọc đồ thị vận tốc – thời gian và diện tích dưới đồ thị.',
  },
  autoplay: false,
  controls: [
    { type: 'slider', key: 'v0', label: { en: 'Initial velocity v₀', vi: 'Vận tốc đầu v₀' }, min: 0, max: 20, step: 1, value: 4, unit: 'm/s', reset: true },
    { type: 'slider', key: 'a', label: { en: 'Acceleration a', vi: 'Gia tốc a' }, min: -4, max: 4, step: 0.5, value: 1.5, unit: 'm/s²', reset: true },
  ],
  hint: { en: 'Negative a with positive v₀ means braking: the car stops.', vi: 'a âm khi v₀ dương nghĩa là đang phanh: xe sẽ dừng lại.' },

  init(p) {
    const tStop = p.a < 0 && p.v0 > 0 ? -p.v0 / p.a : p.a < 0 ? 0 : Infinity;
    return { t: 0, v: p.v0, d: 0, tEnd: Math.min(T_MAX, tStop), vt: [[0, p.v0]] };
  },
  done: (s) => s.t >= s.tEnd,

  step(s, dt, p) {
    s.t = Math.min(s.t + dt, s.tEnd);
    s.v = p.v0 + p.a * s.t;
    s.d = p.v0 * s.t + 0.5 * p.a * s.t * s.t;
    const l = s.vt[s.vt.length - 1];
    if (s.t - l[0] > 0.05 || s.t >= s.tEnd) s.vt.push([s.t, s.v]);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const dMax = Math.max(p.v0 * s.tEnd + 0.5 * p.a * s.tEnd * s.tEnd, 10);
    const roadY = 64, L = 40, R = W - 40, k = (R - L - 40) / dMax;
    ctx.fillStyle = '#4a4f5c'; ctx.fillRect(0, roadY - 10, W, 34);
    for (let x = 0; x <= dMax + 1e-9; x += D.niceStep(dMax, 8)) {
      ctx.fillStyle = '#f5d76e'; ctx.fillRect(L + x * k, roadY + 4, 2, 6);
      D.text(ctx, n(x, 0), L + x * k, roadY + 34, { align: 'center', size: 10, color: '#7a8299' });
    }
    // vệt vị trí mỗi giây
    for (let t = 1; t <= s.t; t++) {
      const x = p.v0 * t + 0.5 * p.a * t * t;
      ctx.fillStyle = 'rgba(47,91,234,.3)'; ctx.fillRect(L + x * k - 2, roadY - 8, 4, 8);
    }
    const cx = L + s.d * k;
    ctx.fillStyle = '#2f5bea'; ctx.fillRect(cx - 26, roadY - 26, 40, 16);
    ctx.fillStyle = '#1f2b55';
    ctx.beginPath(); ctx.arc(cx - 16, roadY - 9, 5, 0, Math.PI * 2); ctx.arc(cx + 4, roadY - 9, 5, 0, Math.PI * 2); ctx.fill();
    if (Math.abs(p.a) > 0) D.arrow(ctx, cx - 6, roadY - 38, cx - 6 + p.a * 14, roadY - 38, '#d63b8f', 2.5);
    D.text(ctx, 'd (m)', W - 10, roadY + 34, { align: 'right', size: 10, weight: 700, color: '#4b5470' });
    // đồ thị v–t
    const vmax = Math.max(p.v0, p.v0 + p.a * s.tEnd, 1) * 1.15;
    D.plot(ctx, 70, 140, W - 110, H - 190, {
      xMax: T_MAX, yMax: vmax, xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Shaded area = displacement', vi: 'Diện tích tô màu = độ dịch chuyển' }),
      series: [{ pts: s.vt, color: '#2f5bea', width: 3, fill: 'rgba(47,91,234,.14)' }], marker: [s.t, s.v],
    });
  },

  readouts: (s, p) => [
    { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
    { label: { en: 'Velocity v = v₀ + at', vi: 'Vận tốc v = v₀ + at' }, value: s.v, unit: 'm/s' },
    { label: { en: 'Displacement d', vi: 'Độ dịch chuyển d' }, value: s.d, unit: 'm' },
    { label: { en: 'v² − v₀²', vi: 'v² − v₀²' }, value: s.v * s.v - p.v0 * p.v0, unit: 'm²/s²' },
    { label: { en: '2·a·d', vi: '2·a·d' }, value: 2 * p.a * s.d, unit: 'm²/s²' },
  ],

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (s.t === 0) return p.a > 0 ? { en: `The car will speed up: its velocity grows by ${e(p.a)} m/s every second.`, vi: `Xe sẽ nhanh dần đều: vận tốc tăng thêm ${v(p.a)} m/s sau mỗi giây.` }
      : p.a < 0 ? { en: `The acceleration is opposite to the velocity, so the car slows down by ${e(-p.a)} m/s every second.`, vi: `Gia tốc ngược chiều vận tốc nên xe chậm dần, giảm ${v(-p.a)} m/s sau mỗi giây.` }
      : { en: 'With a = 0 the velocity never changes: uniform motion.', vi: 'Với a = 0 vận tốc không đổi: chuyển động thẳng đều.' };
    if (s.v <= 1e-6 && p.a < 0) return { en: `The car stopped after ${e(s.t)} s and ${e(s.d)} m. Check: v₀² = 2|a|d → ${e(p.v0 * p.v0)} = ${e(2 * -p.a * s.d)}.`, vi: `Xe dừng sau ${v(s.t)} s và ${v(s.d)} m. Kiểm tra: v₀² = 2|a|d → ${v(p.v0 * p.v0)} = ${v(2 * -p.a * s.d)}.` };
    return { en: `v = ${e(s.v)} m/s, d = ${e(s.d)} m. The marks on the road show the position every second: their gaps ${p.a > 0 ? 'grow' : p.a < 0 ? 'shrink' : 'stay equal'}.`, vi: `v = ${v(s.v)} m/s, d = ${v(s.d)} m. Các vạch trên đường đánh dấu vị trí sau mỗi giây: khoảng cách giữa chúng ${p.a > 0 ? 'tăng dần' : p.a < 0 ? 'giảm dần' : 'bằng nhau'}.` };
  },

  ideas: [
    { en: 'Acceleration a = Δv / Δt tells how fast the velocity changes (m/s²).', vi: 'Gia tốc a = Δv / Δt cho biết vận tốc thay đổi nhanh hay chậm (m/s²).' },
    { en: 'v = v₀ + a·t;  d = v₀·t + ½·a·t²;  v² − v₀² = 2·a·d.', vi: 'v = v₀ + a·t;  d = v₀·t + ½·a·t²;  v² − v₀² = 2·a·d.' },
    { en: 'Speeding up: a and v have the same sign. Slowing down: opposite signs.', vi: 'Nhanh dần: a cùng dấu với v. Chậm dần: a ngược dấu với v.' },
    { en: 'The area under a velocity–time graph equals the displacement.', vi: 'Diện tích dưới đồ thị vận tốc – thời gian bằng độ dịch chuyển.' },
  ],
  vocab: [
    { en: 'acceleration', ipa: '/əkˌsel.əˈreɪ.ʃən/', vi: 'gia tốc', ex: { en: 'The car has an acceleration of 2 m/s².', vi: 'Ô tô có gia tốc 2 m/s².' } },
    { en: 'deceleration', ipa: '/diːˌsel.əˈreɪ.ʃən/', vi: 'sự giảm tốc (chậm dần)', ex: { en: 'Braking causes a deceleration.', vi: 'Phanh xe gây ra sự giảm tốc.' } },
    { en: 'initial velocity', ipa: '/ɪˈnɪʃ.əl vəˈlɒs.ə.ti/', vi: 'vận tốc ban đầu', ex: { en: 'The initial velocity is 4 m/s.', vi: 'Vận tốc ban đầu là 4 m/s.' } },
    { en: 'braking distance', ipa: '/ˈbreɪ.kɪŋ ˌdɪs.təns/', vi: 'quãng đường phanh', ex: { en: 'A higher speed means a longer braking distance.', vi: 'Tốc độ càng cao thì quãng đường phanh càng dài.' } },
    { en: 'area under the graph', ipa: '/ˈeə.ri.ə ˈʌn.də ðə ɡræf/', vi: 'diện tích dưới đồ thị', ex: { en: 'The area under the graph gives the displacement.', vi: 'Diện tích dưới đồ thị cho ta độ dịch chuyển.' } },
    { en: 'speed up', ipa: '/ˌspiːd ˈʌp/', vi: 'tăng tốc', ex: { en: 'The bus speeds up after the stop.', vi: 'Xe buýt tăng tốc sau khi rời bến.' } },
  ],
  quiz: [
    {
      q: { en: 'A car goes from 0 to 20 m/s in 5 s. Its acceleration is…', vi: 'Ô tô tăng tốc từ 0 lên 20 m/s trong 5 s. Gia tốc của xe là…' },
      options: [{ en: '4 m/s²', vi: '4 m/s²' }, { en: '15 m/s²', vi: '15 m/s²' }, { en: '100 m/s²', vi: '100 m/s²' }],
      answer: 0, explain: { en: 'a = Δv/Δt = 20/5 = 4 m/s².', vi: 'a = Δv/Δt = 20/5 = 4 m/s².' },
    },
    {
      q: { en: 'A car at 20 m/s brakes with a = −4 m/s². Its braking distance is…', vi: 'Ô tô đang chạy 20 m/s thì phanh với a = −4 m/s². Quãng đường phanh là…' },
      options: [{ en: '5 m', vi: '5 m' }, { en: '50 m', vi: '50 m' }, { en: '80 m', vi: '80 m' }],
      answer: 1, explain: { en: '0 − 20² = 2(−4)d → d = 50 m.', vi: '0 − 20² = 2(−4)d → d = 50 m.' },
    },
    {
      q: { en: 'On a v–t graph, the displacement is given by…', vi: 'Trên đồ thị v–t, độ dịch chuyển được tính bằng…' },
      options: [{ en: 'the slope', vi: 'độ dốc' }, { en: 'the area under the graph', vi: 'diện tích dưới đồ thị' }, { en: 'the highest point', vi: 'điểm cao nhất' }],
      answer: 1, explain: { en: 'The slope is the acceleration; the area is the displacement.', vi: 'Độ dốc là gia tốc; diện tích là độ dịch chuyển.' },
    },
  ],
  verify: [
    ...[[4, 1.5], [0, 2], [10, -0.5]].map(([v0, a]) => ({
      quantity: { en: `Displacement after 6 s: v₀ = ${v0}, a = ${a}`, vi: `Độ dịch chuyển sau 6 s: v₀ = ${v0}, a = ${String(a).replace('.', ',')}` },
      params: { v0, a }, until: 6, measure: (s) => s.d, expected: (p) => p.v0 * 6 + 0.5 * p.a * 36, unit: 'm', formula: 'd = v₀t + ½at²',
    })),
    ...[[20, -4], [12, -3]].map(([v0, a]) => ({
      quantity: { en: `Braking distance: v₀ = ${v0} m/s, a = ${a} m/s²`, vi: `Quãng đường phanh: v₀ = ${v0} m/s, a = ${a} m/s²` },
      params: { v0, a }, until: 'done', measure: (s) => s.d, expected: (p) => (p.v0 * p.v0) / (2 * -p.a), unit: 'm', formula: 'd = v₀²/(2|a|)',
    })),
  ],
};
export default sim;
