/* Đồ thị độ dịch chuyển – thời gian (Bài 7): hai xe chuyển động thẳng đều trên cùng một đường.
   x = x₀ + v·t. Độ dốc của đồ thị là vận tốc; giao điểm hai đồ thị là lúc gặp nhau. */
import { draw as D, num, pick, n } from '../engine/core';

const T_END = 20, X_MIN = -100, X_MAX = 200;
const COL = { A: '#2f5bea', B: '#ef4b4b' };

const meet = (p) => (p.vA === p.vB ? null : (p.xB - p.xA) / (p.vA - p.vB));

const sim = {
  id: 'motion-graph',
  grade: 10,
  topic: 'mech',
  title: { en: 'Displacement–time graphs', vi: 'Đồ thị độ dịch chuyển – thời gian' },
  summary: {
    en: 'Two cars move at constant velocity. Draw their displacement–time graphs and find when they meet.',
    vi: 'Hai xe chuyển động thẳng đều. Vẽ đồ thị độ dịch chuyển – thời gian và tìm thời điểm hai xe gặp nhau.',
  },
  autoplay: false,
  controls: [
    { type: 'slider', key: 'xA', label: { en: 'Car A start position', vi: 'Vị trí đầu xe A' }, min: -50, max: 150, step: 10, value: 0, unit: 'm', reset: true },
    { type: 'slider', key: 'vA', label: { en: 'Car A velocity', vi: 'Vận tốc xe A' }, min: -10, max: 10, step: 1, value: 8, unit: 'm/s', reset: true },
    { type: 'slider', key: 'xB', label: { en: 'Car B start position', vi: 'Vị trí đầu xe B' }, min: -50, max: 150, step: 10, value: 120, unit: 'm', reset: true },
    { type: 'slider', key: 'vB', label: { en: 'Car B velocity', vi: 'Vận tốc xe B' }, min: -10, max: 10, step: 1, value: -4, unit: 'm/s', reset: true },
  ],

  init: () => ({ t: 0 }),
  done: (s) => s.t >= T_END,
  step(s, dt) { s.t = Math.min(s.t + dt, T_END); },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const xa = p.xA + p.vA * s.t, xb = p.xB + p.vB * s.t;
    // con đường
    const roadY = 58, L = 40, R = W - 30;
    const RX = (x) => L + ((x - X_MIN) / (X_MAX - X_MIN)) * (R - L);
    ctx.fillStyle = '#4a4f5c'; ctx.fillRect(L - 10, roadY - 16, R - L + 20, 32);
    ctx.strokeStyle = '#f5d76e'; ctx.setLineDash([12, 10]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(L - 10, roadY); ctx.lineTo(R + 10, roadY); ctx.stroke(); ctx.setLineDash([]);
    for (let x = X_MIN; x <= X_MAX; x += 50) D.text(ctx, `${x}`, RX(x), roadY + 28, { align: 'center', size: 10, color: '#7a8299' });
    D.text(ctx, 'x (m)', R + 10, roadY + 28, { align: 'right', size: 10, weight: 700, color: '#4b5470' });
    const car = (x, c, lab, dir, dy) => {
      const cx = RX(Math.max(X_MIN, Math.min(X_MAX, x)));
      ctx.fillStyle = c; ctx.fillRect(cx - 14, roadY - 11 + dy, 28, 10);
      D.text(ctx, lab + (dir > 0 ? '→' : dir < 0 ? '←' : ''), cx, roadY - 22 + dy * 3.2, { align: 'center', weight: 800, color: c, size: 12 });
    };
    car(xa, COL.A, 'A', p.vA, -2); car(xb, COL.B, 'B', p.vB, 3);
    // đồ thị
    const gy = 120, gh = H - gy - 46, gx = 70, gw = W - gx - 30;
    const ser = (x0, v) => { const pts = []; for (let t = 0; t <= s.t + 1e-9; t += 0.1) pts.push([t, x0 + v * t]); return pts; };
    D.plot(ctx, gx, gy, gw, gh, {
      xMax: T_END, yMin: X_MIN, yMax: X_MAX, xLabel: 't (s)', yLabel: 'x (m)',
      series: [
        { pts: [[0, p.xA], [T_END, p.xA + p.vA * T_END]], color: COL.A + '30', width: 1.5 },
        { pts: [[0, p.xB], [T_END, p.xB + p.vB * T_END]], color: COL.B + '30', width: 1.5 },
        { pts: ser(p.xA, p.vA), color: COL.A, width: 3 },
        { pts: ser(p.xB, p.vB), color: COL.B, width: 3 },
      ],
    });
    const tm = meet(p);
    if (tm !== null && tm >= 0 && tm <= s.t) {
      const xm = p.xA + p.vA * tm;
      const X = gx + (tm / T_END) * gw, Y = gy + gh - ((xm - X_MIN) / (X_MAX - X_MIN)) * gh;
      ctx.fillStyle = '#1f8a4c'; ctx.beginPath(); ctx.arc(X, Y, 6, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, `${pick({ en: 'Meet', vi: 'Gặp nhau' })}: t = ${n(tm, 1)} s, x = ${n(xm, 0)} m`, X + 10, Y - 14, { color: '#1f8a4c', weight: 700, size: 12, bg: 'rgba(255,255,255,.9)' });
    }
  },

  readouts: (s, p) => {
    const tm = meet(p);
    return [
      { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
      { label: { en: 'Position of A', vi: 'Vị trí xe A' }, value: p.xA + p.vA * s.t, unit: 'm', d: 1 },
      { label: { en: 'Position of B', vi: 'Vị trí xe B' }, value: p.xB + p.vB * s.t, unit: 'm', d: 1 },
      { label: { en: 'Distance between cars', vi: 'Khoảng cách hai xe' }, value: Math.abs(p.xB + p.vB * s.t - p.xA - p.vA * s.t), unit: 'm', d: 1 },
      { label: { en: 'Meeting time', vi: 'Thời điểm gặp nhau' }, value: tm !== null && tm >= 0 ? tm : NaN, unit: 's' },
    ];
  },

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    const tm = meet(p);
    if (s.t === 0) return { en: 'Each straight line is a car moving at constant velocity. A steeper line means a faster car; a falling line means it moves in the negative direction. Press Run.', vi: 'Mỗi đường thẳng ứng với một xe chuyển động thẳng đều. Đường càng dốc thì xe càng nhanh; đường đi xuống nghĩa là xe chuyển động theo chiều âm. Bấm Chạy.' };
    if (tm === null) return { en: 'The two lines are parallel: the cars have the same velocity and never meet.', vi: 'Hai đường song song: hai xe có cùng vận tốc nên không bao giờ gặp nhau.' };
    if (tm < 0) return { en: 'The lines only cross at a negative time: the cars are moving apart and will not meet.', vi: 'Hai đường chỉ cắt nhau ở thời điểm âm: hai xe đang ra xa nhau và sẽ không gặp nhau.' };
    return { en: `The lines cross at t = ${e(tm)} s, x = ${e(p.xA + p.vA * tm, 0)} m. That is where and when the cars meet.`, vi: `Hai đường cắt nhau tại t = ${v(tm)} s, x = ${v(p.xA + p.vA * tm, 0)} m. Đó là thời điểm và vị trí hai xe gặp nhau.` };
  },

  ideas: [
    { en: 'For constant velocity: x = x₀ + v·t, so the displacement–time graph is a straight line.', vi: 'Chuyển động thẳng đều: x = x₀ + v·t, nên đồ thị độ dịch chuyển – thời gian là đường thẳng.' },
    { en: 'The slope (gradient) of the graph equals the velocity: v = Δx / Δt.', vi: 'Độ dốc của đồ thị bằng vận tốc: v = Δx / Δt.' },
    { en: 'Two objects meet where their graphs cross: x_A = x_B.', vi: 'Hai vật gặp nhau tại giao điểm của hai đồ thị: x_A = x_B.' },
  ],
  vocab: [
    { en: 'graph', ipa: '/ɡræf/', vi: 'đồ thị', ex: { en: 'The graph shows position against time.', vi: 'Đồ thị biểu diễn vị trí theo thời gian.' } },
    { en: 'slope', ipa: '/sləʊp/', vi: 'độ dốc (hệ số góc)', ex: { en: 'The slope of the line is the velocity.', vi: 'Độ dốc của đường thẳng chính là vận tốc.' } },
    { en: 'uniform motion', ipa: '/ˌjuː.nɪ.fɔːm ˈməʊ.ʃən/', vi: 'chuyển động thẳng đều', ex: { en: 'In uniform motion, the velocity does not change.', vi: 'Trong chuyển động thẳng đều, vận tốc không đổi.' } },
    { en: 'axis', ipa: '/ˈæk.sɪs/', vi: 'trục', ex: { en: 'Time is on the horizontal axis.', vi: 'Thời gian nằm trên trục hoành.' } },
    { en: 'intersection', ipa: '/ˌɪn.təˈsek.ʃən/', vi: 'giao điểm', ex: { en: 'The intersection of the lines shows where the cars meet.', vi: 'Giao điểm của hai đường cho biết nơi hai xe gặp nhau.' } },
  ],
  quiz: [
    {
      q: { en: 'On a displacement–time graph, a horizontal line means the object is…', vi: 'Trên đồ thị độ dịch chuyển – thời gian, đường nằm ngang nghĩa là vật…' },
      options: [{ en: 'at rest', vi: 'đứng yên' }, { en: 'moving at constant velocity', vi: 'chuyển động thẳng đều' }, { en: 'speeding up', vi: 'đang tăng tốc' }],
      answer: 0, explain: { en: 'The position does not change, so v = 0.', vi: 'Vị trí không đổi nên v = 0.' },
    },
    {
      q: { en: 'A line goes from x = 20 m at t = 0 to x = 80 m at t = 10 s. The velocity is…', vi: 'Đồ thị đi từ x = 20 m lúc t = 0 đến x = 80 m lúc t = 10 s. Vận tốc là…' },
      options: [{ en: '2 m/s', vi: '2 m/s' }, { en: '6 m/s', vi: '6 m/s' }, { en: '8 m/s', vi: '8 m/s' }],
      answer: 1, explain: { en: 'v = (80 − 20) / 10 = 6 m/s.', vi: 'v = (80 − 20) / 10 = 6 m/s.' },
    },
    {
      q: { en: 'A: x = 8t. B: x = 120 − 4t (metres, seconds). They meet at…', vi: 'Xe A: x = 8t. Xe B: x = 120 − 4t (mét, giây). Hai xe gặp nhau lúc…' },
      options: [{ en: 't = 10 s', vi: 't = 10 s' }, { en: 't = 15 s', vi: 't = 15 s' }, { en: 't = 30 s', vi: 't = 30 s' }],
      answer: 0, explain: { en: '8t = 120 − 4t → 12t = 120 → t = 10 s.', vi: '8t = 120 − 4t → 12t = 120 → t = 10 s.' },
    },
  ],
  verify: [[0, 8, 120, -4], [-50, 10, 50, 5], [100, -6, -40, 4]].map(([xA, vA, xB, vB]) => ({
    quantity: { en: `Meeting position: A(${xA}, ${vA}), B(${xB}, ${vB})`, vi: `Vị trí gặp nhau: A(${xA}; ${vA}), B(${xB}; ${vB})` },
    params: { xA, vA, xB, vB }, until: 'done',
    measure: (s, p) => { const tm = meet(p); return p.xA + p.vA * tm; },
    expected: (p) => (p.xA * p.vB - p.xB * p.vA) / (p.vB - p.vA), unit: 'm', formula: 'x = (x_A·v_B − x_B·v_A)/(v_B − v_A)',
  })),
};
export default sim;
