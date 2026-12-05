/* Định luật II Newton: xe trên mặt ngang, lực đẩy F, ma sát μmg, a = F_hl / m. Có đồ thị v(t). */
import {draw as D, num, pick, lang, clamp} from '../engine/core';
  const G = 9.8;

  function forces(s, p) {
    const fmax = p.mu * p.m * G;
    let fr, a;
    if (s.v > 1e-6) {
      fr = fmax;
      a = (p.F - fr) / p.m;
    } else if (p.F > fmax) {
      fr = fmax;
      a = (p.F - fr) / p.m;
    } else {
      fr = p.F; // ma sát nghỉ cân bằng lực đẩy
      a = 0;
    }
    return { fr, a, net: p.F - fr, fmax };
  }

  const sim = {
    id: 'newton2',
    grade: 10,
    topic: 'mech',
    title: { en: "Newton's second law", vi: 'Định luật II Newton' },
    summary: {
      en: 'Push a cart with different forces and masses. Watch how the net force decides the acceleration.',
      vi: 'Đẩy xe với lực và khối lượng khác nhau. Quan sát hợp lực quyết định gia tốc như thế nào.',
    },
    autoplay: false,
    runLabel: { en: 'Push', vi: 'Đẩy' },
    controls: [
      { type: 'slider', key: 'F', label: { en: 'Applied force F', vi: 'Lực đẩy F' }, min: 0, max: 60, step: 1, value: 20, unit: 'N' },
      { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 1, max: 20, step: 1, value: 5, unit: 'kg' },
      { type: 'slider', key: 'mu', label: { en: 'Friction coefficient μ', vi: 'Hệ số ma sát μ' }, min: 0, max: 0.6, step: 0.05, value: 0.1, unit: '' },
    ],

    init: () => ({ t: 0, x: 0, v: 0, a: 0, hist: [[0, 0]], started: false }),

    step(s, dt, p) {
      s.started = true;
      const f = forces(s, p);
      s.a = f.a;
      s.v += f.a * dt;
      if (s.v < 0) { s.v = 0; s.a = 0; }
      s.x += s.v * dt;
      s.t += dt;
      const last = s.hist[s.hist.length - 1];
      if (s.t - last[0] > 0.05) s.hist.push([s.t, s.v]);
      if (s.hist.length > 400) s.hist.shift();
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#f6f8fc');
      const f = forces(s, p);
      const ground = Math.round(H * 0.52), ppm = 46;
      const camX = s.x;
      const SX = (x) => W * 0.38 + (x - camX) * ppm;

      // mặt đường chuyển động theo camera
      ctx.fillStyle = '#dfe4ee';
      ctx.fillRect(0, ground, W, 14);
      for (let m = Math.floor(camX - W / ppm); m < camX + W / ppm; m++) {
        const xs = SX(m);
        ctx.fillStyle = m % 5 === 0 ? '#5d6680' : '#aab2c5';
        ctx.fillRect(xs, ground, m % 5 === 0 ? 2 : 1, m % 5 === 0 ? 12 : 7);
        if (m % 5 === 0 && m >= 0) D.text(ctx, m + ' m', xs, ground + 24, { align: 'center', size: 11, color: '#5d6680' });
      }

      // xe
      const cw = 120, ch = 54, cx = W * 0.38 - cw / 2, cy = ground - ch - 14;
      ctx.fillStyle = '#ffb23f';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cx, cy, cw, ch, 8) : ctx.rect(cx, cy, cw, ch);
      ctx.fill();
      ctx.strokeStyle = '#c98410'; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, `${num(p.m, 0)} kg`, cx + cw / 2, cy + ch / 2, { align: 'center', size: 16, weight: 700, color: '#5b3a00' });
      const rot = (s.x / 0.14) % (Math.PI * 2);
      [cx + 24, cx + cw - 24].forEach((wx) => {
        ctx.fillStyle = '#2d3245';
        ctx.beginPath(); ctx.arc(wx, ground - 7, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#cfd5e3'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(wx, ground - 7); ctx.lineTo(wx + 9 * Math.cos(rot), ground - 7 + 9 * Math.sin(rot)); ctx.stroke();
      });

      // các lực (1 N = 2,6 px)
      const fk = 2.6, my = cy + ch / 2;
      if (p.F > 0) {
        D.arrow(ctx, cx - p.F * fk - 4, my, cx - 4, my, '#2f5bea', 5);
        D.text(ctx, `F = ${num(p.F, 0)} N`, cx - p.F * fk / 2 - 4, my - 18, { align: 'center', color: '#2f5bea', weight: 700 });
      }
      if (f.fr > 0.01) {
        D.arrow(ctx, cx + cw / 2, ground + 4, cx + cw / 2 - f.fr * fk, ground + 4, '#e0453a', 4);
        D.text(ctx, `${pick({ en: 'Friction', vi: 'Ma sát' })} = ${num(f.fr, 1, lang())} N`, cx + cw / 2 - f.fr * fk / 2, ground + 40, { align: 'center', color: '#c0302a', weight: 600, size: 12 });
      }
      const net = s.v > 1e-6 || p.F > f.fmax ? f.net : 0;
      if (Math.abs(net) > 0.05) {
        D.arrow(ctx, cx + cw / 2, cy - 18, cx + cw / 2 + net * fk, cy - 18, '#1f8a4c', 5);
      }
      D.text(ctx, `${pick({ en: 'Net force', vi: 'Hợp lực' })} = ${num(net, 1, lang())} N`, cx + cw / 2, cy - 38, { align: 'center', color: '#1f8a4c', weight: 700 });

      // đồ thị v(t)
      const gx = 56, gy = H * 0.72, gw = W - 80, gh = H - gy - 26;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx, gy - 6, gw, gh + 6);
      ctx.strokeStyle = '#c4cad8'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx, gy - 6); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      D.text(ctx, 'v (m/s)', gx + 6, gy + 4, { size: 11, color: '#5d6680' });
      D.text(ctx, 't (s)', gx + gw, gy + gh + 14, { size: 11, color: '#5d6680', align: 'right' });
      const tSpan = Math.max(10, s.t), vMax = Math.max(4, ...s.hist.map((h) => h[1])) * 1.15;
      D.text(ctx, num(vMax, 1, lang()), gx - 6, gy + 2, { size: 10, color: '#8a91a6', align: 'right' });
      D.text(ctx, num(tSpan, 0), gx + gw - 30, gy + gh + 14, { size: 10, color: '#8a91a6', align: 'right' });
      ctx.strokeStyle = '#1f8a4c'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      s.hist.forEach(([t, v], i) => {
        const px = gx + (t / tSpan) * gw, py = gy + gh - (v / vMax) * gh;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.stroke();
    },

    readouts(s, p) {
      const f = forces(s, p);
      const moving = s.v > 1e-6 || p.F > f.fmax;
      return [
        { label: { en: 'Friction force', vi: 'Lực ma sát' }, value: f.fr, unit: 'N' },
        { label: { en: 'Net force', vi: 'Hợp lực' }, value: moving ? f.net : 0, unit: 'N' },
        { label: { en: 'Acceleration a', vi: 'Gia tốc a' }, value: s.started ? s.a : f.a, unit: 'm/s²' },
        { label: { en: 'Velocity v', vi: 'Vận tốc v' }, value: s.v, unit: 'm/s' },
        { label: { en: 'Distance x', vi: 'Quãng đường x' }, value: s.x, unit: 'm' },
        { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
      ];
    },

    describe(s, p) {
      const f = forces(s, p);
      const n = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
      if (!s.started)
        return {
          en: `Press Push to apply a force of ${p.F} N to the ${p.m} kg cart. Maximum friction is μ·m·g = ${n(f.fmax)} N.`,
          vi: `Bấm Đẩy để tác dụng lực ${p.F} N lên xe ${p.m} kg. Lực ma sát cực đại là μ·m·g = ${v(f.fmax)} N.`,
        };
      if (s.v <= 1e-6 && p.F <= f.fmax)
        return {
          en: `The push (${p.F} N) is not greater than the maximum friction (${n(f.fmax)} N), so the cart stays at rest.`,
          vi: `Lực đẩy (${p.F} N) không lớn hơn lực ma sát cực đại (${v(f.fmax)} N) nên xe vẫn đứng yên.`,
        };
      if (Math.abs(f.net) < 0.05)
        return {
          en: `The forces are balanced (net force = 0), so the cart keeps moving at a constant velocity of ${n(s.v)} m/s. This is Newton's first law.`,
          vi: `Các lực cân bằng (hợp lực = 0) nên xe tiếp tục chuyển động thẳng đều với vận tốc ${v(s.v)} m/s. Đây là định luật I Newton.`,
        };
      if (f.net > 0)
        return {
          en: `A net force of ${n(f.net)} N acts on the cart, so it accelerates at a = F/m = ${n(f.net)} / ${p.m} = ${n(f.a, 2)} m/s². Its velocity increases steadily.`,
          vi: `Hợp lực ${v(f.net)} N tác dụng lên xe nên xe có gia tốc a = F/m = ${v(f.net)} / ${p.m} = ${v(f.a, 2)} m/s². Vận tốc của xe tăng đều.`,
        };
      return {
        en: `Friction is larger than the push, so the net force points backwards and the cart slows down (a = ${n(f.a, 2)} m/s²).`,
        vi: `Ma sát lớn hơn lực đẩy nên hợp lực hướng ngược chiều chuyển động và xe chậm dần (a = ${v(f.a, 2)} m/s²).`,
      };
    },

    ideas: [
      { en: "Newton's second law: a = F<sub>net</sub> / m. The acceleration has the same direction as the net force.", vi: 'Định luật II Newton: a = F<sub>hl</sub> / m. Gia tốc cùng hướng với hợp lực.' },
      { en: 'Double the net force → double the acceleration. Double the mass → half the acceleration.', vi: 'Hợp lực tăng gấp đôi → gia tốc tăng gấp đôi. Khối lượng tăng gấp đôi → gia tốc giảm một nửa.' },
      { en: 'Sliding friction: F<sub>fr</sub> = μ·m·g (on a horizontal surface).', vi: 'Lực ma sát trượt: F<sub>ms</sub> = μ·m·g (trên mặt phẳng ngang).' },
      { en: 'If the net force is zero, a moving object keeps a constant velocity (first law).', vi: 'Nếu hợp lực bằng 0, vật đang chuyển động sẽ chuyển động thẳng đều (định luật I).' },
    ],

    vocab: [
      { en: 'force', ipa: '/fɔːs/', vi: 'lực', ex: { en: 'A force can change the velocity of an object.', vi: 'Lực có thể làm thay đổi vận tốc của vật.' } },
      { en: 'mass', ipa: '/mæs/', vi: 'khối lượng', ex: { en: 'The mass of the cart is 5 kilograms.', vi: 'Khối lượng của xe là 5 ki-lô-gam.' } },
      { en: 'acceleration', ipa: '/əkˌsel.əˈreɪ.ʃən/', vi: 'gia tốc', ex: { en: 'Acceleration is the rate of change of velocity.', vi: 'Gia tốc là tốc độ thay đổi của vận tốc.' } },
      { en: 'net force', ipa: '/net fɔːs/', vi: 'hợp lực', ex: { en: 'The net force is the sum of all forces on the cart.', vi: 'Hợp lực là tổng của tất cả các lực tác dụng lên xe.' } },
      { en: 'friction', ipa: '/ˈfrɪk.ʃən/', vi: 'ma sát', ex: { en: 'Friction acts in the opposite direction to the motion.', vi: 'Lực ma sát ngược chiều với chuyển động.' } },
      { en: 'newton', ipa: '/ˈnjuː.tən/', vi: 'niutơn (đơn vị lực)', ex: { en: 'Force is measured in newtons (N).', vi: 'Lực được đo bằng đơn vị niutơn (N).' } },
      { en: 'at rest', ipa: '/æt rest/', vi: 'đứng yên', ex: { en: 'The cart is at rest because the push is too small.', vi: 'Xe đứng yên vì lực đẩy quá nhỏ.' } },
      { en: 'balanced forces', ipa: '/ˈbæl.ənst ˈfɔː.sɪz/', vi: 'các lực cân bằng', ex: { en: 'When the forces are balanced, the velocity does not change.', vi: 'Khi các lực cân bằng, vận tốc không thay đổi.' } },
      { en: 'directly proportional', ipa: '/daɪˈrekt.li prəˈpɔː.ʃən.əl/', vi: 'tỉ lệ thuận', ex: { en: 'Acceleration is directly proportional to the net force.', vi: 'Gia tốc tỉ lệ thuận với hợp lực.' } },
      { en: 'inversely proportional', ipa: '/ɪnˈvɜːs.li prəˈpɔː.ʃən.əl/', vi: 'tỉ lệ nghịch', ex: { en: 'Acceleration is inversely proportional to mass.', vi: 'Gia tốc tỉ lệ nghịch với khối lượng.' } },
    ],

    quiz: [
      {
        q: { en: 'A net force of 20 N acts on a 4 kg cart. What is its acceleration?', vi: 'Hợp lực 20 N tác dụng lên xe 4 kg. Gia tốc của xe là bao nhiêu?' },
        options: [{ en: '80 m/s²', vi: '80 m/s²' }, { en: '5 m/s²', vi: '5 m/s²' }, { en: '0.2 m/s²', vi: '0,2 m/s²' }, { en: '16 m/s²', vi: '16 m/s²' }],
        answer: 1,
        explain: { en: 'a = F / m = 20 / 4 = 5 m/s².', vi: 'a = F / m = 20 / 4 = 5 m/s².' },
      },
      {
        q: { en: 'The mass doubles but the net force stays the same. The acceleration…', vi: 'Khối lượng tăng gấp đôi, hợp lực giữ nguyên. Gia tốc sẽ…' },
        options: [{ en: 'doubles', vi: 'tăng gấp đôi' }, { en: 'halves', vi: 'giảm một nửa' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'becomes zero', vi: 'bằng 0' }],
        answer: 1,
        explain: { en: 'a is inversely proportional to m, so twice the mass gives half the acceleration.', vi: 'a tỉ lệ nghịch với m nên khối lượng gấp đôi thì gia tốc giảm một nửa.' },
      },
      {
        q: { en: 'The forces on a moving cart are balanced. The cart…', vi: 'Các lực tác dụng lên một xe đang chuyển động cân bằng nhau. Xe sẽ…' },
        options: [
          { en: 'stops immediately', vi: 'dừng lại ngay' },
          { en: 'keeps moving at a constant velocity', vi: 'tiếp tục chuyển động thẳng đều' },
          { en: 'speeds up', vi: 'chuyển động nhanh dần' },
          { en: 'moves backwards', vi: 'chuyển động lùi' },
        ],
        answer: 1,
        explain: { en: 'Net force = 0 means a = 0, so the velocity does not change.', vi: 'Hợp lực bằng 0 nên a = 0, vận tốc không thay đổi.' },
      },
      {
        q: { en: 'Which unit is the same as 1 newton?', vi: 'Đơn vị nào bằng 1 niutơn?' },
        options: [{ en: 'kg·m/s²', vi: 'kg·m/s²' }, { en: 'kg·m/s', vi: 'kg·m/s' }, { en: 'kg/m²', vi: 'kg/m²' }, { en: 'J/s', vi: 'J/s' }],
        answer: 0,
        explain: { en: 'F = m·a, so 1 N = 1 kg × 1 m/s² = 1 kg·m/s².', vi: 'F = m·a nên 1 N = 1 kg × 1 m/s² = 1 kg·m/s².' },
      },
    ],
    verify: [[20, 5, 0.1], [40, 10, 0.2], [30, 2, 0]].map(([F, m, mu]) => ({
      quantity: { en: `Acceleration: F = ${F} N, m = ${m} kg, μ = ${mu}`, vi: `Gia tốc: F = ${F} N, m = ${m} kg, μ = ${String(mu).replace('.', ',')}` },
      params: { F, m, mu }, until: 2, measure: (s) => s.v / s.t,
      expected: (p) => (p.F - p.mu * p.m * G) / p.m, unit: 'm/s²', formula: 'a = (F − μmg)/m',
    })),
  };
export default sim;
