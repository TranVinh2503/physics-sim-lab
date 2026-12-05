/* Chuyển động ném xiên: nghiệm giải tích x = v₀cosα·t, y = h₀ + v₀sinα·t − gt²/2. */
import {draw as D, num, pick, deg, lang, clamp} from '../engine/core';
  let ghosts = [], ghostKey = '';
  /** Quỹ đạo các lần ném trước (để cảnh 3D vẽ lại). */
  export const getGhosts = () => ghosts;

  function frame(p) {
    // Khung nhìn cố định theo v₀, g, h₀ (không theo góc) để so sánh các góc ném trên cùng một tỉ lệ.
    const v2 = p.v0 * p.v0;
    const Rmax = (v2 / p.g) * Math.sqrt(1 + (2 * p.g * p.h0) / v2);
    const Hmax = p.h0 + v2 / (2 * p.g);
    return { X: Math.max(Rmax, 2) * 1.08, Y: Math.max(Hmax, 1) * 1.12 };
  }

  const sim = {
    id: 'projectile',
    thumbT: 1.2, // ảnh thu nhỏ dừng trước khi chạm đất để không thêm quỹ đạo cũ
    grade: 10,
    topic: 'mech',
    title: { en: 'Projectile motion', vi: 'Chuyển động ném' },
    summary: {
      en: 'Launch a ball and see how its horizontal and vertical motions happen independently.',
      vi: 'Ném một quả bóng và quan sát chuyển động theo phương ngang và phương thẳng đứng diễn ra độc lập.',
    },
    autoplay: false,
    runLabel: { en: 'Launch', vi: 'Ném' },
    controls: [
      { type: 'slider', key: 'v0', label: { en: 'Initial speed v₀', vi: 'Tốc độ ban đầu v₀' }, min: 5, max: 30, step: 1, value: 18, unit: 'm/s', reset: true },
      { type: 'slider', key: 'angle', label: { en: 'Launch angle α', vi: 'Góc ném α' }, min: 0, max: 90, step: 1, value: 45, unit: '°', reset: true },
      { type: 'slider', key: 'h0', label: { en: 'Launch height h₀', vi: 'Độ cao ban đầu h₀' }, min: 0, max: 20, step: 1, value: 0, unit: 'm', reset: true },
      {
        type: 'choice', key: 'g', label: { en: 'Where are you?', vi: 'Bạn đang ở đâu?' }, value: 9.8, reset: true,
        options: [
          { value: 9.8, label: { en: 'Earth (g = 9.8)', vi: 'Trái Đất (g = 9,8)' } },
          { value: 3.7, label: { en: 'Mars (g = 3.7)', vi: 'Sao Hỏa (g = 3,7)' } },
          { value: 1.6, label: { en: 'Moon (g = 1.6)', vi: 'Mặt Trăng (g = 1,6)' } },
        ],
      },
      { type: 'check', key: 'vec', label: { en: 'Show velocity vectors', vi: 'Hiện vectơ vận tốc' }, value: true },
    ],

    init(p) {
      const a = p.angle * deg, g = p.g;
      const vx = p.v0 * Math.cos(a), vy0 = p.v0 * Math.sin(a);
      const T = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * p.h0)) / g;
      const key = `${p.v0}|${g}|${p.h0}`;
      if (key !== ghostKey) { ghosts = []; ghostKey = key; }
      return {
        t: 0, x: 0, y: p.h0, vx, vy0, vy: vy0, g, h0: p.h0, T,
        R: vx * T, H: p.h0 + (vy0 > 0 ? (vy0 * vy0) / (2 * g) : 0),
        trail: [[0, p.h0]], landed: false, angle: p.angle, frame: frame(p),
      };
    },
    done: (s) => s.landed,

    step(s, dt) {
      if (s.landed) return;
      s.t = Math.min(s.t + dt, s.T);
      s.x = s.vx * s.t;
      s.y = s.h0 + s.vy0 * s.t - 0.5 * s.g * s.t * s.t;
      s.vy = s.vy0 - s.g * s.t;
      const last = s.trail[s.trail.length - 1];
      if (Math.hypot(s.x - last[0], s.y - last[1]) > s.frame.X / 300) s.trail.push([s.x, s.y]);
      if (s.t >= s.T) {
        s.landed = true;
        s.y = 0;
        s.trail.push([s.x, 0]);
        ghosts.push({ trail: s.trail, angle: s.angle });
        if (ghosts.length > 4) ghosts.shift();
      }
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#f4f8ff');
      const left = 56, bottom = 44, top = 24, right = 24;
      const k = Math.min((W - left - right) / s.frame.X, (H - bottom - top) / s.frame.Y);
      const X = (x) => left + x * k, Y = (y) => H - bottom - y * k;

      // trục và vạch chia
      ctx.fillStyle = '#e3ecd9';
      ctx.fillRect(0, Y(0), W, bottom);
      ctx.strokeStyle = '#7c8a6a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke();
      const st = D.niceStep(s.frame.X, 8);
      for (let x = 0; X(x) < W - 10; x += st) {
        ctx.fillStyle = '#7c8a6a';
        ctx.fillRect(X(x) - 0.5, Y(0), 1, 6);
        D.text(ctx, num(x, st < 1 ? 1 : 0), X(x), Y(0) + 16, { align: 'center', size: 11, color: '#56614a' });
      }
      D.text(ctx, 'x (m)', W - right, Y(0) + 32, { align: 'right', size: 11, color: '#56614a' });

      // bệ ném
      if (s.h0 > 0) {
        ctx.fillStyle = '#c9b48f';
        ctx.fillRect(X(0) - 26, Y(s.h0), 30, s.h0 * k);
        ctx.strokeStyle = '#9b8560';
        ctx.strokeRect(X(0) - 26, Y(s.h0), 30, s.h0 * k);
      }

      // các lần ném trước (để so sánh)
      const placed = [];
      ghosts.forEach((g) => {
        if (g.trail === s.trail) return;
        ctx.strokeStyle = 'rgba(120,130,160,.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        g.trail.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
        ctx.stroke();
        const e = g.trail[g.trail.length - 1];
        let ly = Y(0) - 10;
        while (placed.some(([px, py]) => Math.abs(px - X(e[0])) < 34 && Math.abs(py - ly) < 12)) ly -= 14;
        placed.push([X(e[0]), ly]);
        D.text(ctx, g.angle + '°', X(e[0]), ly, { align: 'center', size: 11, color: '#7a8299', bg: 'rgba(244,248,255,.9)' });
      });

      // quỹ đạo dự đoán
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(47,91,234,.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = (s.T * i) / 60;
        const x = s.vx * t, y = s.h0 + s.vy0 * t - 0.5 * s.g * t * t;
        i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
      }
      ctx.stroke();
      ctx.restore();

      // nòng ném
      ctx.save();
      ctx.translate(X(0), Y(s.h0));
      ctx.rotate(-s.angle * deg);
      ctx.fillStyle = '#3b4256';
      ctx.fillRect(-6, -7, 40, 14);
      ctx.restore();
      ctx.fillStyle = '#3b4256';
      ctx.beginPath(); ctx.arc(X(0), Y(s.h0), 10, 0, Math.PI * 2); ctx.fill();

      // vết bay
      ctx.strokeStyle = '#2f5bea';
      ctx.lineWidth = 3;
      ctx.beginPath();
      s.trail.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.lineTo(X(s.x), Y(s.y));
      ctx.stroke();

      // độ cao cực đại
      if (s.vy0 > 0 && (s.vy < 0 || s.landed)) {
        const xa = s.vx * (s.vy0 / s.g);
        D.dashed(ctx, X(0), Y(s.H), X(xa), Y(s.H), '#e08a1e');
        D.text(ctx, `${pick({ en: 'Max height', vi: 'Độ cao cực đại' })} = ${num(s.H, 1, lang())} m`, X(xa) + 8, Y(s.H) - 12, { color: '#b5650d', size: 12, bg: 'rgba(255,255,255,.85)' });
      }
      if (s.landed) {
        D.text(ctx, `${pick({ en: 'Range', vi: 'Tầm xa' })} = ${num(s.R, 1, lang())} m`, X(s.R), Y(0) - 24, { align: 'center', color: '#1f8a4c', weight: 700, bg: 'rgba(255,255,255,.9)' });
      }

      // bóng
      const bx = X(s.x), by = Y(s.y);
      ctx.fillStyle = '#ef4b4b';
      ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a82a2a'; ctx.lineWidth = 1.5; ctx.stroke();

      if (p.vec && !s.landed) {
        const vk = 3.2;
        D.arrow(ctx, bx, by, bx + s.vx * vk, by, '#2f5bea');
        D.arrow(ctx, bx, by, bx, by - s.vy * vk, '#d63b8f');
        D.arrow(ctx, bx, by, bx + s.vx * vk, by - s.vy * vk, '#1f8a4c', 2.5);
        D.text(ctx, 'vₓ', bx + s.vx * vk + 6, by + 10, { color: '#2f5bea', weight: 700 });
        D.text(ctx, 'vy', bx + 8, by - s.vy * vk, { color: '#d63b8f', weight: 700 });
        D.text(ctx, 'v', bx + s.vx * vk + 6, by - s.vy * vk - 6, { color: '#1f8a4c', weight: 700 });
      }
    },

    readouts: (s) => [
      { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
      { label: { en: 'Position x', vi: 'Tọa độ x' }, value: s.x, unit: 'm' },
      { label: { en: 'Height y', vi: 'Độ cao y' }, value: s.y, unit: 'm' },
      { label: { en: 'Horizontal velocity vₓ', vi: 'Vận tốc ngang vₓ' }, value: s.vx, unit: 'm/s' },
      { label: { en: 'Vertical velocity v<sub>y</sub>', vi: 'Vận tốc đứng v<sub>y</sub>' }, value: s.landed ? 0 : s.vy, unit: 'm/s' },
      { label: { en: 'Predicted range', vi: 'Tầm xa dự đoán' }, value: s.R, unit: 'm' },
    ],

    describe(s, p) {
      const n = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
      if (s.t === 0)
        return {
          en: `Press Launch to throw the ball at ${p.v0} m/s and ${p.angle}°. The predicted range is ${n(s.R)} m.`,
          vi: `Bấm Ném để ném bóng với tốc độ ${p.v0} m/s, góc ${p.angle}°. Tầm xa dự đoán là ${v(s.R)} m.`,
        };
      if (s.landed)
        return {
          en: `The ball landed ${n(s.R)} m away after ${n(s.T, 2)} s. Its maximum height was ${n(s.H)} m. Change the angle and launch again to compare.`,
          vi: `Quả bóng chạm đất cách ${v(s.R)} m sau ${v(s.T, 2)} s. Độ cao cực đại là ${v(s.H)} m. Đổi góc ném rồi ném lại để so sánh.`,
        };
      if (s.vy > 0)
        return {
          en: `The ball is rising. Its horizontal velocity stays at ${n(s.vx)} m/s, but gravity reduces its vertical velocity (${n(s.vy)} m/s).`,
          vi: `Quả bóng đang đi lên. Vận tốc theo phương ngang giữ nguyên ${v(s.vx)} m/s, còn trọng lực làm vận tốc theo phương thẳng đứng giảm dần (${v(s.vy)} m/s).`,
        };
      return {
        en: `The ball is falling. Its vertical velocity is now ${n(s.vy)} m/s, while the horizontal velocity is still ${n(s.vx)} m/s.`,
        vi: `Quả bóng đang rơi xuống. Vận tốc theo phương thẳng đứng lúc này là ${v(s.vy)} m/s, còn vận tốc theo phương ngang vẫn là ${v(s.vx)} m/s.`,
      };
    },

    ideas: [
      { en: 'Horizontal: no force acts, so vₓ = v₀·cos α is constant → x = v₀·cos α · t.', vi: 'Phương ngang: không có lực tác dụng nên vₓ = v₀·cos α không đổi → x = v₀·cos α · t.' },
      { en: 'Vertical: gravity gives a constant acceleration −g → y = h₀ + v₀·sin α · t − ½·g·t².', vi: 'Phương thẳng đứng: trọng lực gây gia tốc không đổi −g → y = h₀ + v₀·sin α · t − ½·g·t².' },
      { en: 'On flat ground (h₀ = 0): range R = v₀²·sin 2α / g, largest at α = 45°.', vi: 'Trên mặt đất phẳng (h₀ = 0): tầm xa R = v₀²·sin 2α / g, lớn nhất khi α = 45°.' },
      { en: 'Maximum height H = h₀ + (v₀·sin α)² / (2g). At the top, v_y = 0.', vi: 'Độ cao cực đại H = h₀ + (v₀·sin α)² / (2g). Tại đỉnh quỹ đạo, v_y = 0.' },
    ],

    vocab: [
      { en: 'projectile motion', ipa: '/prəˈdʒek.taɪl ˈməʊ.ʃən/', vi: 'chuyển động ném', ex: { en: 'Projectile motion is made of two independent motions.', vi: 'Chuyển động ném gồm hai chuyển động độc lập với nhau.' } },
      { en: 'trajectory', ipa: '/trəˈdʒek.tər.i/', vi: 'quỹ đạo', ex: { en: 'The trajectory of the ball is a parabola.', vi: 'Quỹ đạo của quả bóng là một đường parabol.' } },
      { en: 'launch angle', ipa: '/lɔːntʃ ˈæŋ.ɡəl/', vi: 'góc ném', ex: { en: 'A launch angle of 45° gives the longest range on flat ground.', vi: 'Góc ném 45° cho tầm xa lớn nhất trên mặt đất phẳng.' } },
      { en: 'initial velocity', ipa: '/ɪˈnɪʃ.əl vəˈlɒs.ə.ti/', vi: 'vận tốc ban đầu', ex: { en: 'The initial velocity of the ball is 18 metres per second.', vi: 'Vận tốc ban đầu của quả bóng là 18 mét trên giây.' } },
      { en: 'horizontal', ipa: '/ˌhɒr.ɪˈzɒn.təl/', vi: 'theo phương ngang', ex: { en: 'The horizontal velocity does not change during the flight.', vi: 'Vận tốc theo phương ngang không đổi trong suốt quá trình bay.' } },
      { en: 'vertical', ipa: '/ˈvɜː.tɪ.kəl/', vi: 'theo phương thẳng đứng', ex: { en: 'Gravity only changes the vertical velocity.', vi: 'Trọng lực chỉ làm thay đổi vận tốc theo phương thẳng đứng.' } },
      { en: 'range', ipa: '/reɪndʒ/', vi: 'tầm xa', ex: { en: 'The range is the horizontal distance the ball travels.', vi: 'Tầm xa là quãng đường theo phương ngang mà quả bóng đi được.' } },
      { en: 'maximum height', ipa: '/ˈmæk.sɪ.məm haɪt/', vi: 'độ cao cực đại', ex: { en: 'At its maximum height, the ball stops moving upwards.', vi: 'Ở độ cao cực đại, quả bóng ngừng đi lên.' } },
      { en: 'gravitational acceleration', ipa: '/ˌɡræv.ɪˈteɪ.ʃən.əl əkˌsel.əˈreɪ.ʃən/', vi: 'gia tốc trọng trường', ex: { en: 'The gravitational acceleration on the Moon is about 1.6 m/s².', vi: 'Gia tốc trọng trường trên Mặt Trăng khoảng 1,6 m/s².' } },
      { en: 'air resistance', ipa: '/eə rɪˈzɪs.təns/', vi: 'lực cản không khí', ex: { en: 'In this simulation we ignore air resistance.', vi: 'Trong mô phỏng này ta bỏ qua lực cản không khí.' } },
    ],

    quiz: [
      {
        q: { en: 'On flat ground (h₀ = 0), which launch angle gives the longest range?', vi: 'Trên mặt đất phẳng (h₀ = 0), góc ném nào cho tầm xa lớn nhất?' },
        options: [{ en: '30°', vi: '30°' }, { en: '45°', vi: '45°' }, { en: '60°', vi: '60°' }, { en: '90°', vi: '90°' }],
        answer: 1,
        explain: { en: 'R = v₀²·sin 2α / g is largest when sin 2α = 1, that is α = 45°.', vi: 'R = v₀²·sin 2α / g lớn nhất khi sin 2α = 1, tức α = 45°.' },
      },
      {
        q: { en: 'During the flight, what happens to the horizontal velocity?', vi: 'Trong khi bay, vận tốc theo phương ngang thay đổi thế nào?' },
        options: [
          { en: 'It increases.', vi: 'Tăng dần.' },
          { en: 'It stays the same.', vi: 'Không đổi.' },
          { en: 'It decreases.', vi: 'Giảm dần.' },
          { en: 'It becomes zero at the top.', vi: 'Bằng 0 tại đỉnh quỹ đạo.' },
        ],
        answer: 1,
        explain: { en: 'No horizontal force acts on the ball (air resistance ignored), so vₓ stays constant.', vi: 'Không có lực nào tác dụng theo phương ngang (bỏ qua lực cản) nên vₓ không đổi.' },
      },
      {
        q: { en: 'At the highest point of the trajectory, the vertical velocity is…', vi: 'Tại điểm cao nhất của quỹ đạo, vận tốc theo phương thẳng đứng…' },
        options: [{ en: 'zero', vi: 'bằng 0' }, { en: 'at its maximum', vi: 'lớn nhất' }, { en: 'equal to v₀', vi: 'bằng v₀' }, { en: 'equal to g', vi: 'bằng g' }],
        answer: 0,
        explain: { en: 'The ball stops going up and starts coming down, so v_y = 0 at the top.', vi: 'Quả bóng ngừng đi lên và bắt đầu rơi xuống nên v_y = 0 tại đỉnh.' },
      },
      {
        q: { en: 'You launch the ball on the Moon with the same speed and angle. The range will be…', vi: 'Ném bóng trên Mặt Trăng với cùng tốc độ và góc ném. Tầm xa sẽ…' },
        options: [{ en: 'larger', vi: 'lớn hơn' }, { en: 'smaller', vi: 'nhỏ hơn' }, { en: 'the same', vi: 'như cũ' }, { en: 'zero', vi: 'bằng 0' }],
        answer: 0,
        explain: { en: 'g on the Moon is smaller, and R is inversely proportional to g, so the range is larger.', vi: 'g trên Mặt Trăng nhỏ hơn, mà R tỉ lệ nghịch với g, nên tầm xa lớn hơn.' },
      },
    ],
  poe: {
    setup: { v0: 20, angle: 30, h0: 0, g: 9.8, vec: true },
    situation: { en: 'A ball is launched from flat ground at 20 m/s, once at 30° and once at 60°. Ignore air resistance.', vi: 'Ném một quả bóng từ mặt đất phẳng với vận tốc 20 m/s, một lần ở góc 30° và một lần ở góc 60°. Bỏ qua sức cản không khí.' },
    predict: {
      q: { en: 'Which launch goes further?', vi: 'Lần ném nào bay xa hơn?' },
      options: [{ en: 'The 60° launch (bigger angle)', vi: 'Ném góc 60° (góc lớn hơn)' }, { en: 'The 30° launch', vi: 'Ném góc 30°' }, { en: 'Both have the same range', vi: 'Hai lần có tầm xa bằng nhau' }],
      answer: 2,
    },
    observe: { en: 'Launch at 30°, then set the angle to 60° and launch again. Compare the two landing points. Also try 45°.', vi: 'Ném ở góc 30°, sau đó đặt góc 60° và ném lại. So sánh hai điểm rơi. Thử thêm góc 45°.' },
    explanation: { en: 'The range R = v₀²·sin 2α / g. Since sin 60° = sin 120°, the angles 30° and 60° give the same range. A bigger angle is not always further: the maximum is at 45°.', vi: 'Tầm xa R = v₀²·sin 2α / g. Vì sin 60° = sin 120° nên góc 30° và 60° cho cùng tầm xa. Góc càng lớn không có nghĩa là bay càng xa: tầm xa lớn nhất ở góc 45°.' },
    transfer: {
      q: { en: 'From the same height, ball 1 is thrown horizontally and ball 2 is dropped at the same moment. Which lands first?', vi: 'Từ cùng một độ cao, cùng lúc ném ngang bóng 1 và thả rơi bóng 2. Quả nào chạm đất trước?' },
      options: [{ en: 'Ball 1 (thrown)', vi: 'Bóng 1 (ném ngang)' }, { en: 'Ball 2 (dropped)', vi: 'Bóng 2 (thả rơi)' }, { en: 'Both at the same time', vi: 'Cả hai cùng lúc' }],
      answer: 2,
    },
  },

  verify: [
    ...[[20, 30], [20, 45], [20, 60], [15, 75]].map(([v0, angle]) => ({
      quantity: { en: `Range, v₀ = ${v0} m/s, α = ${angle}°`, vi: `Tầm xa, v₀ = ${v0} m/s, α = ${angle}°` },
      params: { v0, angle, h0: 0, g: 9.8, vec: true }, until: 'done', measure: (s) => s.x,
      expected: (p) => (p.v0 * p.v0 * Math.sin(2 * p.angle * deg)) / p.g, unit: 'm', formula: 'R = v₀²·sin2α / g',
    })),
    {
      quantity: { en: 'Maximum height, v₀ = 20 m/s, α = 60°', vi: 'Độ cao cực đại, v₀ = 20 m/s, α = 60°' },
      params: { v0: 20, angle: 60, h0: 0, g: 9.8, vec: true }, until: 'done', measure: (s) => s.H,
      expected: (p) => (p.v0 * Math.sin(p.angle * deg)) ** 2 / (2 * p.g), unit: 'm', formula: 'H = (v₀sinα)²/(2g)',
    },
    {
      quantity: { en: 'Horizontal throw from 20 m, v₀ = 10 m/s: range', vi: 'Ném ngang từ 20 m, v₀ = 10 m/s: tầm xa' },
      params: { v0: 10, angle: 0, h0: 20, g: 9.8, vec: true }, until: 'done', measure: (s) => s.x,
      expected: (p) => p.v0 * Math.sqrt((2 * p.h0) / p.g), unit: 'm', formula: 'L = v₀·√(2h/g)',
    },
    {
      quantity: { en: 'Flight time on the Moon, v₀ = 10 m/s, α = 45°', vi: 'Thời gian bay trên Mặt Trăng, v₀ = 10 m/s, α = 45°' },
      params: { v0: 10, angle: 45, h0: 0, g: 1.6, vec: true }, until: 'done', measure: (s) => s.t,
      expected: (p) => (2 * p.v0 * Math.sin(p.angle * deg)) / p.g, unit: 's', formula: 't = 2v₀sinα/g',
    },
  ],
  };
export default sim;
