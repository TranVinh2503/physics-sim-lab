/* Cân bằng nội môi – điều hoà đường huyết (Sinh học 11 – Bài 13).
   Sau bữa ăn, glucose hấp thụ vào máu → đường huyết tăng → tuyến tuỵ tiết insulin → tế bào lấy glucose, gan dự trữ glycogen.
   Khi đường huyết thấp → glucagon → gan phân giải glycogen thành glucose. Tiểu đường type 1: không tiết insulin;
   type 2: tế bào kém nhạy insulin. Đơn vị mmol/L; bình thường lúc đói khoảng 3,9–5,6 (mô hình minh hoạ). */
import { draw as D, num, pick } from '../../engine/core';

export const MEAL = { none: 0, small: 40, big: 100 }; // g tinh bột
export const COND = {
  normal: { vi: 'Người bình thường', en: 'Healthy person', beta: 1, sens: 1 },
  t1: { vi: 'Tiểu đường type 1', en: 'Type 1 diabetes', beta: 0, sens: 1 },
  t2: { vi: 'Tiểu đường type 2', en: 'Type 2 diabetes', beta: 0.7, sens: 0.15 },
};
/** Mô phỏng 6 giờ (bước 1 phút): trả về [phút, glucose, insulin, glucagon].
 *  dG/dt = hấp thụ − 0,015·G (mô không phụ thuộc insulin) − 0,01·I·độ nhạy·G (tế bào nhận glucose nhờ insulin)
 *          + max(0, 0,15 − 0,1·I) (gan giải phóng, bị insulin kìm) + 0,04·glucagon − vận động.
 *  Insulin tiến tới 0,5·(G − 4) (khi tuyến tuỵ còn tiết). Lúc đói, người bình thường cân bằng quanh 5 mmol/L. */
export function simulate(meal, cond, exercise) {
  const c = COND[cond], carbs = MEAL[meal], out = [];
  let G = cond === 'normal' ? 5 : cond === 't1' ? 9 : 6.5, I = c.beta * 0.5 * Math.max(0, G - 4);
  for (let t = 0; t <= 360; t++) {
    const absorb = t >= 30 && t < 150 ? (carbs / 120) * Math.sin(((t - 30) / 120) * Math.PI) * (Math.PI / 2) : 0; // g/phút, ăn lúc 30 phút
    I += (c.beta * 0.5 * Math.max(0, G - 4) - I) * 0.04;
    const glucagon = Math.max(0, 4.5 - G) * 1.2;
    const ex = exercise && t >= 120 && t < 180 ? 0.008 * G : 0;
    G += absorb * 0.15 - 0.015 * G - 0.01 * I * c.sens * G + Math.max(0, 0.15 - 0.1 * I) + 0.04 * glucagon - ex;
    G = Math.max(2.5, G);
    out.push([t, G, I, glucagon]);
  }
  return out;
}

const sim = {
  id: 'glucose',
  subject: 'biology',
  grade: 11,
  topic: 'bio-animal',
  thumbT: 40,
  title: { en: 'Homeostasis: blood glucose control', vi: 'Cân bằng nội môi: điều hoà đường huyết' },
  summary: {
    en: 'Eat a meal and watch insulin and glucagon keep blood glucose steady. What goes wrong in diabetes?',
    vi: 'Sau bữa ăn, insulin và glucagon giữ đường huyết ổn định như thế nào? Điều gì xảy ra ở người bị tiểu đường?',
  },
  controls: [
    { type: 'choice', key: 'meal', label: { en: 'Meal at 30 min', vi: 'Bữa ăn (phút thứ 30)' }, value: 'big', reset: true, options: [
      { value: 'none', label: { en: 'No meal (fasting)', vi: 'Không ăn (nhịn đói)' } }, { value: 'small', label: { en: 'Small meal', vi: 'Bữa nhỏ' } }, { value: 'big', label: { en: 'Big starchy meal', vi: 'Bữa nhiều tinh bột' } },
    ] },
    { type: 'choice', key: 'cond', label: { en: 'Person', vi: 'Người' }, value: 'normal', reset: true, options: Object.entries(COND).map(([value, c]) => ({ value, label: { vi: c.vi, en: c.en } })) },
    { type: 'check', key: 'ex', label: { en: 'Exercise 2–3 h after starting', vi: 'Vận động từ giờ thứ 2 đến giờ thứ 3' }, value: false, reset: true },
  ],
  hint: { en: 'Compare the three people after the same big meal. Then try exercise for type 2 diabetes.', vi: 'So sánh ba người sau cùng một bữa nhiều tinh bột. Rồi thử cho người tiểu đường type 2 vận động.' },

  init(p) { return { t: 0, data: simulate(p.meal, p.cond, p.ex) }; },
  step(s, dt) { s.t = Math.min(360, s.t + dt * 5); }, // 1 giây chạy = 5 phút
  done: (s) => s.t >= 360,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f9f6f2');
    const shown = s.data.filter(([t]) => t <= s.t), cur = shown[shown.length - 1] || s.data[0];
    const gx = 70, gw = W - gx - 220, gh = H * 0.6;
    D.plot(ctx, gx, 50, gw, gh, {
      xMax: 6, yMin: 2, yMax: 16, xLabel: pick({ en: 't (h)', vi: 't (giờ)' }), yLabel: 'mmol/L', title: pick({ en: 'Blood glucose', vi: 'Đường huyết' }),
      series: [
        { pts: [[0, 3.9], [6, 3.9]], color: 'rgba(31,138,76,.35)', width: 1 }, { pts: [[0, 7.8], [6, 7.8]], color: 'rgba(31,138,76,.35)', width: 1 },
        { pts: shown.map(([t, G]) => [t / 60, G]), color: '#c0302a', width: 2.8 },
      ],
      marker: [cur[0] / 60, cur[1]],
    });
    D.text(ctx, pick({ en: 'normal range', vi: 'khoảng bình thường' }), gx + 6, 50 + gh * (1 - (5.8 - 2) / 14), { size: 11, color: '#1f8a4c', weight: 700 });
    D.plot(ctx, gx, 50 + gh + 60, gw, H - gh - 150, {
      xMax: 6, yMax: 6, xLabel: '', yLabel: pick({ en: 'hormone', vi: 'hormone' }), title: pick({ en: 'blue: insulin · orange: glucagon', vi: 'xanh: insulin · cam: glucagon' }),
      series: [{ pts: shown.map(([t, , I]) => [t / 60, I]), color: '#2f7bc8', width: 2.2 }, { pts: shown.map(([t, , , Gn]) => [t / 60, Gn]), color: '#e98b3a', width: 2.2 }],
    });
    // tuỵ, gan, tế bào
    const x0 = W - 190, G = cur[1];
    D.text(ctx, pick(COND[p.cond]), x0, 40, { weight: 800, size: 13 });
    D.text(ctx, `${num(G, 1, 'vi')} mmol/L`, x0, 74, { weight: 900, size: 22, color: G > 7.8 ? '#c0302a' : G < 3.9 ? '#e98b3a' : '#1f8a4c' });
    const st = G > 11 ? { en: 'very high (hyperglycaemia)', vi: 'rất cao (tăng đường huyết)' } : G > 7.8 ? { en: 'high', vi: 'cao' } : G < 3.9 ? { en: 'low (hypoglycaemia)', vi: 'thấp (hạ đường huyết)' } : { en: 'normal', vi: 'bình thường' };
    D.text(ctx, pick(st), x0, 100, { weight: 700, color: '#4b5470' });
    D.text(ctx, `🫘 ${pick({ en: 'pancreas', vi: 'tuyến tuỵ' })}: ${cur[2] > 0.3 ? pick({ en: 'releasing insulin', vi: 'tiết insulin' }) : cur[3] > 0.2 ? pick({ en: 'releasing glucagon', vi: 'tiết glucagon' }) : pick({ en: 'resting', vi: 'nghỉ' })}`, x0, 140, { size: 12 });
    D.text(ctx, `🟤 ${pick({ en: 'liver', vi: 'gan' })}: ${cur[2] > 0.3 ? pick({ en: 'stores glycogen', vi: 'dự trữ glycogen' }) : cur[3] > 0.2 ? pick({ en: 'releases glucose', vi: 'giải phóng glucose' }) : '—'}`, x0, 164, { size: 12 });
  },

  readouts: (s) => {
    const cur = s.data.filter(([t]) => t <= s.t).pop() || s.data[0], peak = Math.max(...s.data.map(([, G]) => G));
    return [
      { label: { en: 'Blood glucose now', vi: 'Đường huyết hiện tại' }, value: cur[1], unit: 'mmol/L', d: 1 },
      { label: { en: 'Highest value', vi: 'Giá trị cao nhất' }, value: peak, unit: 'mmol/L', d: 1 },
      { label: { en: 'Insulin (relative)', vi: 'Insulin (tương đối)' }, value: cur[2], unit: '', d: 1 },
      { label: { en: 'Glucagon (relative)', vi: 'Glucagon (tương đối)' }, value: cur[3], unit: '', d: 1 },
    ];
  },

  describe(s, p) {
    const cur = s.data.filter(([t]) => t <= s.t).pop() || s.data[0], G = cur[1];
    if (p.cond === 't1' && G > 8) return { en: 'Type 1 diabetes: the pancreas makes no insulin, so glucose cannot enter cells and stays very high. Insulin injections are needed.', vi: 'Tiểu đường type 1: tuyến tuỵ không tiết insulin, glucose không vào được tế bào nên đường huyết rất cao. Cần tiêm insulin.' };
    if (p.cond === 't2' && G > 7.8) return { en: 'Type 2 diabetes: insulin is made but cells respond poorly, so glucose falls slowly. Diet and exercise help.', vi: 'Tiểu đường type 2: có insulin nhưng tế bào kém nhạy với insulin nên đường huyết giảm chậm. Ăn uống hợp lí và vận động giúp cải thiện.' };
    if (G > 6.5) return { en: 'After the meal glucose rises: the pancreas releases insulin, cells take up glucose and the liver stores it as glycogen.', vi: 'Sau ăn, đường huyết tăng: tuyến tuỵ tiết insulin, tế bào nhận glucose, gan chuyển glucose thành glycogen dự trữ.' };
    if (G < 4.5) return { en: 'Glucose is getting low: the pancreas releases glucagon and the liver breaks down glycogen into glucose.', vi: 'Đường huyết giảm: tuyến tuỵ tiết glucagon, gan phân giải glycogen thành glucose đưa vào máu.' };
    return { en: 'Blood glucose is kept in the normal range by negative feedback.', vi: 'Đường huyết được duy trì trong khoảng bình thường nhờ cơ chế điều hoà ngược (liên hệ ngược).' };
  },

  ideas: [
    { en: 'Homeostasis keeps the internal environment (glucose, temperature, pH…) stable.', vi: 'Cân bằng nội môi là duy trì sự ổn định của môi trường trong cơ thể (đường huyết, nhiệt độ, pH…).' },
    { en: 'High glucose → insulin → cells take up glucose, liver makes glycogen → glucose falls.', vi: 'Đường huyết cao → insulin → tế bào nhận glucose, gan tổng hợp glycogen → đường huyết giảm.' },
    { en: 'Low glucose → glucagon → liver breaks down glycogen → glucose rises.', vi: 'Đường huyết thấp → glucagon → gan phân giải glycogen → đường huyết tăng.' },
    { en: 'Diabetes: type 1 (no insulin) and type 2 (cells resist insulin).', vi: 'Bệnh tiểu đường: type 1 (không tiết insulin) và type 2 (tế bào kém nhạy với insulin).' },
  ],
  vocab: [
    { en: 'homeostasis', ipa: '/ˌhəʊ.mi.əʊˈsteɪ.sɪs/', vi: 'cân bằng nội môi', ex: { en: 'Homeostasis keeps blood glucose steady.', vi: 'Cân bằng nội môi giữ đường huyết ổn định.' } },
    { en: 'insulin', ipa: '/ˈɪn.sjə.lɪn/', vi: 'insulin', ex: { en: 'Insulin lowers blood glucose.', vi: 'Insulin làm giảm đường huyết.' } },
    { en: 'glucagon', ipa: '/ˈɡluː.kə.ɡɒn/', vi: 'glucagon', ex: { en: 'Glucagon raises blood glucose.', vi: 'Glucagon làm tăng đường huyết.' } },
    { en: 'pancreas', ipa: '/ˈpæŋ.kri.əs/', vi: 'tuyến tuỵ', ex: { en: 'The pancreas makes insulin.', vi: 'Tuyến tuỵ tiết insulin.' } },
    { en: 'glycogen', ipa: '/ˈɡlaɪ.kə.dʒən/', vi: 'glycogen', ex: { en: 'The liver stores glycogen.', vi: 'Gan dự trữ glycogen.' } },
    { en: 'diabetes', ipa: '/ˌdaɪ.əˈbiː.tiːz/', vi: 'bệnh tiểu đường', ex: { en: 'Diabetes affects blood glucose control.', vi: 'Tiểu đường ảnh hưởng đến điều hoà đường huyết.' } },
    { en: 'negative feedback', ipa: '/ˌneɡ.ə.tɪv ˈfiːd.bæk/', vi: 'liên hệ ngược', ex: { en: 'Negative feedback restores the normal level.', vi: 'Liên hệ ngược đưa chỉ số về mức bình thường.' } },
  ],
  quiz: [
    {
      q: { en: 'After a meal, which hormone increases?', vi: 'Sau bữa ăn, hormone nào tăng?' },
      options: [{ en: 'Insulin', vi: 'Insulin' }, { en: 'Glucagon', vi: 'Glucagon' }, { en: 'Adrenaline', vi: 'Adrenaline' }],
      answer: 0,
    },
    {
      q: { en: 'In type 1 diabetes, blood glucose stays high because…', vi: 'Ở tiểu đường type 1, đường huyết luôn cao vì…' },
      options: [{ en: 'the pancreas makes no insulin', vi: 'tuyến tuỵ không tiết insulin' }, { en: 'the person eats too little', vi: 'ăn quá ít' }, { en: 'there is too much glucagon only', vi: 'chỉ vì quá nhiều glucagon' }],
      answer: 0,
    },
    {
      q: { en: 'When we are hungry, the liver…', vi: 'Khi đói lâu, gan…' },
      options: [{ en: 'breaks down glycogen into glucose', vi: 'phân giải glycogen thành glucose' }, { en: 'stores more glycogen', vi: 'dự trữ thêm glycogen' }, { en: 'makes insulin', vi: 'tiết insulin' }],
      answer: 0,
    },
  ],
};
export default sim;
