/* Thoát hơi nước ở thực vật (Sinh học 11 – Bài 2, 3): cành lá cắm vào ống đo (potometer), bọt khí trong ống mao dẫn dịch chuyển
   theo lượng nước cây hút để bù cho nước thoát ra qua khí khổng.
   Tốc độ thoát hơi nước E ∝ độ mở khí khổng × độ thiếu hụt hơi nước (VPD) × (1 + hệ số gió) – mô hình minh hoạ.
   VPD = e_s(T)·(1 − RH), e_s(T) = 0,611·exp(17,27T/(T + 237,3)) kPa. Khí khổng mở khi có ánh sáng, đóng khi cây thiếu nước. */
import { draw as D, num, pick, n } from '../../engine/core';

export const es = (T) => 0.611 * Math.exp((17.27 * T) / (T + 237.3)); // kPa
export const vpd = (T, RH) => es(T) * (1 - RH / 100);
/** Độ mở khí khổng (0–1). */
export const stomata = (light, water) => (water === 'dry' ? 0.12 : 0.15 + 0.85 * (light / 100));
const WIND = { calm: 0, breeze: 0.6, strong: 1.2 };
/** Tốc độ thoát hơi nước (mm/phút bọt khí di chuyển trong ống mao dẫn). */
export const rate = (p) => 6 * stomata(p.light, p.water) * vpd(p.T, p.RH) * (1 + WIND[p.wind]);

const sim = {
  id: 'transpiration',
  subject: 'biology',
  grade: 11,
  topic: 'bio-plant',
  thumbT: 4,
  title: { en: 'Transpiration: water loss from leaves', vi: 'Thoát hơi nước ở lá' },
  summary: {
    en: 'Measure how fast a leafy shoot takes up water with a potometer. Change light, temperature, humidity, wind and soil water.',
    vi: 'Đo tốc độ hút nước của cành lá bằng ống đo (potometer). Thay đổi ánh sáng, nhiệt độ, độ ẩm, gió và lượng nước trong đất.',
  },
  controls: [
    { type: 'slider', key: 'light', label: { en: 'Light', vi: 'Ánh sáng' }, min: 0, max: 100, step: 10, value: 70, unit: '%', reset: true },
    { type: 'slider', key: 'T', label: { en: 'Temperature', vi: 'Nhiệt độ' }, min: 10, max: 40, step: 1, value: 28, unit: '°C', reset: true },
    { type: 'slider', key: 'RH', label: { en: 'Air humidity', vi: 'Độ ẩm không khí' }, min: 20, max: 95, step: 5, value: 60, unit: '%', reset: true },
    { type: 'choice', key: 'wind', label: { en: 'Wind', vi: 'Gió' }, value: 'calm', reset: true, options: [
      { value: 'calm', label: { en: 'No wind', vi: 'Lặng gió' } }, { value: 'breeze', label: { en: 'Light breeze (fan)', vi: 'Gió nhẹ (quạt)' } }, { value: 'strong', label: { en: 'Strong wind', vi: 'Gió mạnh' } },
    ] },
    { type: 'choice', key: 'water', label: { en: 'Water supply', vi: 'Nước trong đất' }, value: 'ok', reset: true, options: [
      { value: 'ok', label: { en: 'Plenty of water', vi: 'Đủ nước' } }, { value: 'dry', label: { en: 'Drought', vi: 'Thiếu nước (hạn)' } },
    ] },
  ],
  hint: { en: 'Turn the fan on, then raise the humidity: which change speeds up transpiration and which slows it down?', vi: 'Bật quạt, rồi tăng độ ẩm: thay đổi nào làm tăng, thay đổi nào làm giảm thoát hơi nước?' },

  init() { return { t: 0, x: 0 }; },
  step(s, dt, p) { s.t += dt; s.x += (rate(p) / 60) * dt * 20; }, // 1 giây chạy = 20 giây thí nghiệm
  done: (s) => s.x > 120,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f3f8f1');
    const g = stomata(p.light, p.water), E = rate(p);
    // cành lá + ống đo
    const ox = 60, oy = H - 70, tubeY = oy - 6;
    ctx.strokeStyle = '#8a93a6'; ctx.lineWidth = 2; ctx.strokeRect(ox, tubeY - 6, W * 0.42, 12);
    ctx.fillStyle = '#cfe8f7'; ctx.fillRect(ox + 1, tubeY - 5, W * 0.42 - 2, 10);
    for (let c = 0; c <= 100; c += 10) { const x = ox + 20 + (c / 100) * (W * 0.42 - 40); ctx.fillStyle = '#7f8796'; ctx.fillRect(x, tubeY + 7, 1, c % 50 ? 5 : 9); if (c % 50 === 0) D.text(ctx, String(c), x, tubeY + 24, { align: 'center', size: 10, color: '#6b7280' }); }
    const bx = ox + 20 + (Math.min(s.x, 100) / 100) * (W * 0.42 - 40);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a8fd0'; ctx.beginPath(); ctx.ellipse(bx, tubeY, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    D.text(ctx, pick({ en: 'air bubble (mm)', vi: 'bọt khí (mm)' }), ox + 20, tubeY + 40, { size: 11, color: '#4b5470' });
    const sx = ox + W * 0.42 + 20;
    ctx.strokeStyle = '#2e8a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, tubeY); ctx.lineTo(sx, 60); ctx.stroke();
    const wilt = p.water === 'dry' ? 0.6 : 0;
    for (let i = 0; i < 6; i++) {
      const y = 80 + i * ((tubeY - 120) / 6), sg = i % 2 ? 1 : -1;
      ctx.save(); ctx.translate(sx, y); ctx.rotate(sg * (0.6 + wilt));
      ctx.fillStyle = p.water === 'dry' ? '#9bb36a' : '#3fae5a'; ctx.beginPath(); ctx.ellipse(sg * 34, 0, 34, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // hơi nước bay ra
    ctx.fillStyle = 'rgba(58,143,208,.35)';
    for (let i = 0; i < Math.round(E * 3); i++) { const a = (i * 2.4 + s.t * 1.5) % (Math.PI * 2), r = 60 + ((s.t * 30 + i * 17) % 70); ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.6, 3, 0, Math.PI * 2); ctx.fill(); }
    // phóng to khí khổng
    const kx = W * 0.8, ky = 110, kr = Math.min(70, W * 0.08);
    D.text(ctx, pick({ en: 'Stoma (magnified)', vi: 'Khí khổng (phóng to)' }), kx, ky - kr - 22, { align: 'center', weight: 800, size: 12 });
    ctx.fillStyle = '#e8f4e3'; ctx.beginPath(); ctx.arc(kx, ky, kr + 12, 0, Math.PI * 2); ctx.fill();
    [-1, 1].forEach((sg) => { ctx.fillStyle = '#4aa35f'; ctx.beginPath(); ctx.ellipse(kx + sg * (kr * 0.32 + g * kr * 0.18), ky, kr * 0.34, kr * 0.85, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#2b3a2b'; ctx.beginPath(); ctx.ellipse(kx, ky, Math.max(1, g * kr * 0.22), kr * 0.6 * Math.max(0.2, g), 0, 0, Math.PI * 2); ctx.fill();
    D.text(ctx, `${pick({ en: 'opening', vi: 'độ mở' })} ${n(g * 100, 0)} %`, kx, ky + kr + 26, { align: 'center', weight: 700, color: '#1f6f3a' });
    D.bars(ctx, W * 0.62, ky + kr + 50, W * 0.34, 110, [
      { label: pick({ en: 'rate (mm/min)', vi: 'tốc độ (mm/phút)' }), value: E, color: '#3a8fd0' },
      { label: 'VPD (kPa)', value: vpd(p.T, p.RH), color: '#e98b3a' },
    ], 20, '');
  },

  readouts: (s, p) => [
    { label: { en: 'Transpiration rate', vi: 'Tốc độ thoát hơi nước' }, value: rate(p), unit: 'mm/min', d: 1 },
    { label: { en: 'Stomatal opening', vi: 'Độ mở khí khổng' }, value: stomata(p.light, p.water) * 100, unit: '%', d: 0 },
    { label: { en: 'Vapour pressure deficit', vi: 'Độ thiếu hụt hơi nước (VPD)' }, value: vpd(p.T, p.RH), unit: 'kPa', d: 2 },
    { label: { en: 'Bubble moved', vi: 'Bọt khí đã dịch chuyển' }, value: s.x, unit: 'mm', d: 0 },
  ],

  describe(_s, p) {
    const E = rate(p);
    if (p.water === 'dry') return { en: 'Drought: the plant closes its stomata to save water, so transpiration almost stops (and so does CO₂ uptake).', vi: 'Thiếu nước: cây đóng khí khổng để giữ nước nên thoát hơi nước gần như ngừng (đồng thời giảm lấy CO₂).' };
    if (p.light < 20) return { en: 'In the dark the stomata are nearly closed: transpiration is very slow.', vi: 'Trong tối khí khổng gần như đóng: thoát hơi nước rất chậm.' };
    if (p.RH >= 85) return { en: `Humid air (${num(p.RH, 0, 'en')} %): the air is almost saturated, so water evaporates slowly (${num(E, 1, 'en')} mm/min).`, vi: `Không khí ẩm (${num(p.RH, 0, 'vi')} %): không khí gần bão hoà hơi nước nên nước bay hơi chậm (${num(E, 1, 'vi')} mm/phút).` };
    return { en: `Transpiration ${num(E, 1, 'en')} mm/min. Light opens the stomata; heat, dry air and wind speed up evaporation.`, vi: `Tốc độ thoát hơi nước ${num(E, 1, 'vi')} mm/phút. Ánh sáng làm khí khổng mở; nhiệt độ cao, không khí khô và gió làm nước bay hơi nhanh hơn.` };
  },

  ideas: [
    { en: 'Most water absorbed by roots is lost by transpiration, mainly through stomata.', vi: 'Phần lớn nước rễ hút vào được thoát ra ngoài qua thoát hơi nước, chủ yếu qua khí khổng.' },
    { en: 'Transpiration pulls water up the xylem, cools the leaf and opens the way for CO₂ to enter.', vi: 'Thoát hơi nước tạo lực kéo nước lên mạch gỗ, làm mát lá và giúp CO₂ đi vào lá.' },
    { en: 'Guard cells open the stomata in light and close them when the plant lacks water.', vi: 'Tế bào khí khổng mở khí khổng khi có ánh sáng và đóng lại khi cây thiếu nước.' },
    { en: 'High temperature, dry air and wind increase transpiration; humid air reduces it.', vi: 'Nhiệt độ cao, không khí khô, gió làm tăng thoát hơi nước; không khí ẩm làm giảm.' },
  ],
  vocab: [
    { en: 'transpiration', ipa: '/ˌtræn.spɪˈreɪ.ʃən/', vi: 'thoát hơi nước', ex: { en: 'Transpiration is faster on windy days.', vi: 'Thoát hơi nước nhanh hơn vào ngày có gió.' } },
    { en: 'stoma (stomata)', ipa: '/ˈstəʊ.mə/', vi: 'khí khổng', ex: { en: 'Stomata are on the underside of leaves.', vi: 'Khí khổng nằm nhiều ở mặt dưới lá.' } },
    { en: 'guard cell', ipa: '/ˈɡɑːd sel/', vi: 'tế bào hạt đậu (tế bào khí khổng)', ex: { en: 'Guard cells control the stoma.', vi: 'Tế bào khí khổng điều khiển việc đóng mở.' } },
    { en: 'xylem', ipa: '/ˈzaɪ.ləm/', vi: 'mạch gỗ', ex: { en: 'Water moves up the xylem.', vi: 'Nước đi lên theo mạch gỗ.' } },
    { en: 'humidity', ipa: '/hjuːˈmɪd.ə.ti/', vi: 'độ ẩm', ex: { en: 'High humidity slows transpiration.', vi: 'Độ ẩm cao làm chậm thoát hơi nước.' } },
    { en: 'potometer', ipa: '/pəˈtɒm.ɪ.tər/', vi: 'ống đo tốc độ hút nước', ex: { en: 'A potometer measures water uptake.', vi: 'Potometer đo tốc độ hút nước của cành cây.' } },
  ],
  quiz: [
    {
      q: { en: 'Which change INCREASES transpiration?', vi: 'Thay đổi nào làm TĂNG thoát hơi nước?' },
      options: [{ en: 'Turning on a fan', vi: 'Bật quạt' }, { en: 'Raising the humidity', vi: 'Tăng độ ẩm không khí' }, { en: 'Putting the plant in the dark', vi: 'Đặt cây vào chỗ tối' }],
      answer: 0,
    },
    {
      q: { en: 'Why does a plant in drought close its stomata?', vi: 'Vì sao khi hạn hán cây đóng khí khổng?' },
      options: [{ en: 'To reduce water loss', vi: 'Để giảm mất nước' }, { en: 'To take in more CO₂', vi: 'Để lấy thêm CO₂' }, { en: 'To cool the leaf', vi: 'Để làm mát lá' }],
      answer: 0,
    },
    {
      q: { en: 'The bubble in the potometer moves because…', vi: 'Bọt khí trong ống đo dịch chuyển vì…' },
      options: [{ en: 'the shoot takes up water to replace what it loses', vi: 'cành hút nước bù lượng nước thoát ra' }, { en: 'the water boils', vi: 'nước bị sôi' }, { en: 'the plant makes oxygen', vi: 'cây tạo ra oxygen' }],
      answer: 0,
    },
  ],
};
export default sim;
