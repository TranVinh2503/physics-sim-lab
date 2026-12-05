/* Khí lí tưởng: các hạt va chạm đàn hồi với thành bình. Áp suất đo từ xung lượng truyền cho thành,
   quy đổi sang kPa theo pV = nRT (mỗi hạt đại diện 0,001 mol, bình rộng nhất = 10 lít). */
import {draw as D, num, pick, lang, clamp} from '../engine/core';
  const R_GAS = 8.314, MOL_PER = 0.001, SIGMA300 = 70; // px/s ở 300 K

  const randn = () => {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const theoryKPa = (p) => (p.N * MOL_PER * R_GAS * p.T) / (p.V * 1e-3) / 1000;

  function box(W, H, V) {
    const side = W < 600 ? 120 : 240;
    const x0 = 24, y0 = 24, h = H - 48, wMax = W - side;
    return { x0, y0, h, wMax, w: (wMax * V) / 10 };
  }

  const sim = {
    id: 'gas',
    grade: 12,
    topic: 'thermal',
    title: { en: 'Ideal gas: pressure, volume, temperature', vi: 'Khí lí tưởng: áp suất, thể tích, nhiệt độ' },
    summary: {
      en: 'Heat the gas or push the piston. See how molecules hitting the walls create pressure.',
      vi: 'Đun nóng khí hoặc đẩy pít-tông. Quan sát các phân tử va vào thành bình tạo ra áp suất như thế nào.',
    },
    autoplay: true,
    hint: { en: 'Tip: drag the piston (grey bar) to change the volume.', vi: 'Mẹo: kéo pít-tông (thanh màu xám) để đổi thể tích.' },
    controls: [
      { type: 'slider', key: 'T', label: { en: 'Temperature T', vi: 'Nhiệt độ T' }, min: 100, max: 600, step: 10, value: 300, unit: 'K' },
      { type: 'slider', key: 'V', label: { en: 'Volume V', vi: 'Thể tích V' }, min: 3, max: 10, step: 0.5, value: 10, unit: 'L' },
      { type: 'slider', key: 'N', label: { en: 'Number of particles', vi: 'Số hạt' }, min: 20, max: 200, step: 10, value: 100, unit: '', reset: true },
    ],

    init(p) {
      const sig = SIGMA300 * Math.sqrt(p.T / 300);
      const parts = [];
      for (let k = 0; k < p.N; k++) parts.push({ u: Math.random(), w: Math.random(), vx: randn() * sig, vy: randn() * sig });
      // chuẩn hoá để động năng trung bình đúng bằng giá trị ứng với nhiệt độ T (mẫu ngẫu nhiên nhỏ thường lệch vài %)
      const ms = parts.reduce((a, q) => a + q.vx * q.vx + q.vy * q.vy, 0) / p.N;
      const k = Math.sqrt((2 * sig * sig) / ms);
      parts.forEach((q) => { q.vx *= k; q.vy *= k; });
      return { t: 0, parts, T: p.T, V: p.V, Vshow: p.V, imp: 0, pMeas: null, change: null, dims: null };
    },

    step(s, dt, p) {
      s.t += dt;
      if (p.T !== s.T) {
        const f = Math.sqrt(p.T / s.T);
        s.parts.forEach((q) => { q.vx *= f; q.vy *= f; });
        s.change = { k: 'T', dir: Math.sign(p.T - s.T), at: s.t };
        s.T = p.T;
      }
      if (p.V !== s.V) {
        s.change = { k: 'V', dir: Math.sign(p.V - s.V), at: s.t };
        s.V = p.V;
      }
      s.Vshow += (s.V - s.Vshow) * Math.min(1, dt * 6);
      const d = s.dims;
      if (!d) return;
      const w = (d.wMax * s.Vshow) / 10, h = d.h, r = 3;
      let imp = 0;
      s.parts.forEach((q) => {
        // toạ độ lưu theo px trong bình
        if (q.x === undefined) { q.x = r + q.u * (w - 2 * r); q.y = r + q.w * (h - 2 * r); }
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.x < r) { q.x = r; if (q.vx < 0) { imp += -2 * q.vx; q.vx = -q.vx; } }
        if (q.x > w - r) { q.x = w - r; if (q.vx > 0) { imp += 2 * q.vx; q.vx = -q.vx; } }
        if (q.y < r) { q.y = r; if (q.vy < 0) { imp += -2 * q.vy; q.vy = -q.vy; } }
        if (q.y > h - r) { q.y = h - r; if (q.vy > 0) { imp += 2 * q.vy; q.vy = -q.vy; } }
      });
      // áp suất 2D trong mô phỏng = xung lượng / (chu vi · thời gian); quy đổi bằng hệ số K để ra kPa
      // tâm hạt chỉ chạy trong vùng (w − 2r) × (h − 2r), nên dùng kích thước hiệu dụng này cho cả đo và quy đổi
      const we = w - 2 * r, he = h - 2 * r;
      const P2d = imp / (2 * (we + he) * dt);
      const sig2 = (SIGMA300 * SIGMA300 * p.T) / 300;
      const expected2d = (p.N * sig2) / (we * he);
      const K = theoryKPa({ N: p.N, T: p.T, V: (10 * w) / d.wMax }) / expected2d;
      const inst = P2d * K;
      s.pMeas = s.pMeas === null ? inst : s.pMeas + (inst - s.pMeas) * Math.min(1, dt * 1.2);
    },

    drag(x, y, W, H, p, start) {
      const b = box(W, H, p.V);
      if (start && (x < b.x0 + b.w - 20 || x > b.x0 + b.w + 60)) return null;
      const V = clamp(Math.round((((x - 20 - b.x0) / b.wMax) * 10) * 2) / 2, 3, 10);
      return { V };
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#fbf8f6');
      const b = box(W, H, s.Vshow);
      s.dims = { wMax: b.wMax, h: b.h };
      const w = (b.wMax * s.Vshow) / 10;

      // bình
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x0, b.y0, w, b.h);
      ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.x0 + b.wMax + 16, b.y0 - 2); ctx.lineTo(b.x0 - 2, b.y0 - 2); ctx.lineTo(b.x0 - 2, b.y0 + b.h + 2); ctx.lineTo(b.x0 + b.wMax + 16, b.y0 + b.h + 2);
      ctx.stroke();

      // hạt: màu theo tốc độ
      const sig = SIGMA300 * Math.sqrt(s.T / 300);
      s.parts.forEach((q) => {
        if (q.x === undefined) return;
        const sp = Math.hypot(q.vx, q.vy) / (sig * 2.2);
        const hue = 220 - clamp(sp, 0, 1) * 220;
        ctx.fillStyle = `hsl(${hue},80%,50%)`;
        ctx.beginPath(); ctx.arc(b.x0 + q.x, b.y0 + q.y, 3.2, 0, Math.PI * 2); ctx.fill();
      });

      // pít-tông
      ctx.fillStyle = '#8c93a8';
      ctx.fillRect(b.x0 + w, b.y0, 12, b.h);
      ctx.fillStyle = '#6b7186';
      const rod = W < 600 ? 14 : 30;
      ctx.fillRect(b.x0 + w + 12, b.y0 + b.h / 2 - 5, rod, 10);
      ctx.fillStyle = '#4c5166';
      ctx.fillRect(b.x0 + w + 10 + rod, b.y0 + b.h / 2 - 22, 12, 44);
      D.text(ctx, `V = ${num(s.Vshow, 1, lang())} L`, b.x0 + w / 2, b.y0 + 14, { align: 'center', weight: 700, color: '#3c4257', bg: 'rgba(255,255,255,.85)' });

      // nhiệt kế
      const narrow = W < 600;
      const tx = narrow ? W - 44 : W - 150, ty = narrow ? 150 : 40, th = narrow ? H - 210 : H - 110;
      ctx.fillStyle = '#eceef4'; ctx.fillRect(tx, ty, 16, th);
      const fill = ((s.T - 50) / 600) * th;
      ctx.fillStyle = '#e0453a'; ctx.fillRect(tx, ty + th - fill, 16, fill);
      ctx.beginPath(); ctx.arc(tx + 8, ty + th + 10, 14, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, `${num(s.T, 0)} K`, tx + 8, ty - 14, { align: 'center', weight: 700, color: '#c0302a' });
      D.text(ctx, `${num(s.T - 273, 0)} °C`, tx + 8, ty + th + 36, { align: 'center', size: 11, color: '#7a8299' });

      // áp kế
      const gx = narrow ? W - 36 : W - 60, gy = narrow ? 62 : H * 0.42, gr = narrow ? 22 : 40, pMax = 250;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let k = 0; k <= 5; k++) {
        const a = Math.PI * 0.75 + (k / 5) * Math.PI * 1.5;
        ctx.strokeStyle = '#9aa1b5'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * (gr - 4), gy + Math.sin(a) * (gr - 4)); ctx.lineTo(gx + Math.cos(a) * (gr - 11), gy + Math.sin(a) * (gr - 11)); ctx.stroke();
      }
      const pm = s.pMeas === null ? 0 : s.pMeas;
      const a = Math.PI * 0.75 + clamp(pm / pMax, 0, 1.05) * Math.PI * 1.5;
      D.arrow(ctx, gx, gy, gx + Math.cos(a) * (gr - 8), gy + Math.sin(a) * (gr - 8), '#2f5bea', 3);
      D.text(ctx, pick({ en: 'Pressure', vi: 'Áp suất' }), gx, gy - gr - 14, { align: 'center', weight: 700, size: 12 });
      D.text(ctx, `${num(pm, 0)} kPa`, gx, gy + gr + 16, { align: 'center', weight: 700, color: '#2f5bea' });

      D.text(ctx, pick({ en: 'slow', vi: 'chậm' }), b.x0 + 4, H - 10, { size: 11, color: 'hsl(220,80%,45%)', weight: 700 });
      D.text(ctx, pick({ en: 'fast', vi: 'nhanh' }), b.x0 + 60, H - 10, { size: 11, color: 'hsl(0,80%,50%)', weight: 700 });
    },

    readouts(s, p) {
      return [
        { label: { en: 'Pressure (from collisions)', vi: 'Áp suất (đo từ va chạm)' }, value: s.pMeas === null ? NaN : s.pMeas, unit: 'kPa', d: 1 },
        { label: { en: 'Pressure (pV = nRT)', vi: 'Áp suất (pV = nRT)' }, value: theoryKPa(p), unit: 'kPa', d: 1 },
        { label: { en: 'Amount of gas n', vi: 'Lượng khí n' }, value: p.N * MOL_PER, unit: 'mol', d: 3 },
        { label: { en: 'Temperature T', vi: 'Nhiệt độ T' }, value: p.T, unit: 'K', d: 0 },
        { label: { en: 'Volume V', vi: 'Thể tích V' }, value: p.V, unit: 'L', d: 1 },
        { label: { en: 'p·V / T', vi: 'p·V / T' }, value: (theoryKPa(p) * p.V) / p.T, unit: 'kPa·L/K', d: 3 },
      ];
    },

    describe(s, p) {
      const n = (x, d = 0) => num(x, d, 'en'), v = (x, d = 0) => num(x, d, 'vi');
      const c = s.change && s.t - s.change.at < 5 ? s.change : null;
      if (c && c.k === 'T' && c.dir > 0)
        return { en: 'The temperature went up, so the molecules move faster. They hit the walls harder and more often, so the pressure increases.', vi: 'Nhiệt độ tăng nên các phân tử chuyển động nhanh hơn. Chúng va vào thành bình mạnh hơn và thường xuyên hơn nên áp suất tăng.' };
      if (c && c.k === 'T' && c.dir < 0)
        return { en: 'The temperature went down, so the molecules slow down and the pressure decreases.', vi: 'Nhiệt độ giảm nên các phân tử chuyển động chậm lại và áp suất giảm.' };
      if (c && c.k === 'V' && c.dir < 0)
        return { en: "The volume decreased, so the molecules hit the walls more often and the pressure increases. At constant temperature, p·V stays constant (Boyle's law).", vi: 'Thể tích giảm nên các phân tử va vào thành bình thường xuyên hơn và áp suất tăng. Ở nhiệt độ không đổi, p·V không đổi (định luật Boyle).' };
      if (c && c.k === 'V' && c.dir > 0)
        return { en: 'The volume increased, so the molecules hit the walls less often and the pressure decreases.', vi: 'Thể tích tăng nên các phân tử va vào thành bình ít hơn và áp suất giảm.' };
      return {
        en: `${p.N} molecules move randomly and bounce off the walls. Their collisions create a pressure of about ${n(theoryKPa(p))} kPa. Try heating the gas or pushing the piston.`,
        vi: `${p.N} phân tử chuyển động hỗn loạn và va vào thành bình. Các va chạm đó tạo ra áp suất khoảng ${v(theoryKPa(p))} kPa. Hãy thử đun nóng khí hoặc đẩy pít-tông.`,
      };
    },

    ideas: [
      { en: 'Ideal gas equation: p·V = n·R·T, with R = 8.31 J/(mol·K) and T in kelvin.', vi: 'Phương trình trạng thái khí lí tưởng: p·V = n·R·T, với R = 8,31 J/(mol·K), T tính bằng kenvin.' },
      { en: "Boyle's law (constant T): p·V = constant.", vi: 'Định luật Boyle (T không đổi): p·V = hằng số.' },
      { en: "Charles's law (constant V): p / T = constant.", vi: 'Định luật Charles (V không đổi): p / T = hằng số.' },
      { en: 'Gas pressure is caused by molecules colliding with the walls. T (K) = t (°C) + 273.', vi: 'Áp suất chất khí do các phân tử va chạm vào thành bình. T (K) = t (°C) + 273.' },
    ],

    vocab: [
      { en: 'ideal gas', ipa: '/aɪˈdɪəl ɡæs/', vi: 'khí lí tưởng', ex: { en: 'In an ideal gas, molecules only interact when they collide.', vi: 'Trong khí lí tưởng, các phân tử chỉ tương tác khi va chạm.' } },
      { en: 'molecule', ipa: '/ˈmɒl.ɪ.kjuːl/', vi: 'phân tử', ex: { en: 'Gas molecules move in all directions.', vi: 'Các phân tử khí chuyển động theo mọi hướng.' } },
      { en: 'pressure', ipa: '/ˈpreʃ.ər/', vi: 'áp suất', ex: { en: 'Pressure is measured in pascals.', vi: 'Áp suất được đo bằng pascal.' } },
      { en: 'volume', ipa: '/ˈvɒl.juːm/', vi: 'thể tích', ex: { en: 'The volume of the container is ten litres.', vi: 'Thể tích của bình là mười lít.' } },
      { en: 'temperature', ipa: '/ˈtem.prə.tʃər/', vi: 'nhiệt độ', ex: { en: 'Temperature tells us how fast the molecules move.', vi: 'Nhiệt độ cho biết các phân tử chuyển động nhanh đến mức nào.' } },
      { en: 'kelvin', ipa: '/ˈkel.vɪn/', vi: 'kenvin (đơn vị nhiệt độ tuyệt đối)', ex: { en: 'Room temperature is about 300 kelvin.', vi: 'Nhiệt độ phòng khoảng 300 kenvin.' } },
      { en: 'collision', ipa: '/kəˈlɪʒ.ən/', vi: 'va chạm', ex: { en: 'Each collision with the wall pushes on it a little.', vi: 'Mỗi lần va chạm với thành bình đẩy nó một chút.' } },
      { en: 'random motion', ipa: '/ˈræn.dəm ˈməʊ.ʃən/', vi: 'chuyển động hỗn loạn', ex: { en: 'Gas molecules are in constant random motion.', vi: 'Các phân tử khí chuyển động hỗn loạn không ngừng.' } },
      { en: 'piston', ipa: '/ˈpɪs.tən/', vi: 'pít-tông', ex: { en: 'Push the piston to compress the gas.', vi: 'Đẩy pít-tông để nén khí.' } },
      { en: 'compress', ipa: '/kəmˈpres/', vi: 'nén', ex: { en: 'When you compress a gas, its pressure rises.', vi: 'Khi nén khí, áp suất của nó tăng lên.' } },
    ],

    quiz: [
      {
        q: { en: 'The volume is kept constant and the gas is heated. The pressure…', vi: 'Giữ thể tích không đổi và đun nóng khí. Áp suất sẽ…' },
        options: [{ en: 'increases', vi: 'tăng' }, { en: 'decreases', vi: 'giảm' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'becomes zero', vi: 'bằng 0' }],
        answer: 0,
        explain: { en: 'At constant V, p / T is constant, so a higher T gives a higher p.', vi: 'Khi V không đổi, p / T không đổi nên T tăng thì p tăng.' },
      },
      {
        q: { en: 'At constant temperature, the volume is halved. The pressure…', vi: 'Ở nhiệt độ không đổi, thể tích giảm một nửa. Áp suất sẽ…' },
        options: [{ en: 'halves', vi: 'giảm một nửa' }, { en: 'doubles', vi: 'tăng gấp đôi' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'increases 4 times', vi: 'tăng 4 lần' }],
        answer: 1,
        explain: { en: "Boyle's law: p·V = constant, so half the volume gives twice the pressure.", vi: 'Định luật Boyle: p·V = hằng số nên thể tích giảm một nửa thì áp suất tăng gấp đôi.' },
      },
      {
        q: { en: '27 °C is equal to…', vi: '27 °C bằng…' },
        options: [{ en: '300 K', vi: '300 K' }, { en: '246 K', vi: '246 K' }, { en: '27 K', vi: '27 K' }, { en: '373 K', vi: '373 K' }],
        answer: 0,
        explain: { en: 'T = t + 273 = 27 + 273 = 300 K.', vi: 'T = t + 273 = 27 + 273 = 300 K.' },
      },
      {
        q: { en: 'Why does a gas exert pressure on the walls of its container?', vi: 'Vì sao chất khí gây áp suất lên thành bình?' },
        options: [
          { en: 'The molecules collide with the walls.', vi: 'Các phân tử va chạm vào thành bình.' },
          { en: 'The molecules stick to the walls.', vi: 'Các phân tử dính vào thành bình.' },
          { en: 'Gravity pulls the gas down.', vi: 'Trọng lực kéo khí xuống.' },
          { en: 'The walls attract the molecules.', vi: 'Thành bình hút các phân tử.' },
        ],
        answer: 0,
        explain: { en: 'Billions of collisions every second push on the walls; that push per area is pressure.', vi: 'Hàng tỉ va chạm mỗi giây đẩy lên thành bình; lực đẩy trên một đơn vị diện tích chính là áp suất.' },
      },
    ],
  };
export default sim;
