/* Công và công suất (Bài 23, 24): kéo thùng hàng bằng lực F hợp với phương ngang góc α trên quãng đường s.
   A = F·s·cosα. Thùng chuyển động đều (lực kéo đúng bằng lực cản tổng), tốc độ v. Công suất P = A/t = F·v·cosα. */
import { draw as D, num, pick, n, deg } from '../engine/core';

const DIST = 10;

const sim = {
  id: 'work-power',
  grade: 10,
  topic: 'mech',
  title: { en: 'Work and power', vi: 'Công và công suất' },
  summary: {
    en: 'Pull a crate 10 m with a rope at an angle. Find the work done and how fast it is done.',
    vi: 'Kéo thùng hàng đi 10 m bằng dây chếch một góc. Tính công thực hiện và tốc độ thực hiện công.',
  },
  autoplay: false,
  runLabel: { en: 'Pull', vi: 'Kéo' },
  controls: [
    { type: 'slider', key: 'F', label: { en: 'Pulling force F', vi: 'Lực kéo F' }, min: 10, max: 200, step: 10, value: 100, unit: 'N', reset: true },
    { type: 'slider', key: 'alpha', label: { en: 'Rope angle α', vi: 'Góc dây α' }, min: 0, max: 90, step: 5, value: 30, unit: '°', reset: true },
    { type: 'slider', key: 'v', label: { en: 'Steady speed v', vi: 'Tốc độ đều v' }, min: 0.5, max: 4, step: 0.5, value: 1, unit: 'm/s', reset: true },
  ],
  init: (p) => ({ t: 0, x: 0, T: DIST / p.v }),
  done: (s) => s.x >= DIST,
  step(s, dt, p) { s.t = Math.min(s.t + dt, s.T); s.x = p.v * s.t; },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const a = p.alpha * deg, ground = H * 0.62, L = 50, k = (W - L - 160) / DIST;
    ctx.fillStyle = '#ddd4c2'; ctx.fillRect(0, ground, W, H - ground);
    for (let x = 0; x <= DIST; x += 1) { ctx.fillStyle = '#8c8270'; ctx.fillRect(L + x * k, ground, 1, x % 5 ? 6 : 12); if (x % 5 === 0) D.text(ctx, `${x} m`, L + x * k, ground + 22, { align: 'center', size: 11, color: '#6b6352' }); }
    const bx = L + s.x * k, bw = 64, bh = 50;
    ctx.fillStyle = '#c58b4a'; ctx.fillRect(bx - bw / 2, ground - bh, bw, bh);
    ctx.strokeStyle = '#7a5129'; ctx.lineWidth = 2; ctx.strokeRect(bx - bw / 2, ground - bh, bw, bh);
    ctx.beginPath(); ctx.moveTo(bx - bw / 2, ground - bh); ctx.lineTo(bx + bw / 2, ground); ctx.moveTo(bx + bw / 2, ground - bh); ctx.lineTo(bx - bw / 2, ground); ctx.stroke();
    const ox = bx + bw / 2, oy = ground - bh / 2, len = 70 + p.F * 0.45;
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 110 * Math.cos(a), oy - 110 * Math.sin(a)); ctx.stroke();
    D.arrow(ctx, ox, oy, ox + len * Math.cos(a), oy - len * Math.sin(a), '#1f8a4c', 4);
    D.text(ctx, `F = ${p.F} N`, ox + len * Math.cos(a) + 8, oy - len * Math.sin(a) - 8, { color: '#1f8a4c', weight: 700 });
    if (p.alpha > 0 && p.alpha < 90) {
      D.dashed(ctx, ox, oy, ox + len * Math.cos(a), oy, '#2f5bea', 2);
      D.text(ctx, `F·cosα = ${n(p.F * Math.cos(a), 1)} N`, ox + 6, oy + 16, { color: '#2f5bea', weight: 700, size: 12 });
    }
    const A = p.F * s.x * Math.cos(a);
    D.text(ctx, `${pick({ en: 'Work', vi: 'Công' })} A = ${n(A, 0)} J`, 20, 30, { weight: 800, size: 16, color: '#3c2a8a' });
    D.text(ctx, `${pick({ en: 'Power', vi: 'Công suất' })} P = ${n(p.F * p.v * Math.cos(a), 1)} W`, 20, 56, { weight: 800, size: 16, color: '#b5650d' });
  },

  readouts: (s, p) => {
    const c = Math.cos(p.alpha * deg);
    return [
      { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
      { label: { en: 'Displacement s', vi: 'Độ dịch chuyển s' }, value: s.x, unit: 'm' },
      { label: { en: 'Work A = F·s·cosα', vi: 'Công A = F·s·cosα' }, value: p.F * s.x * c, unit: 'J', d: 0 },
      { label: { en: 'Power P = A/t', vi: 'Công suất P = A/t' }, value: p.F * p.v * c, unit: 'W', d: 1 },
      { label: { en: 'Total work over 10 m', vi: 'Tổng công trên 10 m' }, value: p.F * DIST * c, unit: 'J', d: 0 },
    ];
  },

  describe(s, p) {
    const c = Math.cos(p.alpha * deg), e = (x, d = 0) => num(x, d, 'en'), v = (x, d = 0) => num(x, d, 'vi');
    if (p.alpha === 90) return { en: 'The rope pulls straight up, perpendicular to the motion. This force does no work: A = 0.', vi: 'Dây kéo thẳng đứng, vuông góc với hướng chuyển động. Lực này không sinh công: A = 0.' };
    if (s.t === 0) return { en: `Only the part of F along the motion (F·cosα = ${e(p.F * c, 1)} N) does work. Press Pull.`, vi: `Chỉ thành phần của F theo hướng chuyển động (F·cosα = ${v(p.F * c, 1)} N) mới sinh công. Bấm Kéo.` };
    return { en: `Work done so far: ${e(p.F * s.x * c)} J. Pulling faster does the same work in less time, so the power is larger (${e(p.F * p.v * c, 1)} W).`, vi: `Công đã thực hiện: ${v(p.F * s.x * c)} J. Kéo nhanh hơn thì cùng một công được thực hiện trong thời gian ngắn hơn, nên công suất lớn hơn (${v(p.F * p.v * c, 1)} W).` };
  },

  ideas: [
    { en: 'Work: A = F·s·cos α, measured in joules (1 J = 1 N·m).', vi: 'Công: A = F·s·cos α, đơn vị jun (1 J = 1 N·m).' },
    { en: 'α < 90°: positive work (driving force); α = 90°: no work; α > 90°: negative work (resisting force).', vi: 'α < 90°: công dương (công phát động); α = 90°: không sinh công; α > 90°: công âm (công cản).' },
    { en: 'Power is the rate of doing work: P = A/t = F·v, measured in watts (W).', vi: 'Công suất là tốc độ thực hiện công: P = A/t = F·v, đơn vị oát (W).' },
  ],
  vocab: [
    { en: 'work', ipa: '/wɜːk/', vi: 'công (cơ học)', ex: { en: 'The force does 870 J of work.', vi: 'Lực thực hiện công 870 J.' } },
    { en: 'power', ipa: '/ˈpaʊ.ər/', vi: 'công suất', ex: { en: 'This motor has a power of 500 W.', vi: 'Động cơ này có công suất 500 W.' } },
    { en: 'watt', ipa: '/wɒt/', vi: 'oát (đơn vị công suất)', ex: { en: 'One watt is one joule per second.', vi: 'Một oát bằng một jun trên giây.' } },
    { en: 'perpendicular', ipa: '/ˌpɜː.pənˈdɪk.jə.lər/', vi: 'vuông góc', ex: { en: 'A force perpendicular to the motion does no work.', vi: 'Lực vuông góc với hướng chuyển động không sinh công.' } },
    { en: 'rate', ipa: '/reɪt/', vi: 'tốc độ (mức độ nhanh chậm)', ex: { en: 'Power is the rate of doing work.', vi: 'Công suất là tốc độ thực hiện công.' } },
    { en: 'energy transfer', ipa: '/ˈen.ə.dʒi ˈtræns.fɜːr/', vi: 'sự truyền năng lượng', ex: { en: 'Work is a way of energy transfer.', vi: 'Công là một cách truyền năng lượng.' } },
  ],
  quiz: [
    {
      q: { en: 'F = 100 N at 60° pulls a box 10 m. The work done is…', vi: 'Lực F = 100 N chếch 60° kéo thùng đi 10 m. Công thực hiện là…' },
      options: [{ en: '500 J', vi: '500 J' }, { en: '866 J', vi: '866 J' }, { en: '1000 J', vi: '1000 J' }],
      answer: 0, explain: { en: 'A = 100 × 10 × cos 60° = 500 J.', vi: 'A = 100 × 10 × cos 60° = 500 J.' },
    },
    {
      q: { en: 'A student carries a bag horizontally at constant height. The work done by the upward force on the bag is…', vi: 'Một bạn xách cặp đi ngang, giữ độ cao không đổi. Công của lực nâng cặp là…' },
      options: [{ en: 'positive', vi: 'dương' }, { en: 'zero', vi: 'bằng 0' }, { en: 'negative', vi: 'âm' }],
      answer: 1, explain: { en: 'The force is perpendicular to the displacement, so A = 0.', vi: 'Lực vuông góc với độ dịch chuyển nên A = 0.' },
    },
    {
      q: { en: 'A crane lifts 1000 J of work in 4 s. Its power is…', vi: 'Cần cẩu thực hiện công 1000 J trong 4 s. Công suất là…' },
      options: [{ en: '250 W', vi: '250 W' }, { en: '4000 W', vi: '4000 W' }, { en: '1004 W', vi: '1004 W' }],
      answer: 0, explain: { en: 'P = A/t = 1000/4 = 250 W.', vi: 'P = A/t = 1000/4 = 250 W.' },
    },
  ],
  verify: [[100, 30, 1], [150, 60, 2], [80, 0, 0.5]].map(([F, alpha, v]) => ({
    quantity: { en: `Work over 10 m: F = ${F} N, α = ${alpha}°`, vi: `Công trên 10 m: F = ${F} N, α = ${alpha}°` },
    params: { F, alpha, v }, until: 'done', measure: (s, p) => p.F * s.x * Math.cos(p.alpha * deg),
    expected: (p) => p.F * DIST * Math.cos(p.alpha * deg), unit: 'J', formula: 'A = F·s·cosα',
  })).concat([{
    quantity: { en: 'Power A/t vs F·v·cosα (F = 150 N, 60°, 2 m/s)', vi: 'Công suất A/t so với F·v·cosα (F = 150 N, 60°, 2 m/s)' },
    params: { F: 150, alpha: 60, v: 2 }, until: 'done', measure: (s, p) => (p.F * s.x * Math.cos(p.alpha * deg)) / s.t,
    expected: (p) => p.F * p.v * Math.cos(p.alpha * deg), unit: 'W', formula: 'P = A/t = F·v·cosα',
  }]),
};
export default sim;
