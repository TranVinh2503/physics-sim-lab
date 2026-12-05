/* Con lắc đơn: θ'' = −(g/L)·sin θ − b·θ'. Đo chu kì thật từ hai lần qua vị trí cân bằng cùng chiều. */
import {draw as D, num, pick, deg, lang, clamp} from '../engine/core';

  const sim = {
    id: 'pendulum',
    grade: 11,
    topic: 'wave',
    title: { en: 'Simple pendulum', vi: 'Con lắc đơn' },
    summary: {
      en: 'Change the length, mass and amplitude. Find out what really changes the period.',
      vi: 'Thay đổi chiều dài, khối lượng và biên độ. Tìm xem điều gì thực sự làm chu kì thay đổi.',
    },
    autoplay: true,
    controls: [
      { type: 'slider', key: 'L', label: { en: 'Length L', vi: 'Chiều dài dây L' }, min: 0.2, max: 2, step: 0.05, value: 1, unit: 'm', reset: true },
      { type: 'slider', key: 'th0', label: { en: 'Amplitude θ₀', vi: 'Biên độ góc θ₀' }, min: 5, max: 60, step: 1, value: 15, unit: '°', reset: true },
      { type: 'slider', key: 'm', label: { en: 'Mass of the bob m', vi: 'Khối lượng quả nặng m' }, min: 0.1, max: 2, step: 0.1, value: 0.5, unit: 'kg' },
      {
        type: 'choice', key: 'g', label: { en: 'Gravity', vi: 'Gia tốc trọng trường' }, value: 9.8, reset: true,
        options: [
          { value: 9.8, label: { en: 'Earth (g = 9.8)', vi: 'Trái Đất (g = 9,8)' } },
          { value: 1.6, label: { en: 'Moon (g = 1.6)', vi: 'Mặt Trăng (g = 1,6)' } },
          { value: 24.8, label: { en: 'Jupiter (g = 24.8)', vi: 'Sao Mộc (g = 24,8)' } },
        ],
      },
      { type: 'check', key: 'damp', label: { en: 'Air resistance (damping)', vi: 'Có lực cản (tắt dần)' }, value: false },
    ],

    init: (p) => ({ t: 0, th: p.th0 * deg, w: 0, lastCross: null, Tm: null, trail: [] }),

    step(s, dt, p) {
      const b = p.damp ? 0.18 : 0;
      const prev = s.th;
      s.w += (-(p.g / p.L) * Math.sin(s.th) - b * s.w) * dt;
      s.th += s.w * dt;
      s.t += dt;
      if (prev < 0 && s.th >= 0) {
        if (s.lastCross !== null) s.Tm = s.t - s.lastCross;
        s.lastCross = s.t;
      }
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#f7f6ff');
      const narrow = W < 600;
      const px = narrow ? W * 0.3 : W * 0.4, py = 34, ppm = (H - 100) / 2.05;
      const Lp = p.L * ppm;
      const bx = px + Lp * Math.sin(s.th), by = py + Lp * Math.cos(s.th);
      const th0 = p.th0 * deg;

      // giá treo
      ctx.fillStyle = '#5b6178';
      ctx.fillRect(px - 70, py - 12, 140, 10);
      for (let i = -70; i < 70; i += 10) {
        ctx.strokeStyle = '#8f95ab'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px + i, py - 12); ctx.lineTo(px + i + 8, py - 22); ctx.stroke();
      }

      // vị trí cân bằng, cung biên độ
      D.dashed(ctx, px, py, px, py + Lp + 30, '#a4a9bd');
      D.text(ctx, pick({ en: 'equilibrium', vi: 'VTCB' }), px + 6, py + Lp + 30, { size: 11, color: '#8a90a6' });
      ctx.save();
      ctx.strokeStyle = 'rgba(124,92,255,.25)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(px, py, Lp, Math.PI / 2 - th0, Math.PI / 2 + th0);
      ctx.stroke();
      ctx.restore();

      // dây và quả nặng
      ctx.strokeStyle = '#30344a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
      const r = 9 + 9 * Math.sqrt(p.m);
      const grad = ctx.createRadialGradient(bx - r / 3, by - r / 3, 2, bx, by, r);
      grad.addColorStop(0, '#b9a6ff');
      grad.addColorStop(1, '#5a3fd6');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, num(p.m, 1, lang()) + ' kg', bx, by, { align: 'center', size: 11, weight: 700, color: '#fff' });

      // vectơ vận tốc (tiếp tuyến)
      const v = s.w * p.L, vk = 22;
      D.arrow(ctx, bx, by, bx + v * vk * Math.cos(s.th), by - v * vk * Math.sin(s.th), '#1f8a4c', 3);

      // góc lệch
      D.text(ctx, `θ = ${num(s.th / deg, 1, lang())}°`, px + 10, py + 40, { color: '#5a3fd6', weight: 700 });

      // cột năng lượng
      const KE = 0.5 * p.m * v * v, PE = p.m * p.g * p.L * (1 - Math.cos(s.th));
      const E0 = Math.max(p.m * p.g * p.L * (1 - Math.cos(th0)), 1e-9);
      const bars = [
        [pick({ en: 'Kinetic', vi: 'Động năng' }), KE, '#1f8a4c'],
        [pick({ en: 'Potential', vi: 'Thế năng' }), PE, '#2f5bea'],
        [pick({ en: 'Total', vi: 'Cơ năng' }), KE + PE, '#e08a1e'],
      ];
      const bw = narrow ? 16 : 34, gap = narrow ? 30 : 36, bh = H * 0.5, x0 = W - 3 * (bw + gap) + gap / 2 - 10, y0 = H * 0.25 + bh;
      D.text(ctx, pick({ en: 'Energy (J)', vi: 'Năng lượng (J)' }), x0 - (narrow ? 14 : 0), H * 0.25 - 26, { weight: 700, color: '#30344a', size: narrow ? 11 : 13 });
      bars.forEach(([lab, val, col], i) => {
        const x = x0 + i * (bw + gap), h = (val / E0) * bh;
        ctx.fillStyle = '#e8e9f2';
        ctx.fillRect(x, y0 - bh, bw, bh);
        ctx.fillStyle = col;
        ctx.fillRect(x, y0 - Math.min(h, bh), bw, Math.min(h, bh));
        D.text(ctx, lab, x + bw / 2, y0 + 14, { align: 'center', size: narrow ? 9 : 11, color: col, weight: 700 });
        D.text(ctx, num(val, 2, lang()), x + bw / 2, y0 + 30, { align: 'center', size: narrow ? 9 : 11, color: '#5d6680' });
      });
    },

    readouts(s, p) {
      const v = s.w * p.L;
      return [
        { label: { en: 'Period (formula) 2π√(L/g)', vi: 'Chu kì (công thức) 2π√(L/g)' }, value: 2 * Math.PI * Math.sqrt(p.L / p.g), unit: 's' },
        { label: { en: 'Period (measured)', vi: 'Chu kì (đo được)' }, value: s.Tm === null ? NaN : s.Tm, unit: 's' },
        { label: { en: 'Frequency f', vi: 'Tần số f' }, value: 1 / (2 * Math.PI * Math.sqrt(p.L / p.g)), unit: 'Hz' },
        { label: { en: 'Angle θ', vi: 'Li độ góc θ' }, value: s.th / deg, unit: '°' },
        { label: { en: 'Speed v', vi: 'Tốc độ v' }, value: Math.abs(v), unit: 'm/s' },
        { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
      ];
    },

    describe(s, p) {
      const T = 2 * Math.PI * Math.sqrt(p.L / p.g);
      const amp = Math.max(Math.abs(s.th), 1e-6);
      const n = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
      const omega = Math.sqrt(p.g / p.L);
      const phaseNearBottom = Math.abs(s.th) < 0.25 * p.th0 * deg;
      const nearTop = Math.abs(s.w) < 0.25 * omega * p.th0 * deg;
      let o;
      if (phaseNearBottom)
        o = {
          en: 'The bob is passing the equilibrium position: its speed is greatest and almost all its energy is kinetic.',
          vi: 'Quả nặng đang đi qua vị trí cân bằng: tốc độ lớn nhất và gần như toàn bộ năng lượng là động năng.',
        };
      else if (nearTop && amp > 0.01)
        o = {
          en: 'The bob is at an extreme position: it stops for an instant and its energy is almost all potential.',
          vi: 'Quả nặng ở vị trí biên: nó dừng lại trong khoảnh khắc và năng lượng gần như toàn bộ là thế năng.',
        };
      else
        o = {
          en: `The pendulum swings with a period of about ${n(T)} s. Try changing the mass: the period does not change.`,
          vi: `Con lắc dao động với chu kì khoảng ${v(T)} s. Thử đổi khối lượng: chu kì không thay đổi.`,
        };
      if (p.damp) {
        o.en += ' Air resistance makes the amplitude smaller and smaller (damped oscillation).';
        o.vi += ' Lực cản làm biên độ nhỏ dần (dao động tắt dần).';
      }
      return o;
    },

    ideas: [
      { en: 'For small angles: period T = 2π√(L/g), frequency f = 1/T.', vi: 'Với góc nhỏ: chu kì T = 2π√(L/g), tần số f = 1/T.' },
      { en: 'The period does not depend on the mass of the bob.', vi: 'Chu kì không phụ thuộc khối lượng quả nặng.' },
      { en: 'Make L four times longer → T becomes twice as long.', vi: 'Tăng L lên 4 lần → T tăng 2 lần.' },
      { en: 'Without friction, mechanical energy is conserved: kinetic and potential energy change into each other.', vi: 'Khi không có ma sát, cơ năng được bảo toàn: động năng và thế năng chuyển hóa qua lại.' },
    ],

    vocab: [
      { en: 'pendulum', ipa: '/ˈpen.djə.ləm/', vi: 'con lắc', ex: { en: 'A simple pendulum is a small bob on a light string.', vi: 'Con lắc đơn là một quả nặng nhỏ treo vào sợi dây nhẹ.' } },
      { en: 'bob', ipa: '/bɒb/', vi: 'quả nặng (của con lắc)', ex: { en: 'The bob swings from side to side.', vi: 'Quả nặng đung đưa qua lại.' } },
      { en: 'oscillation', ipa: '/ˌɒs.ɪˈleɪ.ʃən/', vi: 'dao động', ex: { en: 'One complete oscillation takes one period.', vi: 'Một dao động toàn phần mất một chu kì.' } },
      { en: 'period', ipa: '/ˈpɪə.ri.əd/', vi: 'chu kì', ex: { en: 'The period of this pendulum is about two seconds.', vi: 'Chu kì của con lắc này khoảng hai giây.' } },
      { en: 'frequency', ipa: '/ˈfriː.kwən.si/', vi: 'tần số', ex: { en: 'Frequency is the number of oscillations per second.', vi: 'Tần số là số dao động trong một giây.' } },
      { en: 'amplitude', ipa: '/ˈæm.plɪ.tʃuːd/', vi: 'biên độ', ex: { en: 'Damping makes the amplitude decrease.', vi: 'Lực cản làm biên độ giảm dần.' } },
      { en: 'equilibrium position', ipa: '/ˌiː.kwɪˈlɪb.ri.əm pəˈzɪʃ.ən/', vi: 'vị trí cân bằng', ex: { en: 'The bob moves fastest at the equilibrium position.', vi: 'Quả nặng chuyển động nhanh nhất ở vị trí cân bằng.' } },
      { en: 'kinetic energy', ipa: '/kɪˈnet.ɪk ˈen.ə.dʒi/', vi: 'động năng', ex: { en: 'Kinetic energy is the energy of motion.', vi: 'Động năng là năng lượng do chuyển động.' } },
      { en: 'potential energy', ipa: '/pəˈten.ʃəl ˈen.ə.dʒi/', vi: 'thế năng', ex: { en: 'Potential energy is greatest at the highest point.', vi: 'Thế năng lớn nhất ở điểm cao nhất.' } },
      { en: 'damping', ipa: '/ˈdæm.pɪŋ/', vi: 'sự tắt dần', ex: { en: 'Damping is caused by air resistance.', vi: 'Sự tắt dần do lực cản không khí gây ra.' } },
    ],

    quiz: [
      {
        q: { en: 'You make the bob heavier but keep the same length. The period…', vi: 'Thay quả nặng nặng hơn nhưng giữ nguyên chiều dài. Chu kì sẽ…' },
        options: [{ en: 'increases', vi: 'tăng' }, { en: 'decreases', vi: 'giảm' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'becomes zero', vi: 'bằng 0' }],
        answer: 2,
        explain: { en: 'T = 2π√(L/g) has no mass in it, so the period stays the same.', vi: 'Công thức T = 2π√(L/g) không chứa khối lượng nên chu kì không đổi.' },
      },
      {
        q: { en: 'To make the period twice as long, the length must be…', vi: 'Để chu kì tăng gấp đôi, chiều dài dây phải…' },
        options: [{ en: 'two times longer', vi: 'tăng 2 lần' }, { en: 'four times longer', vi: 'tăng 4 lần' }, { en: 'two times shorter', vi: 'giảm 2 lần' }, { en: 'the same', vi: 'giữ nguyên' }],
        answer: 1,
        explain: { en: 'T is proportional to √L, so L must be 4 times longer: √4 = 2.', vi: 'T tỉ lệ với √L nên L phải tăng 4 lần: √4 = 2.' },
      },
      {
        q: { en: 'Where is the speed of the bob greatest?', vi: 'Tốc độ của quả nặng lớn nhất ở đâu?' },
        options: [{ en: 'At an extreme position', vi: 'Ở vị trí biên' }, { en: 'At the equilibrium position', vi: 'Ở vị trí cân bằng' }, { en: 'Halfway up', vi: 'Ở giữa đường đi lên' }, { en: 'It is the same everywhere', vi: 'Như nhau ở mọi nơi' }],
        answer: 1,
        explain: { en: 'At the lowest point all the potential energy has become kinetic energy.', vi: 'Ở điểm thấp nhất, toàn bộ thế năng đã chuyển thành động năng.' },
      },
      {
        q: { en: 'A pendulum makes 2 complete oscillations every second. Its frequency is…', vi: 'Một con lắc thực hiện 2 dao động toàn phần mỗi giây. Tần số của nó là…' },
        options: [{ en: '2 Hz', vi: '2 Hz' }, { en: '0.5 Hz', vi: '0,5 Hz' }, { en: '2 s', vi: '2 s' }, { en: '0.5 s', vi: '0,5 s' }],
        answer: 0,
        explain: { en: 'Frequency = oscillations per second = 2 Hz. The period is 0.5 s.', vi: 'Tần số = số dao động mỗi giây = 2 Hz. Chu kì là 0,5 s.' },
      },
    ],
  };
export default sim;
