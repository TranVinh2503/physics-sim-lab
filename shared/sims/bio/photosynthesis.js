/* Quang hợp (Bài 14): cành rong đuôi chó trong ống nghiệm dưới đèn, đếm bọt khí O₂.
   Cường độ quang hợp P = Pmax · f(T) · I/(I + K_I) · C/(C + K_C) (các yếu tố cùng giới hạn – mô hình minh hoạ).
   O₂ thải ra = P − R (R: hô hấp của cây). Khi P ≤ R (ánh sáng yếu) không có bọt khí: điểm bù ánh sáng. */
import { draw as D, num, pick, n } from '../../engine/core';

const PMAX = 70, KI = 30, KC = 0.4, R = 6; // bọt/phút, %, %, bọt/phút
export const fTemp = (T) => (T <= 30 ? Math.exp(-Math.pow((T - 30) / 16, 2)) : Math.exp(-Math.pow((T - 30) / 8, 2)));
export const gross = (I, C, T) => PMAX * fTemp(T) * (I / (I + KI)) * (C / (C + KC));
/** Số bọt khí O₂ thải ra mỗi phút. */
export const bubbles = (I, C, T) => Math.max(0, gross(I, C, T) - R);
const MIN_PER_S = 1 / 3; // 1 giây chạy = 20 giây thí nghiệm

const sim = {
  id: 'photosynthesis',
  subject: 'biology',
  grade: 10,
  topic: 'bio-energy',
  thumbT: 4,
  title: { en: 'Photosynthesis: counting oxygen bubbles', vi: 'Quang hợp: đếm bọt khí oxygen' },
  summary: {
    en: 'Shine a lamp on pondweed and count the oxygen bubbles. Which factor limits photosynthesis: light, CO₂ or temperature?',
    vi: 'Chiếu đèn vào cành rong đuôi chó và đếm bọt khí oxygen. Yếu tố nào giới hạn quang hợp: ánh sáng, CO₂ hay nhiệt độ?',
  },
  controls: [
    { type: 'slider', key: 'I', label: { en: 'Light intensity', vi: 'Cường độ ánh sáng' }, min: 0, max: 100, step: 5, value: 60, unit: '%', reset: true },
    { type: 'slider', key: 'C', label: { en: 'CO₂ (NaHCO₃ added)', vi: 'CO₂ (lượng NaHCO₃)' }, min: 0, max: 2, step: 0.1, value: 0.5, unit: '%', reset: true },
    { type: 'slider', key: 'T', label: { en: 'Water temperature', vi: 'Nhiệt độ nước' }, min: 5, max: 45, step: 1, value: 25, unit: '°C', reset: true },
  ],
  hint: { en: 'Raise light step by step: at some point more light no longer helps – then raise CO₂.', vi: 'Tăng dần ánh sáng: đến một mức, tăng ánh sáng không làm tăng bọt khí nữa – khi đó hãy tăng CO₂.' },

  init() { return { t: 0, count: 0, acc: 0, list: [] }; },
  step(s, dt, p) {
    s.t += dt;
    const perSec = (bubbles(p.I, p.C, p.T) / 60) * (60 * MIN_PER_S); // bọt/giây chạy
    s.acc += perSec * dt;
    while (s.acc >= 1) { s.acc -= 1; s.count++; s.list.push({ y: 0, x: Math.random() }); }
    s.list.forEach((b) => (b.y += dt * 0.45));
    s.list = s.list.filter((b) => b.y < 1);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f4f8f2');
    const lx = 60, ly = H * 0.3, glow = p.I / 100;
    // đèn
    ctx.fillStyle = `rgba(255,214,90,${0.15 + 0.5 * glow})`; ctx.beginPath(); ctx.moveTo(lx + 30, ly - 20); ctx.lineTo(lx + 230, ly - 90); ctx.lineTo(lx + 230, ly + 130); ctx.lineTo(lx + 30, ly + 20); ctx.fill();
    ctx.fillStyle = '#3b4256'; ctx.fillRect(lx - 30, ly - 22, 46, 44);
    ctx.fillStyle = glow > 0 ? `rgb(255,${200 + 40 * glow},${90 + 100 * glow})` : '#aab'; ctx.beginPath(); ctx.arc(lx + 24, ly, 18, 0, Math.PI * 2); ctx.fill();
    // cốc nước + ống nghiệm úp + cành rong
    const bx = 220, by = 70, bw = 150, bh = H - 120;
    ctx.fillStyle = '#d6ecf7'; ctx.fillRect(bx, by + 40, bw, bh - 40);
    ctx.strokeStyle = '#7f8796'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    const tx = bx + bw / 2 - 16, tTop = by + 20, tBot = by + bh - 30;
    ctx.strokeStyle = '#8a93a6'; ctx.strokeRect(tx, tTop, 32, tBot - tTop);
    const gas = Math.min(0.5, s.count / 600);
    ctx.fillStyle = '#fff'; ctx.fillRect(tx + 2, tTop + 2, 28, (tBot - tTop) * gas);
    ctx.strokeStyle = '#2e8a3a'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const y = tBot - 10 - i * 22; ctx.beginPath(); ctx.moveTo(tx + 16, y); ctx.lineTo(tx + 6, y - 12); ctx.moveTo(tx + 16, y); ctx.lineTo(tx + 26, y - 12); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(tx + 16, tBot); ctx.lineTo(tx + 16, tBot - 160); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.strokeStyle = '#7fb0d6'; ctx.lineWidth = 1;
    s.list.forEach((b) => { const y = tBot - 150 - b.y * (tBot - 150 - tTop - (tBot - tTop) * gas); ctx.beginPath(); ctx.arc(tx + 10 + b.x * 12, y, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    D.text(ctx, `${n(bubbles(p.I, p.C, p.T), 0)} ${pick({ en: 'bubbles/min', vi: 'bọt/phút' })}`, bx + bw / 2, by + bh + 18, { align: 'center', weight: 800, color: '#1f6f3a' });
    // đồ thị: tốc độ theo ánh sáng (CO₂ hiện tại) và với CO₂ = 2 % để so sánh
    const gx = 420, gw = W - gx - 30;
    if (gw > 160) {
      const a = [], b = []; for (let I = 0; I <= 100; I += 2) { a.push([I, bubbles(I, p.C, p.T)]); b.push([I, bubbles(I, 2, p.T)]); }
      D.plot(ctx, gx + 40, 50, gw - 52, H - 140, {
        xMax: 100, yMax: 70, xLabel: pick({ en: 'light (%)', vi: 'ánh sáng (%)' }), yLabel: pick({ en: 'bubbles/min', vi: 'bọt/phút' }), title: pick({ en: 'grey: CO₂ = 2 %', vi: 'xám: khi CO₂ = 2 %' }),
        series: [{ pts: b, color: '#b9c0d0', width: 1.6 }, { pts: a, color: '#2e9a4a', width: 2.6 }], marker: [p.I, bubbles(p.I, p.C, p.T)],
      });
    }
  },

  readouts: (s, p) => [
    { label: { en: 'O₂ bubbles per minute', vi: 'Số bọt O₂ mỗi phút' }, value: bubbles(p.I, p.C, p.T), unit: '', d: 0 },
    { label: { en: 'Photosynthesis (gross)', vi: 'Cường độ quang hợp (tổng)' }, value: gross(p.I, p.C, p.T), unit: pick({ en: 'units', vi: 'đơn vị' }), d: 0 },
    { label: { en: 'Respiration of the plant', vi: 'Hô hấp của cây' }, value: R, unit: pick({ en: 'units', vi: 'đơn vị' }), d: 0 },
    { label: { en: 'Bubbles counted', vi: 'Số bọt đã đếm' }, value: String(s.count), unit: '' },
  ],

  describe(_s, p) {
    const g = gross(p.I, p.C, p.T), out = bubbles(p.I, p.C, p.T);
    if (p.I === 0) return { en: 'In the dark there is no photosynthesis: the plant only respires and gives off no oxygen.', vi: 'Trong tối không có quang hợp: cây chỉ hô hấp nên không thải oxygen.' };
    if (out <= 0) return { en: 'Light is too weak: the oxygen made by photosynthesis is all used in respiration (at or below the light compensation point). No bubbles.', vi: 'Ánh sáng quá yếu: lượng oxygen quang hợp tạo ra chỉ đủ (hoặc chưa đủ) cho hô hấp của cây – dưới điểm bù ánh sáng. Không có bọt khí.' };
    if (p.T > 38) return { en: `Too hot (${num(p.T, 0, 'en')} °C): photosynthetic enzymes start to be damaged and the rate drops.`, vi: `Nhiệt độ quá cao (${num(p.T, 0, 'vi')} °C): enzyme quang hợp bắt đầu bị tổn thương, cường độ quang hợp giảm.` };
    const limit = p.I < 50 ? { en: 'light', vi: 'ánh sáng' } : p.C < 0.6 ? { en: 'CO₂', vi: 'CO₂' } : { en: 'temperature', vi: 'nhiệt độ' };
    return { en: `${num(out, 0, 'en')} bubbles of O₂ per minute (gross ${num(g, 0, 'en')}). The main limiting factor now is ${limit.en}: increasing it helps most.`, vi: `${num(out, 0, 'vi')} bọt O₂ mỗi phút (quang hợp tổng ${num(g, 0, 'vi')}). Yếu tố đang giới hạn chủ yếu là ${limit.vi}: tăng yếu tố này sẽ có tác dụng nhất.` };
  },

  ideas: [
    { en: 'Photosynthesis: carbon dioxide + water → (light, chlorophyll) → glucose + oxygen.', vi: 'Quang hợp: CO₂ + H₂O → (ánh sáng, diệp lục) → glucose + O₂.' },
    { en: 'The rate depends on light intensity, CO₂ concentration and temperature.', vi: 'Cường độ quang hợp phụ thuộc cường độ ánh sáng, nồng độ CO₂ và nhiệt độ.' },
    { en: 'The factor in shortest supply limits the rate: increasing other factors does not help.', vi: 'Yếu tố có ít nhất sẽ giới hạn quang hợp: tăng các yếu tố khác không làm tăng thêm.' },
    { en: 'Light compensation point: photosynthesis = respiration, so no oxygen is released.', vi: 'Điểm bù ánh sáng: cường độ quang hợp bằng cường độ hô hấp, cây không thải oxygen.' },
  ],
  vocab: [
    { en: 'photosynthesis', ipa: '/ˌfəʊ.təʊˈsɪn.θə.sɪs/', vi: 'quang hợp', ex: { en: 'Photosynthesis produces oxygen.', vi: 'Quang hợp tạo ra oxygen.' } },
    { en: 'chlorophyll', ipa: '/ˈklɒr.ə.fɪl/', vi: 'diệp lục', ex: { en: 'Chlorophyll absorbs light.', vi: 'Diệp lục hấp thụ ánh sáng.' } },
    { en: 'light intensity', ipa: '/ˈlaɪt ɪnˌten.sə.ti/', vi: 'cường độ ánh sáng', ex: { en: 'Higher light intensity gives more bubbles.', vi: 'Cường độ ánh sáng cao hơn cho nhiều bọt khí hơn.' } },
    { en: 'limiting factor', ipa: '/ˈlɪm.ɪ.tɪŋ ˌfæk.tər/', vi: 'yếu tố giới hạn', ex: { en: 'At night, light is the limiting factor.', vi: 'Ban đêm, ánh sáng là yếu tố giới hạn.' } },
    { en: 'carbon dioxide', ipa: '/ˌkɑː.bən daɪˈɒk.saɪd/', vi: 'khí carbon dioxide (CO₂)', ex: { en: 'Plants take in carbon dioxide.', vi: 'Cây hấp thụ khí CO₂.' } },
    { en: 'glucose', ipa: '/ˈɡluː.kəʊs/', vi: 'glucose', ex: { en: 'Glucose is made in photosynthesis.', vi: 'Glucose được tạo ra trong quang hợp.' } },
  ],
  quiz: [
    {
      q: { en: 'The pondweed gives no bubbles under a very dim lamp because…', vi: 'Dưới ánh đèn rất yếu, cành rong không tạo bọt khí vì…' },
      options: [{ en: 'all the O₂ made is used in respiration', vi: 'lượng O₂ tạo ra bị dùng hết cho hô hấp' }, { en: 'it does not photosynthesise at all', vi: 'cây hoàn toàn không quang hợp' }, { en: 'there is too much CO₂', vi: 'có quá nhiều CO₂' }],
      answer: 0,
    },
    {
      q: { en: 'Increasing light no longer increases the rate. What could increase it?', vi: 'Tăng ánh sáng không làm tăng quang hợp nữa. Có thể làm gì để tăng?' },
      options: [{ en: 'Add more CO₂', vi: 'Tăng nồng độ CO₂' }, { en: 'Turn off the lamp', vi: 'Tắt đèn' }, { en: 'Use colder water', vi: 'Dùng nước lạnh hơn' }],
      answer: 0,
    },
    {
      q: { en: 'Which gas is collected in the test tube?', vi: 'Khí thu được trong ống nghiệm là khí gì?' },
      options: [{ en: 'Oxygen', vi: 'Oxygen' }, { en: 'Carbon dioxide', vi: 'Carbon dioxide' }, { en: 'Nitrogen', vi: 'Nitrogen' }],
      answer: 0,
    },
  ],
};
export default sim;
