/* Khối lượng riêng, áp suất chất lỏng (Bài 34): đầu dò áp suất ở độ sâu h trong bể chất lỏng.
   p = p_a + ρ·g·h. Áp suất tại một độ sâu như nhau theo mọi hướng và không phụ thuộc hình dạng bình. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8, PA = 101325, DEPTH = 5;
const LIQ = {
  water: { en: 'Fresh water', vi: 'Nước ngọt', rho: 1000, color: 'rgba(80,160,230,.55)' },
  sea: { en: 'Sea water', vi: 'Nước biển', rho: 1030, color: 'rgba(40,130,170,.6)' },
  oil: { en: 'Cooking oil', vi: 'Dầu ăn', rho: 920, color: 'rgba(230,190,60,.55)' },
  honey: { en: 'Honey', vi: 'Mật ong', rho: 1420, color: 'rgba(200,120,20,.6)' },
};

const sim = {
  id: 'pressure',
  grade: 10,
  topic: 'mech',
  static: true,
  title: { en: 'Density and liquid pressure', vi: 'Khối lượng riêng và áp suất chất lỏng' },
  summary: {
    en: 'Move a pressure sensor deeper into a tank. Compare liquids with different densities.',
    vi: 'Đưa cảm biến áp suất xuống sâu dần trong bể. So sánh các chất lỏng có khối lượng riêng khác nhau.',
  },
  hint: { en: 'Tip: drag the sensor up and down in the picture.', vi: 'Mẹo: kéo cảm biến lên xuống trên hình.' },
  controls: [
    { type: 'slider', key: 'h', label: { en: 'Depth h', vi: 'Độ sâu h' }, min: 0, max: DEPTH, step: 0.1, value: 2, unit: 'm' },
    { type: 'choice', key: 'liq', label: { en: 'Liquid', vi: 'Chất lỏng' }, value: 'water', options: Object.entries(LIQ).map(([value, o]) => ({ value, label: { en: `${o.en} (ρ = ${o.rho} kg/m³)`, vi: `${o.vi} (ρ = ${o.rho} kg/m³)` } })) },
    { type: 'check', key: 'atm', label: { en: 'Include air pressure pₐ', vi: 'Tính cả áp suất khí quyển pₐ' }, value: true },
  ],
  init: () => ({}),
  step() {},

  drag(x, y, W, H) {
    const top = 50, bot = H - 40;
    if (x > W * 0.55) return null;
    return { h: Math.round(Math.max(0, Math.min(DEPTH, ((y - top) / (bot - top)) * DEPTH)) * 10) / 10 };
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f8fc');
    const L = LIQ[p.liq], top = 50, bot = H - 40, tx = 40, tw = W * 0.45;
    const Y = (h) => top + (h / DEPTH) * (bot - top);
    ctx.fillStyle = L.color; ctx.fillRect(tx, top, tw, bot - top);
    ctx.strokeStyle = '#3b4256'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx, top - 20); ctx.lineTo(tx, bot); ctx.lineTo(tx + tw, bot); ctx.lineTo(tx + tw, top - 20); ctx.stroke();
    for (let h = 0; h <= DEPTH; h++) { D.text(ctx, `${h} m`, tx + tw + 8, Y(h), { size: 11, color: '#4b5470' }); ctx.fillStyle = '#3b4256'; ctx.fillRect(tx + tw, Y(h), 6, 1); }
    // cảm biến
    const sx = tx + tw / 2, sy = Y(p.h);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, top - 30); ctx.lineTo(sx, sy - 10); ctx.stroke();
    ctx.fillStyle = '#ef4b4b'; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, Math.PI * 2); ctx.fill();
    const pr = L.rho * G * p.h;
    const al = 14 + pr / 3000;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => D.arrow(ctx, sx + dx * (al + 14), sy + dy * (al + 14), sx + dx * 12, sy + dy * 12, '#5a3fd6', 2));
    D.dashed(ctx, tx, sy, sx - 14, sy, '#ef4b4b', 1);
    // đồ thị p–h
    const gx = tx + tw + 100, gw = W - gx - 30;
    const total = (h) => (p.atm ? PA : 0) + L.rho * G * h;
    if (gw > 120) D.plot(ctx, gx, 50, gw, H - 120, {
      xMax: DEPTH, yMax: (total(DEPTH) * 1.1) / 1000, yMin: 0, xLabel: 'h (m)', yLabel: 'p (kPa)', title: pick({ en: 'Pressure – depth', vi: 'Áp suất – độ sâu' }),
      series: Object.values(LIQ).map((o) => ({ pts: [[0, ((p.atm ? PA : 0)) / 1000], [DEPTH, ((p.atm ? PA : 0) + o.rho * G * DEPTH) / 1000]], color: o === L ? '#2f5bea' : 'rgba(150,160,180,.4)', width: o === L ? 3 : 1.5 })),
      marker: [p.h, total(p.h) / 1000],
    });
    D.text(ctx, `p = ${n(total(p.h) / 1000, 2)} kPa`, tx + 6, 22, { weight: 800, size: 16, color: '#2f5bea' });
  },

  readouts: (s, p) => {
    const L = LIQ[p.liq], pl = L.rho * G * p.h;
    return [
      { label: { en: 'Density ρ', vi: 'Khối lượng riêng ρ' }, value: L.rho, unit: 'kg/m³', d: 0 },
      { label: { en: 'Liquid pressure ρgh', vi: 'Áp suất do chất lỏng ρgh' }, value: pl / 1000, unit: 'kPa' },
      { label: { en: 'Total pressure', vi: 'Áp suất tổng' }, value: ((p.atm ? PA : 0) + pl) / 1000, unit: 'kPa' },
      { label: { en: 'Pressure difference per metre', vi: 'Chênh lệch áp suất mỗi mét' }, value: (L.rho * G) / 1000, unit: 'kPa/m' },
    ];
  },

  describe(s, p) {
    const L = LIQ[p.liq], e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (p.h === 0) return { en: 'At the surface, the liquid adds no pressure; only the air presses down.', vi: 'Ở mặt thoáng, chất lỏng chưa gây thêm áp suất; chỉ có không khí ép xuống.' };
    return { en: `At ${e(p.h)} m the liquid adds ${e((L.rho * G * p.h) / 1000)} kPa. The sensor feels the same pressure from every direction. Going twice as deep doubles ρgh.`, vi: `Ở độ sâu ${v(p.h)} m, chất lỏng gây thêm ${v((L.rho * G * p.h) / 1000)} kPa. Cảm biến chịu áp suất như nhau theo mọi hướng. Xuống sâu gấp đôi thì ρgh tăng gấp đôi.` };
  },

  ideas: [
    { en: 'Density ρ = m/V (kg/m³). Water: about 1000 kg/m³.', vi: 'Khối lượng riêng ρ = m/V (kg/m³). Nước: khoảng 1000 kg/m³.' },
    { en: 'Pressure is force per unit area: p = F/S, measured in pascals (1 Pa = 1 N/m²).', vi: 'Áp suất là áp lực trên một đơn vị diện tích: p = F/S, đơn vị pascan (1 Pa = 1 N/m²).' },
    { en: 'Pressure at depth h in a liquid: p = pₐ + ρ·g·h. It acts equally in all directions.', vi: 'Áp suất ở độ sâu h trong chất lỏng: p = pₐ + ρ·g·h, tác dụng như nhau theo mọi hướng.' },
    { en: 'The pressure difference between two depths: Δp = ρ·g·Δh.', vi: 'Chênh lệch áp suất giữa hai độ sâu: Δp = ρ·g·Δh.' },
  ],
  vocab: [
    { en: 'density', ipa: '/ˈden.sə.ti/', vi: 'khối lượng riêng', ex: { en: 'The density of water is 1000 kg/m³.', vi: 'Khối lượng riêng của nước là 1000 kg/m³.' } },
    { en: 'pressure', ipa: '/ˈpreʃ.ər/', vi: 'áp suất', ex: { en: 'Pressure increases with depth.', vi: 'Áp suất tăng theo độ sâu.' } },
    { en: 'depth', ipa: '/depθ/', vi: 'độ sâu', ex: { en: 'The diver is at a depth of 10 m.', vi: 'Thợ lặn đang ở độ sâu 10 m.' } },
    { en: 'pascal', ipa: '/ˈpæs.kəl/', vi: 'pascan (đơn vị áp suất)', ex: { en: 'Air pressure is about 101 000 pascals.', vi: 'Áp suất khí quyển khoảng 101 000 pascan.' } },
    { en: 'atmospheric pressure', ipa: '/ˌæt.məsˌfer.ɪk ˈpreʃ.ər/', vi: 'áp suất khí quyển', ex: { en: 'Atmospheric pressure acts on the water surface.', vi: 'Áp suất khí quyển tác dụng lên mặt nước.' } },
    { en: 'volume', ipa: '/ˈvɒl.juːm/', vi: 'thể tích', ex: { en: 'The volume of the tank is 2 m³.', vi: 'Thể tích của bể là 2 m³.' } },
  ],
  quiz: [
    {
      q: { en: 'The extra pressure 10 m under fresh water (g = 10) is…', vi: 'Áp suất do nước ngọt gây ra ở độ sâu 10 m (g = 10) là…' },
      options: [{ en: '1 000 Pa', vi: '1 000 Pa' }, { en: '10 000 Pa', vi: '10 000 Pa' }, { en: '100 000 Pa', vi: '100 000 Pa' }],
      answer: 2, explain: { en: 'ρgh = 1000 × 10 × 10 = 100 000 Pa (about 1 atmosphere).', vi: 'ρgh = 1000 × 10 × 10 = 100 000 Pa (khoảng 1 atm).' },
    },
    {
      q: { en: 'At the same depth, where is the pressure larger?', vi: 'Ở cùng độ sâu, áp suất ở đâu lớn hơn?' },
      options: [{ en: 'In oil', vi: 'Trong dầu' }, { en: 'In honey', vi: 'Trong mật ong' }, { en: 'The same', vi: 'Như nhau' }],
      answer: 1, explain: { en: 'Honey has a larger density, so ρgh is larger.', vi: 'Mật ong có khối lượng riêng lớn hơn nên ρgh lớn hơn.' },
    },
    {
      q: { en: 'Why are dams thicker at the bottom?', vi: 'Vì sao đập nước được xây dày hơn ở phần đáy?' },
      options: [{ en: 'Water pressure increases with depth', vi: 'Áp suất nước tăng theo độ sâu' }, { en: 'To look stronger', vi: 'Để trông chắc chắn' }, { en: 'Water is lighter at the bottom', vi: 'Nước ở đáy nhẹ hơn' }],
      answer: 0, explain: { en: 'The deepest part has to resist the largest pressure.', vi: 'Phần sâu nhất phải chịu áp suất lớn nhất.' },
    },
  ],
  verify: [[2, 'water'], [5, 'sea'], [3.5, 'oil'], [1, 'honey']].map(([h, liq]) => ({
    quantity: { en: `Liquid pressure: ${LIQ[liq].en}, h = ${h} m`, vi: `Áp suất chất lỏng: ${LIQ[liq].vi}, h = ${String(h).replace('.', ',')} m` },
    params: { h, liq, atm: false }, until: 0, measure: (s, p) => sim.readouts(s, p)[1].value * 1000,
    expected: (p) => LIQ[p.liq].rho * G * p.h, unit: 'Pa', formula: 'p = ρgh',
  })),
};
export default sim;
