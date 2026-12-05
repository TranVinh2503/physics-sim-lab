/* Tốc độ và vận tốc – tổng hợp vận tốc (Bài 5): thuyền qua sông. v⃗(thuyền/bờ) = v⃗(thuyền/nước) + v⃗(nước/bờ).
   Mũi thuyền lệch góc β so với hướng vuông góc bờ (β > 0: hướng ngược dòng). */
import { draw as D, num, pick, n, deg } from '../engine/core';

const WIDTH = 60; // bề rộng sông (m)

const sim = {
  id: 'velocity',
  grade: 10,
  topic: 'mech',
  title: { en: 'Speed and velocity: crossing a river', vi: 'Tốc độ và vận tốc: thuyền qua sông' },
  summary: {
    en: 'Steer a boat across a flowing river. Add the boat velocity and the water velocity as vectors.',
    vi: 'Lái thuyền qua một dòng sông đang chảy. Cộng vectơ vận tốc của thuyền và của dòng nước.',
  },
  autoplay: false,
  runLabel: { en: 'Go', vi: 'Xuất phát' },
  controls: [
    { type: 'slider', key: 'vb', label: { en: 'Boat speed in still water', vi: 'Tốc độ thuyền so với nước' }, min: 1, max: 6, step: 0.5, value: 4, unit: 'm/s', reset: true },
    { type: 'slider', key: 'vw', label: { en: 'River current', vi: 'Tốc độ dòng nước' }, min: 0, max: 4, step: 0.5, value: 3, unit: 'm/s', reset: true },
    { type: 'slider', key: 'beta', label: { en: 'Heading angle β (upstream +)', vi: 'Góc lái β (ngược dòng là +)' }, min: -60, max: 75, step: 5, value: 0, unit: '°', reset: true },
  ],

  init(p) {
    const b = p.beta * deg;
    const vx = p.vw - p.vb * Math.sin(b), vy = p.vb * Math.cos(b);
    return { t: 0, x: 0, y: 0, vx, vy, T: WIDTH / vy, trail: [[0, 0]] };
  },
  done: (s) => s.y >= WIDTH,
  step(s, dt) {
    s.t = Math.min(s.t + dt, s.T);
    s.x = s.vx * s.t; s.y = s.vy * s.t;
    const l = s.trail[s.trail.length - 1];
    if (Math.hypot(s.x - l[0], s.y - l[1]) > 0.5) s.trail.push([s.x, s.y]);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#e8f0dc');
    const drift = s.vx * s.T;
    const span = Math.max(Math.abs(drift) + 30, 80);
    const k = Math.min((W - 40) / span, (H - 90) / WIDTH);
    const ox = drift < 0 ? W - 40 - 15 * k : 40 + 15 * k, top = 45, bot = top + WIDTH * k;
    const X = (x) => ox + x * k, Y = (y) => bot - y * k;
    ctx.fillStyle = '#8fc6ea'; ctx.fillRect(0, top, W, bot - top);
    // gợn nước
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    const off = ((s.t * p.vw * k) % 60);
    for (let r = 0; r < 5; r++) for (let c = -1; c < W / 60 + 1; c++) {
      const x = c * 60 + off + (r % 2) * 30, y = top + 18 + r * ((bot - top - 30) / 4);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 5, x + 16, y); ctx.stroke();
    }
    D.text(ctx, pick({ en: 'Far bank', vi: 'Bờ bên kia' }), 12, top - 14, { weight: 700, color: '#56614a' });
    D.text(ctx, pick({ en: 'Start bank', vi: 'Bờ xuất phát' }), 12, bot + 16, { weight: 700, color: '#56614a' });
    D.dashed(ctx, X(0), Y(0), X(0), Y(WIDTH), '#3b4256', 1.2);
    // quỹ đạo
    ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 3; ctx.beginPath();
    s.trail.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.lineTo(X(s.x), Y(s.y)); ctx.stroke();
    // thuyền (quay theo hướng mũi)
    const bx = X(s.x), by = Y(s.y), b = p.beta * deg;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-b);
    ctx.fillStyle = '#8a4b1f'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(9, 10); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    // ba vectơ vận tốc
    const vk = 14;
    D.arrow(ctx, bx, by, bx - p.vb * Math.sin(b) * vk, by - p.vb * Math.cos(b) * vk, '#2f5bea', 3);
    D.arrow(ctx, bx, by, bx + p.vw * vk, by, '#0e8fb5', 3);
    D.arrow(ctx, bx, by, bx + s.vx * vk, by - s.vy * vk, '#d63b8f', 3.5);
    const lx = W - 12;
    D.text(ctx, pick({ en: '→ boat relative to water', vi: '→ thuyền so với nước' }), lx, H - 54 + 40, { align: 'right', color: '#2f5bea', weight: 700, size: 12 });
    D.text(ctx, pick({ en: '→ water relative to bank', vi: '→ nước so với bờ' }), lx, 18, { align: 'right', color: '#0e8fb5', weight: 700, size: 12 });
    D.text(ctx, pick({ en: '→ boat relative to bank', vi: '→ thuyền so với bờ' }), lx - 210, 18, { align: 'right', color: '#d63b8f', weight: 700, size: 12 });
  },

  readouts: (s) => [
    { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
    { label: { en: 'Resultant speed |v|', vi: 'Tốc độ tổng hợp |v|' }, value: Math.hypot(s.vx, s.vy), unit: 'm/s' },
    { label: { en: 'Crossing time', vi: 'Thời gian qua sông' }, value: s.T, unit: 's' },
    { label: { en: 'Drift downstream', vi: 'Độ trôi theo dòng' }, value: s.vx * s.T, unit: 'm' },
    { label: { en: 'Displacement to landing', vi: 'Độ dịch chuyển tới điểm cập bờ' }, value: Math.hypot(s.vx * s.T, WIDTH), unit: 'm' },
  ],

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    const drift = s.vx * s.T;
    if (Math.abs(drift) < 0.3) return { en: `The boat heads upstream just enough to cancel the current. It crosses straight, but more slowly (${e(s.T)} s).`, vi: `Thuyền lái chếch ngược dòng vừa đủ để triệt tiêu dòng nước. Thuyền đi thẳng sang bờ, nhưng chậm hơn (${v(s.T)} s).` };
    if (p.beta === 0) return { en: `The boat points straight across, but the current carries it ${e(drift)} m downstream. Its velocity relative to the bank is the vector sum.`, vi: `Mũi thuyền hướng thẳng sang bờ nhưng dòng nước đẩy thuyền trôi ${v(drift)} m. Vận tốc của thuyền so với bờ là tổng vectơ.` };
    return { en: `The resultant velocity is ${e(Math.hypot(s.vx, s.vy))} m/s. The boat will land ${e(Math.abs(drift))} m ${drift > 0 ? 'downstream' : 'upstream'}. Can you find the angle to cross straight?`, vi: `Vận tốc tổng hợp là ${v(Math.hypot(s.vx, s.vy))} m/s. Thuyền sẽ cập bờ lệch ${v(Math.abs(drift))} m về phía ${drift > 0 ? 'hạ lưu' : 'thượng lưu'}. Bạn tìm được góc lái để đi thẳng sang bờ không?` };
  },

  ideas: [
    { en: 'Average speed = distance ÷ time. Average velocity = displacement ÷ time (a vector).', vi: 'Tốc độ trung bình = quãng đường ÷ thời gian. Vận tốc trung bình = độ dịch chuyển ÷ thời gian (là vectơ).' },
    { en: 'Velocities add as vectors: v⃗₁,₃ = v⃗₁,₂ + v⃗₂,₃ (boat/bank = boat/water + water/bank).', vi: 'Công thức cộng vận tốc: v⃗₁,₃ = v⃗₁,₂ + v⃗₂,₃ (thuyền/bờ = thuyền/nước + nước/bờ).' },
    { en: 'Pointing straight across gives the shortest time; heading upstream with sin β = v_water / v_boat gives the shortest path.', vi: 'Mũi thuyền vuông góc bờ cho thời gian ngắn nhất; lái ngược dòng với sin β = v_nước / v_thuyền cho đường đi ngắn nhất.' },
  ],
  vocab: [
    { en: 'velocity', ipa: '/vəˈlɒs.ə.ti/', vi: 'vận tốc', ex: { en: 'The velocity of the boat relative to the bank is 5 m/s.', vi: 'Vận tốc của thuyền so với bờ là 5 m/s.' } },
    { en: 'speed', ipa: '/spiːd/', vi: 'tốc độ', ex: { en: 'Speed tells you how fast, but not which way.', vi: 'Tốc độ cho biết nhanh hay chậm, nhưng không cho biết hướng.' } },
    { en: 'relative velocity', ipa: '/ˌrel.ə.tɪv vəˈlɒs.ə.ti/', vi: 'vận tốc tương đối', ex: { en: 'The relative velocity of the boat to the water is 4 m/s.', vi: 'Vận tốc tương đối của thuyền so với nước là 4 m/s.' } },
    { en: 'resultant', ipa: '/rɪˈzʌl.tənt/', vi: 'tổng hợp (vectơ tổng)', ex: { en: 'The resultant velocity points across and downstream.', vi: 'Vận tốc tổng hợp hướng chếch về phía hạ lưu.' } },
    { en: 'current', ipa: '/ˈkʌr.ənt/', vi: 'dòng chảy', ex: { en: 'The river current is 3 m/s.', vi: 'Dòng nước chảy với tốc độ 3 m/s.' } },
    { en: 'average speed', ipa: '/ˌæv.ər.ɪdʒ ˈspiːd/', vi: 'tốc độ trung bình', ex: { en: 'Her average speed was 5 km/h.', vi: 'Tốc độ trung bình của cô ấy là 5 km/h.' } },
  ],
  quiz: [
    {
      q: { en: 'A boat moves at 4 m/s straight across a river flowing at 3 m/s. Its speed relative to the bank is…', vi: 'Thuyền đi 4 m/s vuông góc với bờ, nước chảy 3 m/s. Tốc độ của thuyền so với bờ là…' },
      options: [{ en: '1 m/s', vi: '1 m/s' }, { en: '5 m/s', vi: '5 m/s' }, { en: '7 m/s', vi: '7 m/s' }],
      answer: 1, explain: { en: 'The two velocities are perpendicular: √(4² + 3²) = 5 m/s.', vi: 'Hai vận tốc vuông góc: √(4² + 3²) = 5 m/s.' },
    },
    {
      q: { en: 'A faster current (boat still pointing straight across) changes the crossing time how?', vi: 'Nước chảy xiết hơn (mũi thuyền vẫn vuông góc bờ) thì thời gian qua sông…' },
      options: [{ en: 'It becomes longer', vi: 'dài hơn' }, { en: 'It stays the same', vi: 'không đổi' }, { en: 'It becomes shorter', vi: 'ngắn hơn' }],
      answer: 1, explain: { en: 'The current is parallel to the banks; only the boat\'s own velocity carries it across.', vi: 'Dòng nước song song với bờ; chỉ vận tốc riêng của thuyền đưa nó sang bờ.' },
    },
    {
      q: { en: 'A boat travels 60 m downstream in 10 s (water 2 m/s). Its speed relative to the water is…', vi: 'Thuyền xuôi dòng đi 60 m trong 10 s (nước chảy 2 m/s). Tốc độ thuyền so với nước là…' },
      options: [{ en: '4 m/s', vi: '4 m/s' }, { en: '6 m/s', vi: '6 m/s' }, { en: '8 m/s', vi: '8 m/s' }],
      answer: 0, explain: { en: 'Relative to the bank: 6 m/s = v + 2, so v = 4 m/s.', vi: 'So với bờ: 6 m/s = v + 2 nên v = 4 m/s.' },
    },
  ],
  verify: [
    ...[[4, 3, 0], [4, 3, 30], [5, 2, -20]].map(([vb, vw, beta]) => ({
      quantity: { en: `Drift: v_boat = ${vb}, v_water = ${vw} m/s, β = ${beta}°`, vi: `Độ trôi: v_thuyền = ${vb}, v_nước = ${vw} m/s, β = ${beta}°` },
      params: { vb, vw, beta }, until: 'done', measure: (s) => s.x,
      expected: (p) => ((p.vw - p.vb * Math.sin(p.beta * deg)) * WIDTH) / (p.vb * Math.cos(p.beta * deg)), unit: 'm', formula: 'x = (v_n − v_t sinβ)·L/(v_t cosβ)',
    })),
    {
      quantity: { en: 'Resultant speed 4 ⊥ 3 m/s', vi: 'Tốc độ tổng hợp 4 ⊥ 3 m/s' },
      params: { vb: 4, vw: 3, beta: 0 }, until: 2, measure: (s) => Math.hypot(s.vx, s.vy), expected: () => 5, unit: 'm/s', formula: 'v = √(v₁² + v₂²)',
    },
  ],
};
export default sim;
