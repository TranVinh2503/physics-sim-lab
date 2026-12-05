/* Biến dạng của vật rắn – định luật Hooke (Bài 33): treo vật m vào lò xo độ cứng k.
   Vị trí cân bằng: k·Δl = m·g. Vật dao động tắt dần quanh vị trí cân bằng rồi dừng. Vượt giới hạn đàn hồi thì lò xo hỏng. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8, L0 = 0.3, LIMIT = 0.4; // chiều dài tự nhiên, độ dãn tối đa (giới hạn đàn hồi)
let points = [];
/** Các điểm (Δl, F) đã đo được (để cảnh 3D vẽ đồ thị). */
export const getPoints = () => points[0]?.pts || [];
export const SPRING = { L0, LIMIT };

const sim = {
  id: 'spring',
  thumbT: 1, // ảnh thu nhỏ dừng trước khi kết thúc để không ghi kết quả vào bảng
  grade: 10,
  topic: 'mech',
  title: { en: "Hooke's law: stretching a spring", vi: 'Định luật Hooke: lò xo dãn' },
  summary: {
    en: 'Hang different masses on a spring, measure the extension and plot force against extension.',
    vi: 'Treo các vật khối lượng khác nhau vào lò xo, đo độ dãn và vẽ đồ thị lực theo độ dãn.',
  },
  controls: [
    { type: 'slider', key: 'm', label: { en: 'Hanging mass m', vi: 'Khối lượng vật treo m' }, min: 0, max: 3, step: 0.1, value: 0.5, unit: 'kg', reset: true },
    { type: 'slider', key: 'k', label: { en: 'Spring constant k', vi: 'Độ cứng k' }, min: 20, max: 200, step: 10, value: 50, unit: 'N/m', reset: true },
  ],
  hint: { en: 'Each new mass adds a point to the graph. Change k to start a new spring.', vi: 'Mỗi lần đổi khối lượng sẽ thêm một điểm vào đồ thị. Đổi k để bắt đầu với lò xo mới.' },

  init(p) {
    if (!points.length || points[0].k !== p.k) points = [{ k: p.k, pts: [] }];
    const eq = (p.m * G) / p.k;
    return { t: 0, x: 0, v: 0, eq, broken: eq > LIMIT, settled: false, k: p.k };
  },

  step(s, dt, p) {
    s.t += dt;
    const c = 2 * 0.15 * Math.sqrt(p.k * Math.max(p.m, 0.05)); // tắt dần nhẹ
    const xEq = s.broken ? LIMIT * 1.3 : s.eq;
    if (p.m === 0) { s.x = 0; s.settled = true; }
    else {
      const a = (-p.k * (s.x - xEq) - c * s.v) / p.m;
      s.v += a * dt; s.x += s.v * dt;
    }
    if (!s.settled && s.t > 0.5 && Math.abs(s.v) < 0.002 && Math.abs(s.x - xEq) < 0.001) {
      s.settled = true;
      if (!s.broken) {
        const list = points[0].pts;
        if (!list.some(([d]) => Math.abs(d - s.eq) < 1e-9)) list.push([s.eq, p.m * G]);
      }
    }
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const sx = Math.min(W * 0.25, 180), top = 30, k = (H - 120) / (L0 + LIMIT * 1.4);
    ctx.fillStyle = '#6b7280'; ctx.fillRect(sx - 60, top - 10, 120, 10);
    const len = (L0 + s.x) * k, coils = 14, wdt = 16;
    ctx.strokeStyle = s.broken ? '#c0302a' : '#3b4256'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, top);
    for (let i = 1; i <= coils * 2; i++) ctx.lineTo(sx + (i % 2 ? wdt : -wdt) * (i === coils * 2 ? 0 : 1), top + (len * i) / (coils * 2));
    ctx.stroke();
    if (p.m > 0) {
      const bs = 26 + p.m * 10;
      ctx.fillStyle = '#4c6ef5'; ctx.fillRect(sx - bs / 2, top + len, bs, bs);
      D.text(ctx, `${n(p.m, 1)} kg`, sx, top + len + bs / 2, { align: 'center', color: '#fff', weight: 700, size: 12 });
    }
    // thước
    const rx = sx + 70;
    for (let c = 0; c <= (L0 + LIMIT * 1.4) * 100; c += 5) {
      ctx.fillStyle = '#9aa3b5'; ctx.fillRect(rx, top + (c / 100) * k, c % 10 ? 5 : 10, 1);
      if (c % 10 === 0) D.text(ctx, `${c}`, rx + 14, top + (c / 100) * k, { size: 9, color: '#7a8299' });
    }
    D.text(ctx, 'cm', rx + 4, top - 14, { size: 10, weight: 700, color: '#4b5470' });
    D.dashed(ctx, sx - 40, top + L0 * k, rx, top + L0 * k, '#1f8a4c', 1.2);
    D.text(ctx, 'l₀', sx - 46, top + L0 * k, { align: 'right', color: '#1f8a4c', weight: 700, size: 12 });
    if (s.broken) D.text(ctx, pick({ en: '⚠ Beyond the elastic limit!', vi: '⚠ Vượt quá giới hạn đàn hồi!' }), 16, H - 18, { color: '#c0302a', weight: 800 });
    // đồ thị F–Δl
    const gx = rx + 90, gw = W - gx - 30;
    if (gw > 140) {
      const pts = [...points[0].pts].sort((a, b) => a[0] - b[0]);
      D.plot(ctx, gx, 50, gw, H - 120, {
        xMax: LIMIT * 100, yMax: Math.max(p.k * LIMIT, 10), xLabel: 'Δl (cm)', yLabel: 'F (N)', title: pick({ en: 'Force – extension', vi: 'Lực – độ dãn' }),
        series: [{ pts: [[0, 0], [LIMIT * 100, p.k * LIMIT]], color: 'rgba(47,91,234,.25)', width: 1.5 }, { pts: [[0, 0], ...pts.map(([d, f]) => [d * 100, f])], color: '#2f5bea', width: 2 }],
        marker: s.broken || p.m === 0 ? null : [s.eq * 100, p.m * G],
      });
    }
  },

  readouts: (s, p) => [
    { label: { en: 'Weight F = mg', vi: 'Trọng lượng F = mg' }, value: p.m * G, unit: 'N' },
    { label: { en: 'Extension Δl', vi: 'Độ dãn Δl' }, value: s.broken ? NaN : s.x * 100, unit: 'cm', d: 1 },
    { label: { en: 'Extension at equilibrium mg/k', vi: 'Độ dãn khi cân bằng mg/k' }, value: s.broken ? NaN : s.eq * 100, unit: 'cm', d: 1 },
    { label: { en: 'Spring force k·Δl', vi: 'Lực đàn hồi k·Δl' }, value: s.broken ? NaN : p.k * s.x, unit: 'N' },
    { label: { en: 'Points on the graph', vi: 'Số điểm trên đồ thị' }, value: String(points[0].pts.length), unit: '' },
  ],

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (s.broken) return { en: 'The force is too large: the spring is stretched beyond its elastic limit and will not return to its original length.', vi: 'Lực quá lớn: lò xo bị kéo vượt giới hạn đàn hồi và sẽ không trở về chiều dài ban đầu.' };
    if (p.m === 0) return { en: 'No mass: the spring has its natural length l₀. Add a mass.', vi: 'Chưa treo vật: lò xo có chiều dài tự nhiên l₀. Hãy treo thêm vật.' };
    if (!s.settled) return { en: 'The mass bounces up and down, then settles where the spring force equals the weight.', vi: 'Vật dao động lên xuống, rồi dừng ở vị trí lực đàn hồi cân bằng với trọng lượng.' };
    return { en: `At rest: k·Δl = m·g, so Δl = ${e(s.eq * 100)} cm. Double the mass and the extension doubles too.`, vi: `Khi cân bằng: k·Δl = m·g nên Δl = ${v(s.eq * 100)} cm. Tăng khối lượng gấp đôi thì độ dãn cũng tăng gấp đôi.` };
  },

  ideas: [
    { en: "Hooke's law: within the elastic limit, the spring force is proportional to the extension: F = k·|Δl|.", vi: 'Định luật Hooke: trong giới hạn đàn hồi, độ lớn lực đàn hồi tỉ lệ thuận với độ biến dạng: F = k·|Δl|.' },
    { en: 'k (N/m) is the spring constant: a stiffer spring has a larger k.', vi: 'k (N/m) là độ cứng của lò xo: lò xo càng cứng thì k càng lớn.' },
    { en: 'Elastic deformation disappears when the force is removed; plastic deformation stays.', vi: 'Biến dạng đàn hồi mất đi khi thôi tác dụng lực; biến dạng dẻo (không đàn hồi) vẫn còn.' },
    { en: 'The F–Δl graph is a straight line through the origin; its slope is k.', vi: 'Đồ thị F–Δl là đường thẳng đi qua gốc toạ độ; độ dốc của nó bằng k.' },
  ],
  vocab: [
    { en: 'spring', ipa: '/sprɪŋ/', vi: 'lò xo', ex: { en: 'The spring stretches when we hang a mass on it.', vi: 'Lò xo dãn ra khi ta treo vật vào.' } },
    { en: 'extension', ipa: '/ɪkˈsten.ʃən/', vi: 'độ dãn', ex: { en: 'The extension is 10 cm.', vi: 'Độ dãn là 10 cm.' } },
    { en: 'spring constant', ipa: '/ˈsprɪŋ ˌkɒn.stənt/', vi: 'độ cứng của lò xo', ex: { en: 'This spring has a spring constant of 50 N/m.', vi: 'Lò xo này có độ cứng 50 N/m.' } },
    { en: 'elastic limit', ipa: '/ɪˌlæs.tɪk ˈlɪm.ɪt/', vi: 'giới hạn đàn hồi', ex: { en: 'Beyond the elastic limit, the spring is damaged.', vi: 'Vượt quá giới hạn đàn hồi, lò xo bị hỏng.' } },
    { en: 'deformation', ipa: '/ˌdiː.fɔːˈmeɪ.ʃən/', vi: 'sự biến dạng', ex: { en: 'A rubber band shows elastic deformation.', vi: 'Dây cao su thể hiện biến dạng đàn hồi.' } },
    { en: 'proportional', ipa: '/prəˈpɔː.ʃən.əl/', vi: 'tỉ lệ thuận', ex: { en: 'The force is proportional to the extension.', vi: 'Lực tỉ lệ thuận với độ dãn.' } },
    { en: 'compression', ipa: '/kəmˈpreʃ.ən/', vi: 'sự nén', ex: { en: 'Car springs work by compression.', vi: 'Lò xo giảm xóc ô tô hoạt động nhờ bị nén.' } },
  ],
  quiz: [
    {
      q: { en: 'A spring with k = 100 N/m is stretched by 5 cm. The spring force is…', vi: 'Lò xo k = 100 N/m bị kéo dãn 5 cm. Lực đàn hồi bằng…' },
      options: [{ en: '0.5 N', vi: '0,5 N' }, { en: '5 N', vi: '5 N' }, { en: '500 N', vi: '500 N' }],
      answer: 1, explain: { en: 'F = k·Δl = 100 × 0.05 = 5 N.', vi: 'F = k·Δl = 100 × 0,05 = 5 N.' },
    },
    {
      q: { en: 'A 0.2 kg mass stretches a spring by 4 cm (g = 10). What is k?', vi: 'Vật 0,2 kg làm lò xo dãn 4 cm (g = 10). Độ cứng k bằng…' },
      options: [{ en: '5 N/m', vi: '5 N/m' }, { en: '50 N/m', vi: '50 N/m' }, { en: '0.5 N/m', vi: '0,5 N/m' }],
      answer: 1, explain: { en: 'k = mg/Δl = 2 / 0.04 = 50 N/m.', vi: 'k = mg/Δl = 2 / 0,04 = 50 N/m.' },
    },
    {
      q: { en: 'What does the slope of the F–Δl graph give?', vi: 'Độ dốc của đồ thị F–Δl cho biết gì?' },
      options: [{ en: 'The mass', vi: 'Khối lượng' }, { en: 'The spring constant k', vi: 'Độ cứng k' }, { en: 'The natural length', vi: 'Chiều dài tự nhiên' }],
      answer: 1, explain: { en: 'F = k·Δl, so the slope is k.', vi: 'F = k·Δl nên độ dốc bằng k.' },
    },
  ],
  verify: [[0.5, 50], [1, 100], [2, 200], [0.3, 20]].map(([m, k]) => ({
    quantity: { en: `Extension at rest: m = ${m} kg, k = ${k} N/m`, vi: `Độ dãn khi cân bằng: m = ${String(m).replace('.', ',')} kg, k = ${k} N/m` },
    params: { m, k }, until: 30, measure: (s) => s.x, expected: (p) => (p.m * G) / p.k, unit: 'm', formula: 'Δl = mg/k',
  })),
};
export default sim;
