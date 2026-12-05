/* Độ dịch chuyển và quãng đường (Bài 4): bạn học sinh đi đoạn 1 về phía Đông, rẽ một góc θ rồi đi đoạn 2.
   Quãng đường s = d₁ + d₂; độ dịch chuyển |d| = √(d₁² + d₂² + 2d₁d₂cosθ). */
import { draw as D, num, pick, n, deg } from '../engine/core';

const SPEED = 2; // m/s (đã tăng tốc để quan sát)

function pos(s, t) {
  const d = Math.min(t * SPEED, s.d1 + s.d2);
  if (d <= s.d1) return [d, 0];
  const r = d - s.d1;
  return [s.d1 + r * Math.cos(s.th), r * Math.sin(s.th)];
}

const sim = {
  id: 'displacement',
  grade: 10,
  topic: 'mech',
  title: { en: 'Displacement and distance', vi: 'Độ dịch chuyển và quãng đường' },
  summary: {
    en: 'Walk two straight legs with a turn in between. Compare the distance you walked with your displacement.',
    vi: 'Đi hai đoạn thẳng, rẽ ở giữa. So sánh quãng đường đã đi với độ dịch chuyển.',
  },
  autoplay: false,
  runLabel: { en: 'Walk', vi: 'Đi' },
  controls: [
    { type: 'slider', key: 'd1', label: { en: 'Leg 1 (east)', vi: 'Đoạn 1 (hướng Đông)' }, min: 2, max: 20, step: 1, value: 12, unit: 'm', reset: true },
    { type: 'slider', key: 'd2', label: { en: 'Leg 2', vi: 'Đoạn 2' }, min: 0, max: 20, step: 1, value: 9, unit: 'm', reset: true },
    { type: 'slider', key: 'th', label: { en: 'Turn angle θ (0° straight on, 180° turn back)', vi: 'Góc rẽ θ (0° đi thẳng, 180° quay lại)' }, min: 0, max: 180, step: 5, value: 90, unit: '°', reset: true },
  ],

  init(p) {
    return { t: 0, d1: p.d1, d2: p.d2, th: p.th * deg, T: (p.d1 + p.d2) / SPEED };
  },
  done: (s) => s.t >= s.T,
  step(s, dt) { s.t = Math.min(s.t + dt, s.T); },

  draw(ctx, W, H, s) {
    D.bg(ctx, W, H, '#f5f8f2');
    const xs = [0, s.d1, s.d1 + s.d2 * Math.cos(s.th)], ys = [0, 0, s.d2 * Math.sin(s.th)];
    const minX = Math.min(...xs), maxX = Math.max(...xs), maxY = Math.max(...ys, 1);
    const k = Math.min((W - 120) / (maxX - minX || 1), (H - 120) / maxY, 40);
    const ox = 60 + (W - 120 - (maxX - minX) * k) / 2 - minX * k, oy = H - 60 - (H - 120 - maxY * k) / 2;
    const X = (x) => ox + x * k, Y = (y) => oy - y * k;
    // lưới 1 m
    ctx.strokeStyle = '#e4eadb'; ctx.lineWidth = 1;
    for (let gx = Math.floor(minX) - 2; gx <= maxX + 2; gx++) { ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), H); ctx.stroke(); }
    for (let gy = -3; gy <= maxY + 3; gy++) { ctx.beginPath(); ctx.moveTo(0, Y(gy)); ctx.lineTo(W, Y(gy)); ctx.stroke(); }
    // la bàn
    D.text(ctx, pick({ en: 'N ↑   E →', vi: 'Bắc ↑   Đông →' }), W - 16, 22, { align: 'right', weight: 700, color: '#56614a' });
    // đường đi dự kiến
    ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#b7c1a8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(xs[1]), Y(0)); ctx.lineTo(X(xs[2]), Y(ys[2])); ctx.stroke(); ctx.restore();
    // phần đã đi
    const [px, py] = pos(s, s.t);
    ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(X(0), Y(0));
    if (s.t * SPEED > s.d1) ctx.lineTo(X(s.d1), Y(0));
    ctx.lineTo(X(px), Y(py)); ctx.stroke();
    // vectơ độ dịch chuyển
    D.arrow(ctx, X(0), Y(0), X(px), Y(py), '#2f5bea', 3.5);
    ctx.fillStyle = '#1f8a4c'; ctx.beginPath(); ctx.arc(X(0), Y(0), 6, 0, Math.PI * 2); ctx.fill();
    D.text(ctx, pick({ en: 'Start', vi: 'Xuất phát' }), X(0), Y(0) + 18, { align: 'center', size: 12, weight: 700, color: '#1f8a4c' });
    ctx.fillStyle = '#ef4b4b'; ctx.beginPath(); ctx.arc(X(px), Y(py), 9, 0, Math.PI * 2); ctx.fill();
    const dist = Math.min(s.t * SPEED, s.d1 + s.d2), disp = Math.hypot(px, py);
    D.text(ctx, `s = ${n(dist, 1)} m`, 16, 22, { weight: 700, color: '#b5650d', size: 14 });
    D.text(ctx, `|d| = ${n(disp, 1)} m`, 16, 44, { weight: 700, color: '#2f5bea', size: 14 });
  },

  readouts: (s) => {
    const [px, py] = pos(s, s.t), disp = Math.hypot(px, py);
    return [
      { label: { en: 'Time', vi: 'Thời gian' }, value: s.t, unit: 's' },
      { label: { en: 'Distance travelled s', vi: 'Quãng đường đi được s' }, value: Math.min(s.t * SPEED, s.d1 + s.d2), unit: 'm' },
      { label: { en: 'Displacement |d|', vi: 'Độ lớn độ dịch chuyển |d|' }, value: disp, unit: 'm' },
      { label: { en: 'Direction (north of east)', vi: 'Hướng (lệch về phía Bắc so với hướng Đông)' }, value: disp > 1e-6 ? Math.atan2(py, px) / deg : 0, unit: '°', d: 1 },
    ];
  },

  describe(s) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    const [px, py] = pos(s, s.t), disp = Math.hypot(px, py), dist = Math.min(s.t * SPEED, s.d1 + s.d2);
    if (s.t === 0) return { en: 'Press Walk. The orange line is the path; the blue arrow is the displacement from the start.', vi: 'Bấm Đi. Đường màu cam là quỹ đạo; mũi tên xanh là độ dịch chuyển tính từ điểm xuất phát.' };
    if (Math.abs(dist - disp) < 0.05) return { en: `Moving in a straight line without turning back, the distance equals the size of the displacement: ${e(dist)} m.`, vi: `Khi chuyển động thẳng và không đổi chiều, quãng đường bằng độ lớn độ dịch chuyển: ${v(dist)} m.` };
    return { en: `You have walked ${e(dist)} m, but you are only ${e(disp)} m from the start. Distance is a scalar; displacement is a vector.`, vi: `Bạn đã đi ${v(dist)} m nhưng chỉ cách điểm xuất phát ${v(disp)} m. Quãng đường là đại lượng vô hướng, độ dịch chuyển là đại lượng vectơ.` };
  },

  ideas: [
    { en: 'Displacement is a vector from the start point to the end point. It has size and direction.', vi: 'Độ dịch chuyển là vectơ nối vị trí đầu với vị trí cuối, có độ lớn và hướng.' },
    { en: 'Distance travelled is the length of the path. It is a scalar and never decreases.', vi: 'Quãng đường đi được là độ dài quỹ đạo, là đại lượng vô hướng và không bao giờ giảm.' },
    { en: 'Only in straight-line motion without turning back is distance = |displacement|.', vi: 'Chỉ khi chuyển động thẳng, không đổi chiều thì quãng đường = độ lớn độ dịch chuyển.' },
    { en: 'Two perpendicular legs: |d| = √(d₁² + d₂²).', vi: 'Hai đoạn vuông góc: |d| = √(d₁² + d₂²).' },
  ],
  vocab: [
    { en: 'displacement', ipa: '/dɪˈspleɪs.mənt/', vi: 'độ dịch chuyển', ex: { en: 'Your displacement is 15 m to the north-east.', vi: 'Độ dịch chuyển của bạn là 15 m về hướng Đông Bắc.' } },
    { en: 'distance', ipa: '/ˈdɪs.təns/', vi: 'quãng đường; khoảng cách', ex: { en: 'The distance travelled is 21 m.', vi: 'Quãng đường đi được là 21 m.' } },
    { en: 'vector', ipa: '/ˈvek.tər/', vi: 'vectơ', ex: { en: 'Displacement is a vector quantity.', vi: 'Độ dịch chuyển là đại lượng vectơ.' } },
    { en: 'scalar', ipa: '/ˈskeɪ.lər/', vi: 'đại lượng vô hướng', ex: { en: 'Distance is a scalar: it has no direction.', vi: 'Quãng đường là đại lượng vô hướng: nó không có hướng.' } },
    { en: 'direction', ipa: '/daɪˈrek.ʃən/', vi: 'hướng', ex: { en: 'Turn left and walk in the northern direction.', vi: 'Rẽ trái và đi theo hướng Bắc.' } },
    { en: 'position', ipa: '/pəˈzɪʃ.ən/', vi: 'vị trí', ex: { en: 'Mark the starting position on the map.', vi: 'Đánh dấu vị trí xuất phát trên bản đồ.' } },
  ],
  quiz: [
    {
      q: { en: 'You walk 3 m east and then 4 m north. Your displacement is…', vi: 'Bạn đi 3 m về hướng Đông rồi 4 m về hướng Bắc. Độ lớn độ dịch chuyển là…' },
      options: [{ en: '1 m', vi: '1 m' }, { en: '5 m', vi: '5 m' }, { en: '7 m', vi: '7 m' }, { en: '12 m', vi: '12 m' }],
      answer: 1, explain: { en: '√(3² + 4²) = 5 m. The distance travelled is 7 m.', vi: '√(3² + 4²) = 5 m. Còn quãng đường đi được là 7 m.' },
    },
    {
      q: { en: 'You run once around a 400 m track and stop at the start. Your displacement is…', vi: 'Bạn chạy đúng một vòng sân 400 m và dừng tại vạch xuất phát. Độ dịch chuyển là…' },
      options: [{ en: '0 m', vi: '0 m' }, { en: '200 m', vi: '200 m' }, { en: '400 m', vi: '400 m' }],
      answer: 0, explain: { en: 'The start and end points are the same.', vi: 'Điểm đầu và điểm cuối trùng nhau.' },
    },
    {
      q: { en: 'When is the distance equal to the size of the displacement?', vi: 'Khi nào quãng đường bằng độ lớn độ dịch chuyển?' },
      options: [{ en: 'Always', vi: 'Luôn luôn' }, { en: 'Straight-line motion without turning back', vi: 'Chuyển động thẳng, không đổi chiều' }, { en: 'Never', vi: 'Không bao giờ' }],
      answer: 1, explain: { en: 'Any turn makes the path longer than the straight arrow.', vi: 'Mọi lần rẽ đều làm quỹ đạo dài hơn mũi tên nối thẳng.' },
    },
  ],
  verify: [[12, 9, 90], [12, 9, 180], [10, 10, 60], [8, 5, 0]].map(([d1, d2, th]) => ({
    quantity: { en: `Displacement: d₁ = ${d1} m, d₂ = ${d2} m, θ = ${th}°`, vi: `Độ dịch chuyển: d₁ = ${d1} m, d₂ = ${d2} m, θ = ${th}°` },
    params: { d1, d2, th }, until: 'done', measure: (s) => { const [x, y] = pos(s, s.t); return Math.hypot(x, y); },
    expected: (p) => Math.sqrt(p.d1 ** 2 + p.d2 ** 2 + 2 * p.d1 * p.d2 * Math.cos(p.th * deg)), unit: 'm', formula: '|d| = √(d₁² + d₂² + 2d₁d₂cosθ)',
  })),
};
export default sim;
