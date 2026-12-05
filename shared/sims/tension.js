/* Trọng lực và lực căng (Bài 17): chiếc đèn khối lượng m treo bằng hai dây đối xứng, mỗi dây lệch góc α so với phương thẳng đứng.
   Cân bằng: 2T·cosα = m·g → T = m·g / (2cosα). */
import { draw as D, num, pick, n, deg } from '../engine/core';

const tension = (p) => (p.m * p.g) / (2 * Math.cos(p.alpha * deg));

const sim = {
  id: 'tension',
  grade: 10,
  topic: 'mech',
  static: true,
  title: { en: 'Weight and tension', vi: 'Trọng lực và lực căng dây' },
  summary: {
    en: 'Hang a lamp from two ropes. See how the tension grows when the ropes spread out.',
    vi: 'Treo một chiếc đèn bằng hai sợi dây. Xem lực căng tăng thế nào khi hai dây càng choãi ra.',
  },
  controls: [
    { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 0.5, max: 10, step: 0.5, value: 2, unit: 'kg' },
    { type: 'slider', key: 'alpha', label: { en: 'Rope angle α (from vertical)', vi: 'Góc lệch α của dây (so với phương thẳng đứng)' }, min: 0, max: 85, step: 1, value: 45, unit: '°' },
    { type: 'choice', key: 'g', label: { en: 'Where are you?', vi: 'Bạn đang ở đâu?' }, value: 9.8, options: [
      { value: 9.8, label: { en: 'Earth (g = 9.8)', vi: 'Trái Đất (g = 9,8)' } },
      { value: 1.6, label: { en: 'Moon (g = 1.6)', vi: 'Mặt Trăng (g = 1,6)' } },
      { value: 24.8, label: { en: 'Jupiter (g = 24.8)', vi: 'Sao Mộc (g = 24,8)' } },
    ] },
  ],
  init: () => ({}),
  step() {},

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f8f9fd');
    const a = p.alpha * deg, T = tension(p), P = p.m * p.g;
    const lampX = W / 2, lampY = H * 0.6, ceil = 40;
    const L = Math.min((lampY - ceil) / Math.max(Math.cos(a), 0.12), W * 0.42 / Math.max(Math.sin(a), 0.01));
    const hx = L * Math.sin(a), hy = Math.min(L * Math.cos(a), lampY - ceil);
    ctx.fillStyle = '#6b7280'; ctx.fillRect(0, ceil - 12, W, 12);
    ctx.strokeStyle = '#7a5129'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(lampX - hx, lampY - hy); ctx.lineTo(lampX, lampY); ctx.lineTo(lampX + hx, lampY - hy); ctx.stroke();
    D.dashed(ctx, lampX, lampY, lampX, ceil, '#b9c0d0');
    // đèn
    ctx.fillStyle = '#f5c542';
    ctx.beginPath(); ctx.moveTo(lampX - 26, lampY + 34); ctx.lineTo(lampX + 26, lampY + 34); ctx.lineTo(lampX + 12, lampY + 4); ctx.lineTo(lampX - 12, lampY + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3b4256'; ctx.beginPath(); ctx.arc(lampX, lampY, 5, 0, Math.PI * 2); ctx.fill();
    // lực (cùng thang)
    const k = Math.min(90 / Math.max(T, P), 3);
    D.arrow(ctx, lampX, lampY, lampX, lampY + P * k + 40, '#5a3fd6', 3.5);
    D.text(ctx, `P = mg = ${n(P, 1)} N`, lampX + 10, lampY + P * k + 34, { color: '#5a3fd6', weight: 700 });
    D.arrow(ctx, lampX, lampY, lampX - T * k * Math.sin(a), lampY - T * k * Math.cos(a), '#e0453a', 3.5);
    D.arrow(ctx, lampX, lampY, lampX + T * k * Math.sin(a), lampY - T * k * Math.cos(a), '#e0453a', 3.5);
    D.text(ctx, `T = ${n(T, 1)} N`, lampX + T * k * Math.sin(a) + 8, lampY - T * k * Math.cos(a), { color: '#e0453a', weight: 700, bg: 'rgba(255,255,255,.85)' });
    D.text(ctx, `α = ${p.alpha}°`, lampX + 8, lampY - 40, { size: 12, color: '#4b5470', weight: 700 });
    if (p.alpha > 75) D.text(ctx, pick({ en: '⚠ Nearly horizontal ropes need a huge tension!', vi: '⚠ Dây gần nằm ngang thì lực căng rất lớn!' }), 16, H - 20, { color: '#c0302a', weight: 700 });
  },

  readouts: (s, p) => [
    { label: { en: 'Weight P = mg', vi: 'Trọng lượng P = mg' }, value: p.m * p.g, unit: 'N' },
    { label: { en: 'Tension in each rope T', vi: 'Lực căng mỗi dây T' }, value: tension(p), unit: 'N' },
    { label: { en: 'T ÷ P', vi: 'T ÷ P' }, value: tension(p) / (p.m * p.g), unit: '' },
    { label: { en: 'Vertical part of 2T', vi: 'Thành phần thẳng đứng của 2T' }, value: 2 * tension(p) * Math.cos(p.alpha * deg), unit: 'N' },
  ],

  describe(s, p) {
    const T = tension(p), P = p.m * p.g, e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (p.alpha === 0) return { en: `Both ropes are vertical, so each one holds half the weight: T = ${e(T)} N.`, vi: `Hai dây thẳng đứng nên mỗi dây giữ một nửa trọng lượng: T = ${v(T)} N.` };
    return { en: `Only the vertical parts of the tensions hold the lamp up. With α = ${p.alpha}°, each rope must pull with ${e(T)} N, which is ${e(T / P, 2)} × the weight.`, vi: `Chỉ thành phần thẳng đứng của lực căng giữ đèn. Với α = ${p.alpha}°, mỗi dây phải kéo ${v(T)} N, bằng ${v(T / P, 2)} lần trọng lượng.` };
  },

  ideas: [
    { en: 'Weight is the gravitational force of the Earth on an object: P = m·g, pointing vertically down.', vi: 'Trọng lực là lực hấp dẫn của Trái Đất tác dụng lên vật: P = m·g, hướng thẳng đứng xuống dưới.' },
    { en: 'Mass (kg) does not change from place to place; weight (N) depends on g.', vi: 'Khối lượng (kg) không đổi theo nơi đặt vật; trọng lượng (N) phụ thuộc vào g.' },
    { en: 'Tension acts along a stretched rope, pulling away from the object.', vi: 'Lực căng có phương dọc theo sợi dây, chiều hướng từ vật ra phía dây.' },
    { en: 'For two symmetric ropes: T = m·g / (2·cos α). As α → 90°, T becomes very large.', vi: 'Với hai dây đối xứng: T = m·g / (2·cos α). Khi α → 90°, T trở nên rất lớn.' },
  ],
  vocab: [
    { en: 'weight', ipa: '/weɪt/', vi: 'trọng lượng', ex: { en: 'The weight of a 2 kg lamp is about 20 N.', vi: 'Trọng lượng của chiếc đèn 2 kg khoảng 20 N.' } },
    { en: 'tension', ipa: '/ˈten.ʃən/', vi: 'lực căng', ex: { en: 'The tension in the rope is 14 N.', vi: 'Lực căng của sợi dây là 14 N.' } },
    { en: 'rope', ipa: '/rəʊp/', vi: 'sợi dây', ex: { en: 'The lamp hangs from two ropes.', vi: 'Chiếc đèn được treo bằng hai sợi dây.' } },
    { en: 'centre of gravity', ipa: '/ˌsen.tər əv ˈɡræv.ə.ti/', vi: 'trọng tâm', ex: { en: 'Weight acts at the centre of gravity.', vi: 'Trọng lực đặt tại trọng tâm của vật.' } },
    { en: 'vertical', ipa: '/ˈvɜː.tɪ.kəl/', vi: 'thẳng đứng', ex: { en: 'Weight always points vertically down.', vi: 'Trọng lực luôn hướng thẳng đứng xuống dưới.' } },
    { en: 'gravitational field strength', ipa: '/ˌɡræv.ɪˈteɪ.ʃən.əl fiːld streŋθ/', vi: 'gia tốc trọng trường (cường độ trường hấp dẫn)', ex: { en: 'On the Moon, the gravitational field strength is 1.6 N/kg.', vi: 'Trên Mặt Trăng, gia tốc trọng trường là 1,6 N/kg.' } },
  ],
  quiz: [
    {
      q: { en: 'An astronaut has a mass of 60 kg on Earth. On the Moon, her mass is…', vi: 'Nhà du hành có khối lượng 60 kg trên Trái Đất. Trên Mặt Trăng, khối lượng của cô ấy là…' },
      options: [{ en: '10 kg', vi: '10 kg' }, { en: '60 kg', vi: '60 kg' }, { en: '96 N', vi: '96 N' }],
      answer: 1, explain: { en: 'Mass does not change; only the weight becomes smaller.', vi: 'Khối lượng không đổi; chỉ trọng lượng nhỏ đi.' },
    },
    {
      q: { en: 'Two ropes hold a 2 kg lamp at α = 60° (g = 10). The tension in each rope is…', vi: 'Hai dây giữ đèn 2 kg, α = 60° (g = 10). Lực căng mỗi dây là…' },
      options: [{ en: '10 N', vi: '10 N' }, { en: '20 N', vi: '20 N' }, { en: '40 N', vi: '40 N' }],
      answer: 1, explain: { en: 'T = 20 / (2 × cos 60°) = 20 / 1 = 20 N.', vi: 'T = 20 / (2 × cos 60°) = 20 / 1 = 20 N.' },
    },
    {
      q: { en: 'Why is it hard to pull a washing line perfectly straight?', vi: 'Vì sao rất khó kéo dây phơi quần áo căng thẳng tuyệt đối?' },
      options: [{ en: 'The tension would need to be infinite', vi: 'Lực căng khi đó phải lớn vô cùng' }, { en: 'The rope is too heavy', vi: 'Dây quá nặng' }, { en: 'Gravity is too small', vi: 'Trọng lực quá nhỏ' }],
      answer: 0, explain: { en: 'As α → 90°, cos α → 0 and T = mg/(2cos α) → ∞.', vi: 'Khi α → 90°, cos α → 0 nên T = mg/(2cos α) → ∞.' },
    },
  ],
  verify: [[2, 45, 9.8], [5, 60, 9.8], [3, 0, 1.6], [1, 80, 24.8]].map(([m, alpha, g]) => ({
    quantity: { en: `Tension: m = ${m} kg, α = ${alpha}°, g = ${g}`, vi: `Lực căng: m = ${m} kg, α = ${alpha}°, g = ${String(g).replace('.', ',')}` },
    params: { m, alpha, g }, until: 0, measure: (s, p) => tension(p),
    expected: (p) => p.m * p.g / 2 / Math.cos(p.alpha * deg), unit: 'N', formula: 'T = mg/(2cosα)',
  })),
};
export default sim;
