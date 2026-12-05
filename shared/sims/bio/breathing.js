/* Hô hấp ở người – thông khí phổi (Sinh học 11 – Bài 9).
   Thông khí phổi = f · V_T; thông khí phế nang = f · (V_T − V_chết), V_chết ≈ 150 mL (khí ở khí quản, phế quản không trao đổi).
   O₂ cung cấp ≈ 5 % thông khí phế nang (phần O₂ được hấp thụ – mô hình minh hoạ); nhu cầu O₂ theo hoạt động. */
import { draw as D, num, pick, n } from '../../engine/core';

export const DEAD = 150; // mL
export const NEED = { rest: 250, walk: 800, run: 2200 }; // mL O₂/phút
export const ACT = { rest: { vi: 'Nghỉ ngơi', en: 'At rest' }, walk: { vi: 'Đi bộ nhanh', en: 'Brisk walking' }, run: { vi: 'Chạy', en: 'Running' } };
export const minuteVent = (f, vt) => (f * vt) / 1000; // L/phút
export const alvVent = (f, vt) => (f * Math.max(vt - DEAD, 0)) / 1000; // L/phút
export const o2Supply = (f, vt) => alvVent(f, vt) * 1000 * 0.05; // mL O₂/phút
const FRC = 2400; // mL khí còn lại trong phổi sau thở ra bình thường

const sim = {
  id: 'breathing',
  subject: 'biology',
  grade: 11,
  topic: 'bio-animal',
  thumbT: 2,
  title: { en: 'Breathing and lung ventilation', vi: 'Hô hấp: thông khí phổi' },
  summary: {
    en: 'Change breathing rate and depth to supply enough oxygen at rest, walking and running. Why is deep breathing more efficient?',
    vi: 'Thay đổi nhịp thở và độ sâu để cung cấp đủ O₂ khi nghỉ, đi bộ, chạy. Vì sao thở sâu hiệu quả hơn thở nhanh và nông?',
  },
  controls: [
    { type: 'choice', key: 'act', label: { en: 'Activity', vi: 'Hoạt động' }, value: 'rest', reset: true, options: Object.entries(ACT).map(([value, a]) => ({ value, label: a })) },
    { type: 'slider', key: 'f', label: { en: 'Breathing rate f', vi: 'Tần số thở f' }, min: 8, max: 40, step: 1, value: 16, unit: '/min', reset: true },
    { type: 'slider', key: 'vt', label: { en: 'Tidal volume V_T', vi: 'Thể tích khí lưu thông V_T' }, min: 200, max: 3000, step: 100, value: 500, unit: 'mL', reset: true },
  ],
  hint: { en: 'Choose “Running”. Compare f = 40, V_T = 600 mL with f = 20, V_T = 1 200 mL: same ventilation, which gives more oxygen?', vi: 'Chọn "Chạy". So sánh f = 40, V_T = 600 mL với f = 20, V_T = 1 200 mL: cùng thông khí phổi, cách nào cho nhiều O₂ hơn?' },

  init() { return { t: 0, hist: [] }; },
  step(s, dt, p) {
    s.t += dt;
    const ph = (2 * Math.PI * p.f * s.t) / 60;
    s.vol = FRC + (p.vt * (1 - Math.cos(ph))) / 2;
    s.hist.push([s.t, s.vol]);
    if (s.hist.length > 1200) s.hist.shift();
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f8f4f2');
    const k = ((s.vol ?? FRC) - FRC) / 3000, cx = W * 0.22, cy = H * 0.48;
    // thân + phổi + cơ hoành
    ctx.fillStyle = '#f3dccf'; ctx.beginPath(); ctx.roundRect(cx - 120, cy - 150, 240, 300, 60); ctx.fill();
    ctx.strokeStyle = '#c08a7a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy - 170); ctx.lineTo(cx, cy - 70); ctx.stroke();
    [-1, 1].forEach((sg) => {
      ctx.fillStyle = '#e88f9c'; ctx.beginPath(); ctx.ellipse(cx + sg * 50, cy - 10, 42 + 22 * k, 80 + 30 * k, sg * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b5566a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - 70); ctx.lineTo(cx + sg * 40, cy - 40); ctx.lineTo(cx + sg * 55, cy + 10); ctx.stroke();
    });
    const dy = cy + 80 + 30 * k;
    ctx.strokeStyle = '#a0522d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 110, cy + 90); ctx.quadraticCurveTo(cx, dy - 40 + 50 * k, cx + 110, cy + 90); ctx.stroke();
    D.text(ctx, pick({ en: 'diaphragm', vi: 'cơ hoành' }), cx, cy + 120, { align: 'center', size: 11, color: '#7a3e1f', weight: 700 });
    const inh = Math.sin((2 * Math.PI * p.f * s.t) / 60) > 0;
    D.text(ctx, inh ? pick({ en: 'breathing in', vi: 'hít vào' }) : pick({ en: 'breathing out', vi: 'thở ra' }), cx, cy - 190, { align: 'center', weight: 800, color: inh ? '#2f7bc8' : '#c0302a' });
    // đồ thị hô hấp (phế dung kí)
    const gx = W * 0.44, gw = W - gx - 30;
    const t0 = Math.max(0, s.t - 20);
    D.plot(ctx, gx + 40, 40, gw - 52, H * 0.38, {
      xMax: 20, yMin: 2000, yMax: 5600, xLabel: 't (s)', yLabel: 'V (mL)', title: pick({ en: 'Lung volume', vi: 'Thể tích phổi' }),
      series: [{ pts: s.hist.filter(([t]) => t >= t0).map(([t, v]) => [t - t0, v]), color: '#e05a6e', width: 2.4 }],
    });
    // nhu cầu và cung cấp O₂
    const need = NEED[p.act], sup = o2Supply(p.f, p.vt);
    D.text(ctx, `${pick(ACT[p.act])}: ${pick({ en: 'oxygen needed vs supplied', vi: 'O₂ cần và O₂ được cung cấp' })}`, gx, H * 0.62, { weight: 800, size: 12 });
    D.bars(ctx, gx, H * 0.65, gw, H * 0.28, [
      { label: pick({ en: 'needed', vi: 'cần (mL/phút)' }), value: need, color: '#9aa4b5' },
      { label: pick({ en: 'supplied', vi: 'cung cấp (mL/phút)' }), value: sup, color: sup >= need ? '#1f8a4c' : '#c0302a' },
    ], Math.max(need, sup, 500) * 1.15, '');
  },

  readouts: (_s, p) => [
    { label: { en: 'Pulmonary ventilation f·V_T', vi: 'Thông khí phổi f·V_T' }, value: minuteVent(p.f, p.vt), unit: 'L/min', d: 1 },
    { label: { en: 'Alveolar ventilation f·(V_T − 150)', vi: 'Thông khí phế nang f·(V_T − 150)' }, value: alvVent(p.f, p.vt), unit: 'L/min', d: 1 },
    { label: { en: 'O₂ supplied', vi: 'O₂ được cung cấp' }, value: o2Supply(p.f, p.vt), unit: 'mL/min', d: 0 },
    { label: { en: 'O₂ needed', vi: 'O₂ cơ thể cần' }, value: NEED[p.act], unit: 'mL/min', d: 0 },
  ],

  describe(_s, p) {
    const need = NEED[p.act], sup = o2Supply(p.f, p.vt), dead = (DEAD / p.vt) * 100;
    if (sup < need) return { en: `Not enough oxygen: ${num(sup, 0, 'en')} of ${num(need, 0, 'en')} mL/min. Breathe deeper (larger V_T) or faster. ${num(dead, 0, 'en')} % of each breath stays in the airways (dead space).`, vi: `Chưa đủ O₂: ${num(sup, 0, 'vi')}/${num(need, 0, 'vi')} mL/phút. Cần thở sâu hơn (tăng V_T) hoặc nhanh hơn. ${num(dead, 0, 'vi')} % mỗi nhịp thở nằm lại ở đường dẫn khí (khoảng chết).` };
    return { en: `Enough oxygen (${num(sup, 0, 'en')} ≥ ${num(need, 0, 'en')} mL/min). Only air reaching the alveoli exchanges gases, so deep breaths waste less air in the dead space.`, vi: `Đủ O₂ (${num(sup, 0, 'vi')} ≥ ${num(need, 0, 'vi')} mL/phút). Chỉ khí tới phế nang mới trao đổi được, nên thở sâu ít lãng phí khí ở khoảng chết hơn.` };
  },

  ideas: [
    { en: 'Breathing in: the diaphragm contracts and flattens, the chest gets bigger, air flows into the lungs.', vi: 'Hít vào: cơ hoành co, hạ xuống, lồng ngực mở rộng, không khí đi vào phổi.' },
    { en: 'Gas exchange happens in the alveoli by diffusion: O₂ into the blood, CO₂ out.', vi: 'Trao đổi khí diễn ra ở phế nang theo cơ chế khuếch tán: O₂ vào máu, CO₂ ra ngoài.' },
    { en: 'Pulmonary ventilation = f × V_T; about 150 mL of each breath stays in the airways (dead space).', vi: 'Thông khí phổi = f × V_T; khoảng 150 mL mỗi nhịp thở nằm lại ở đường dẫn khí (khoảng chết).' },
    { en: 'During exercise, breathing becomes faster and deeper to meet the higher O₂ demand.', vi: 'Khi vận động, nhịp thở nhanh và sâu hơn để đáp ứng nhu cầu O₂ tăng cao.' },
  ],
  vocab: [
    { en: 'lungs', ipa: '/lʌŋz/', vi: 'phổi', ex: { en: 'The lungs take in oxygen.', vi: 'Phổi lấy oxygen vào cơ thể.' } },
    { en: 'alveolus (alveoli)', ipa: '/ælˈviː.ə.ləs/', vi: 'phế nang', ex: { en: 'Gas exchange takes place in the alveoli.', vi: 'Trao đổi khí diễn ra ở phế nang.' } },
    { en: 'diaphragm', ipa: '/ˈdaɪ.ə.fræm/', vi: 'cơ hoành', ex: { en: 'The diaphragm contracts when we breathe in.', vi: 'Cơ hoành co khi ta hít vào.' } },
    { en: 'tidal volume', ipa: '/ˈtaɪ.dəl ˌvɒl.juːm/', vi: 'thể tích khí lưu thông', ex: { en: 'The tidal volume at rest is about 500 mL.', vi: 'Khi nghỉ, thể tích khí lưu thông khoảng 500 mL.' } },
    { en: 'ventilation', ipa: '/ˌven.tɪˈleɪ.ʃən/', vi: 'sự thông khí', ex: { en: 'Ventilation increases during exercise.', vi: 'Thông khí tăng khi vận động.' } },
    { en: 'gas exchange', ipa: '/ˈɡæs ɪksˌtʃeɪndʒ/', vi: 'trao đổi khí', ex: { en: 'Gas exchange happens by diffusion.', vi: 'Trao đổi khí diễn ra nhờ khuếch tán.' } },
  ],
  quiz: [
    {
      q: { en: 'f = 15 breaths/min, V_T = 500 mL. Pulmonary ventilation is…', vi: 'f = 15 lần/phút, V_T = 500 mL. Thông khí phổi bằng…' },
      options: [{ en: '7.5 L/min', vi: '7,5 L/phút' }, { en: '30 L/min', vi: '30 L/phút' }, { en: '0.75 L/min', vi: '0,75 L/phút' }],
      answer: 0, explain: { en: '15 × 0.5 L = 7.5 L/min.', vi: '15 × 0,5 L = 7,5 L/phút.' },
    },
    {
      q: { en: 'Same ventilation: fast-shallow or slow-deep breathing gives more alveolar ventilation?', vi: 'Cùng thông khí phổi: thở nhanh nông hay chậm sâu cho thông khí phế nang lớn hơn?' },
      options: [{ en: 'Slow and deep', vi: 'Thở chậm và sâu' }, { en: 'Fast and shallow', vi: 'Thở nhanh và nông' }, { en: 'They are equal', vi: 'Như nhau' }],
      answer: 0, explain: { en: 'Each breath loses 150 mL to the dead space; fewer, deeper breaths lose less.', vi: 'Mỗi nhịp mất 150 mL ở khoảng chết; ít nhịp mà sâu thì mất ít hơn.' },
    },
    {
      q: { en: 'When we breathe in, the diaphragm…', vi: 'Khi hít vào, cơ hoành…' },
      options: [{ en: 'contracts and moves down', vi: 'co và hạ xuống' }, { en: 'relaxes and moves up', vi: 'dãn và nâng lên' }, { en: 'does not move', vi: 'không thay đổi' }],
      answer: 0,
    },
  ],
};
export default sim;
