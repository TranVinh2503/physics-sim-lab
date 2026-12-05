/* Sóng ngang trên dây: u(x,t) = A·sin(φ(t − x/v)), φ là pha của nguồn; u = 0 khi sóng chưa tới (x > v·t). Dây dài 6 m. */
import {draw as D, num, pick, lang, clamp} from '../engine/core';
  const LEN = 6, MARK = 2.5;

  const sim = {
    id: 'waves',
    grade: 11,
    topic: 'wave',
    title: { en: 'Waves on a string', vi: 'Sóng trên sợi dây' },
    summary: {
      en: 'Shake one end of a string. See wavelength, frequency and wave speed, and how particles really move.',
      vi: 'Rung một đầu dây. Quan sát bước sóng, tần số, tốc độ truyền sóng và cách các phần tử dây thực sự chuyển động.',
    },
    autoplay: true,
    controls: [
      { type: 'slider', key: 'f', label: { en: 'Frequency f', vi: 'Tần số f' }, min: 0.25, max: 2, step: 0.05, value: 0.5, unit: 'Hz' },
      { type: 'slider', key: 'v', label: { en: 'Wave speed v', vi: 'Tốc độ truyền sóng v' }, min: 0.5, max: 3, step: 0.1, value: 1.5, unit: 'm/s', reset: true },
      { type: 'slider', key: 'A', label: { en: 'Amplitude A', vi: 'Biên độ A' }, min: 0.5, max: 3, step: 0.1, value: 2, unit: 'cm' },
      { type: 'check', key: 'ruler', label: { en: 'Show wavelength ruler', vi: 'Hiện thước đo bước sóng' }, value: true },
    ],

    // Đổi tần số khi đang chạy sẽ làm pha nhảy; ta tích phân pha nguồn để sóng liền mạch.
    init: () => ({ t: 0, hist: [] }),

    step(s, dt, p) {
      s.t += dt;
      // lưu (thời điểm, pha) của nguồn để mỗi điểm x lấy pha của nguồn tại t − x/v
      const last = s.hist[s.hist.length - 1];
      const ph = last ? last[1] + 2 * Math.PI * p.f * dt : 2 * Math.PI * p.f * s.t;
      s.hist.push([s.t, ph]);
      const keep = LEN / p.v + 1;
      while (s.hist.length > 2 && s.hist[1][0] < s.t - keep) s.hist.shift();
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#f3fbfa');
      const left = 70, right = 30, mid = H * 0.5;
      const ppm = (W - left - right) / LEN, ay = Math.min(26, (H * 0.3) / 3);
      const X = (x) => left + x * ppm;

      // pha của nguồn tại thời điểm τ (nội suy từ lịch sử)
      const phaseAt = (tau) => {
        if (tau < 0) return null;
        const h = s.hist;
        if (!h.length) return null;
        let lo = 0, hi = h.length - 1;
        if (tau <= h[0][0]) return h[0][1] - 2 * Math.PI * p.f * (h[0][0] - tau);
        while (hi - lo > 1) { const m = (lo + hi) >> 1; h[m][0] <= tau ? (lo = m) : (hi = m); }
        const [t0, p0] = h[lo], [t1, p1] = h[hi];
        return t1 === t0 ? p0 : p0 + ((p1 - p0) * (tau - t0)) / (t1 - t0);
      };
      const y = (x) => {
        const ph = phaseAt(s.t - x / p.v);
        return ph === null ? 0 : p.A * Math.sin(ph);
      };

      // trục
      D.dashed(ctx, left, mid, W - right, mid, '#b9c7c5', 1, [3, 5]);
      for (let m = 0; m <= LEN; m++) {
        ctx.fillStyle = '#7d9290';
        ctx.fillRect(X(m) - 0.5, H - 34, 1, 6);
        D.text(ctx, m + ' m', X(m), H - 18, { align: 'center', size: 11, color: '#5d7472' });
      }

      // nguồn dao động
      const sy = mid - y(0) * ay;
      ctx.fillStyle = '#2b3a55';
      ctx.fillRect(left - 46, sy - 10, 40, 20);
      ctx.fillStyle = '#8796b3';
      ctx.fillRect(left - 30, 20, 8, H - 70);
      D.text(ctx, pick({ en: 'source', vi: 'nguồn' }), left - 26, 12, { align: 'center', size: 11, color: '#5d7472' });

      // dây
      ctx.strokeStyle = '#0f8f88'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 300; i++) {
        const x = (LEN * i) / 300;
        const py = mid - y(x) * ay;
        i ? ctx.lineTo(X(x), py) : ctx.moveTo(X(x) - 6, py);
      }
      ctx.stroke();
      // các phần tử dây
      for (let x = 0; x <= LEN + 1e-9; x += 0.2) {
        ctx.fillStyle = '#0b6e69';
        ctx.beginPath(); ctx.arc(X(x), mid - y(x) * ay, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // phần tử được đánh dấu: chỉ dao động lên xuống
      const my = mid - y(MARK) * ay;
      D.dashed(ctx, X(MARK), mid - p.A * ay - 10, X(MARK), mid + p.A * ay + 10, '#e0453a', 1.5, [3, 3]);
      ctx.fillStyle = '#e0453a';
      ctx.beginPath(); ctx.arc(X(MARK), my, 7, 0, Math.PI * 2); ctx.fill();
      const note = pick({ en: 'this particle only moves up and down', vi: 'phần tử này chỉ dao động lên xuống' });
      ctx.font = D.font(11, 600);
      const nx = Math.min(X(MARK) + 12, W - 8 - ctx.measureText(note).width);
      D.text(ctx, note, nx, mid + p.A * ay + 22, { size: 11, color: '#c0302a', weight: 600 });

      // hướng truyền sóng
      const front = Math.min(p.v * s.t, LEN);
      D.arrow(ctx, X(Math.max(front - 1.2, 0)), 34, X(front), 34, '#2f5bea', 3);
      D.text(ctx, pick({ en: 'wave direction', vi: 'chiều truyền sóng' }), X(Math.max(front - 1.2, 0)), 52, { size: 11, color: '#2f5bea', weight: 600 });

      // thước đo bước sóng giữa hai đỉnh liền kề
      const lam = p.v / p.f;
      if (p.ruler && lam < LEN) {
        const crests = [];
        for (let i = 1; i < 600; i++) {
          const x = (LEN * i) / 600;
          if (x > front - 0.05) break;
          const a = y(x - LEN / 600), b = y(x), c = y(x + LEN / 600);
          if (b > a && b >= c && b > p.A * 0.9) crests.push(x);
        }
        if (crests.length >= 2) {
          const x1 = crests[0], x2 = crests[1];
          const ry = mid - p.A * ay - 26;
          ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(X(x1), ry + 8); ctx.lineTo(X(x1), ry); ctx.lineTo(X(x2), ry); ctx.lineTo(X(x2), ry + 8);
          ctx.stroke();
          D.text(ctx, `λ = ${num(lam, 2, lang())} m`, (X(x1) + X(x2)) / 2, ry - 12, { align: 'center', color: '#b5650d', weight: 700, bg: 'rgba(255,255,255,.85)' });
          // biên độ
          D.arrow(ctx, X(x1), mid, X(x1), mid - p.A * ay, '#7c5cff', 2);
          D.text(ctx, 'A', X(x1) + 8, mid - (p.A * ay) / 2, { color: '#7c5cff', weight: 700 });
        }
      }
    },

    readouts: (s, p) => [
      { label: { en: 'Wavelength λ = v/f', vi: 'Bước sóng λ = v/f' }, value: p.v / p.f, unit: 'm' },
      { label: { en: 'Period T = 1/f', vi: 'Chu kì T = 1/f' }, value: 1 / p.f, unit: 's' },
      { label: { en: 'Frequency f', vi: 'Tần số f' }, value: p.f, unit: 'Hz' },
      { label: { en: 'Wave speed v', vi: 'Tốc độ truyền sóng v' }, value: p.v, unit: 'm/s' },
      { label: { en: 'Amplitude A', vi: 'Biên độ A' }, value: p.A, unit: 'cm' },
      { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
    ],

    describe(s, p) {
      const lam = p.v / p.f;
      const n = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
      if (p.v * s.t < LEN)
        return {
          en: `The wave travels to the right at ${n(p.v, 1)} m/s. Each particle of the string only moves up and down: the wave carries energy, not matter.`,
          vi: `Sóng truyền sang phải với tốc độ ${v(p.v, 1)} m/s. Mỗi phần tử dây chỉ dao động lên xuống: sóng truyền năng lượng chứ không truyền vật chất.`,
        };
      return {
        en: `Wavelength λ = v / f = ${n(p.v, 1)} / ${n(p.f)} = ${n(lam)} m. Increase the frequency and the wavelength gets shorter.`,
        vi: `Bước sóng λ = v / f = ${v(p.v, 1)} / ${v(p.f)} = ${v(lam)} m. Tăng tần số thì bước sóng ngắn lại.`,
      };
    },

    ideas: [
      { en: 'Wave speed: v = λ·f = λ / T.', vi: 'Tốc độ truyền sóng: v = λ·f = λ / T.' },
      { en: 'Wavelength λ: distance between two neighbouring crests (or troughs).', vi: 'Bước sóng λ: khoảng cách giữa hai đỉnh sóng (hoặc hai hõm sóng) liền kề.' },
      { en: 'In a transverse wave, particles oscillate perpendicular to the direction the wave travels.', vi: 'Trong sóng ngang, các phần tử dao động vuông góc với phương truyền sóng.' },
      { en: 'The speed depends on the medium; the frequency is set by the source.', vi: 'Tốc độ truyền sóng phụ thuộc môi trường; tần số do nguồn quyết định.' },
    ],

    vocab: [
      { en: 'wave', ipa: '/weɪv/', vi: 'sóng', ex: { en: 'A wave transfers energy from one place to another.', vi: 'Sóng truyền năng lượng từ nơi này đến nơi khác.' } },
      { en: 'transverse wave', ipa: '/ˈtrænz.vɜːs weɪv/', vi: 'sóng ngang', ex: { en: 'A wave on a string is a transverse wave.', vi: 'Sóng trên sợi dây là sóng ngang.' } },
      { en: 'longitudinal wave', ipa: '/ˌlɒŋ.ɡɪˈtʃuː.dɪ.nəl weɪv/', vi: 'sóng dọc', ex: { en: 'Sound in air is a longitudinal wave.', vi: 'Âm thanh trong không khí là sóng dọc.' } },
      { en: 'wavelength', ipa: '/ˈweɪv.leŋθ/', vi: 'bước sóng', ex: { en: 'The wavelength is three metres.', vi: 'Bước sóng là ba mét.' } },
      { en: 'crest', ipa: '/krest/', vi: 'đỉnh sóng', ex: { en: 'The crest is the highest point of the wave.', vi: 'Đỉnh sóng là điểm cao nhất của sóng.' } },
      { en: 'trough', ipa: '/trɒf/', vi: 'hõm sóng (đáy sóng)', ex: { en: 'The trough is the lowest point of the wave.', vi: 'Hõm sóng là điểm thấp nhất của sóng.' } },
      { en: 'wave speed', ipa: '/weɪv spiːd/', vi: 'tốc độ truyền sóng', ex: { en: 'The wave speed equals wavelength times frequency.', vi: 'Tốc độ truyền sóng bằng bước sóng nhân tần số.' } },
      { en: 'medium', ipa: '/ˈmiː.di.əm/', vi: 'môi trường (truyền sóng)', ex: { en: 'Sound needs a medium to travel through.', vi: 'Âm thanh cần môi trường để truyền đi.' } },
      { en: 'propagate', ipa: '/ˈprɒp.ə.ɡeɪt/', vi: 'lan truyền', ex: { en: 'The wave propagates to the right.', vi: 'Sóng lan truyền sang phải.' } },
      { en: 'perpendicular', ipa: '/ˌpɜː.pənˈdɪk.jə.lər/', vi: 'vuông góc', ex: { en: 'The particles move perpendicular to the wave direction.', vi: 'Các phần tử chuyển động vuông góc với phương truyền sóng.' } },
    ],

    quiz: [
      {
        q: { en: 'A wave has a speed of 2 m/s and a frequency of 4 Hz. Its wavelength is…', vi: 'Một sóng có tốc độ 2 m/s và tần số 4 Hz. Bước sóng của nó là…' },
        options: [{ en: '8 m', vi: '8 m' }, { en: '0.5 m', vi: '0,5 m' }, { en: '2 m', vi: '2 m' }, { en: '6 m', vi: '6 m' }],
        answer: 1,
        explain: { en: 'λ = v / f = 2 / 4 = 0.5 m.', vi: 'λ = v / f = 2 / 4 = 0,5 m.' },
      },
      {
        q: { en: 'In a transverse wave on a string, the particles of the string…', vi: 'Trong sóng ngang trên dây, các phần tử dây…' },
        options: [
          { en: 'travel along with the wave', vi: 'chạy theo sóng' },
          { en: 'move perpendicular to the wave direction', vi: 'dao động vuông góc với phương truyền sóng' },
          { en: 'move parallel to the wave direction', vi: 'dao động dọc theo phương truyền sóng' },
          { en: 'do not move at all', vi: 'hoàn toàn đứng yên' },
        ],
        answer: 1,
        explain: { en: 'Watch the red particle: it only goes up and down while the wave moves to the right.', vi: 'Quan sát phần tử màu đỏ: nó chỉ lên xuống trong khi sóng truyền sang phải.' },
      },
      {
        q: { en: 'The wave speed stays the same. If the frequency increases, the wavelength…', vi: 'Tốc độ truyền sóng không đổi. Nếu tăng tần số thì bước sóng…' },
        options: [{ en: 'increases', vi: 'tăng' }, { en: 'decreases', vi: 'giảm' }, { en: 'stays the same', vi: 'không đổi' }, { en: 'becomes zero', vi: 'bằng 0' }],
        answer: 1,
        explain: { en: 'λ = v / f: with v fixed, a larger f gives a smaller λ.', vi: 'λ = v / f: v không đổi thì f càng lớn, λ càng nhỏ.' },
      },
      {
        q: { en: 'The distance between two neighbouring crests is called the…', vi: 'Khoảng cách giữa hai đỉnh sóng liền kề gọi là…' },
        options: [{ en: 'amplitude', vi: 'biên độ' }, { en: 'period', vi: 'chu kì' }, { en: 'wavelength', vi: 'bước sóng' }, { en: 'frequency', vi: 'tần số' }],
        answer: 2,
        explain: { en: 'That distance is one wavelength, λ.', vi: 'Khoảng cách đó là một bước sóng, λ.' },
      },
    ],
  };
export default sim;
