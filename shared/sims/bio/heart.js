/* Tim và chu kì tim (Sinh học 11 – Bài 10, 11).
   Chu kì tim T = 60/HR (s). Ở 75 nhịp/phút: nhĩ co 0,1 s – thất co 0,3 s – dãn chung 0,4 s (SGK).
   Khi nhịp tim tăng, pha co gần như giữ nguyên, pha dãn chung bị rút ngắn (mô hình: co = 0,1 + 0,3 s × hệ số nhỏ dần).
   Lưu lượng tim CO = HR × SV. */
import { draw as D, num, pick, n } from '../../engine/core';

/** Thời gian các pha (s): [nhĩ co, thất co, dãn chung]. */
export function phases(hr) {
  const T = 60 / hr, k = T >= 0.8 ? 1 : Math.max(0.6, 0.5 + (0.5 * T) / 0.8); // nhịp nhanh: pha co rút ngắn nhẹ
  const a = 0.1 * k, v = 0.3 * k;
  return [a, v, Math.max(T - a - v, 0.05)];
}
export const output = (hr, sv) => (hr * sv) / 1000; // L/phút

function ecg(u) { // u ∈ [0,1) trong một chu kì: P (nhĩ co), QRS (thất co), T
  const g = (c, w, h) => h * Math.exp(-Math.pow((u - c) / w, 2));
  return g(0.06, 0.025, 0.15) - g(0.13, 0.008, 0.12) + g(0.15, 0.01, 1) - g(0.17, 0.008, 0.25) + g(0.4, 0.05, 0.3);
}

const sim = {
  id: 'heart',
  subject: 'biology',
  grade: 11,
  topic: 'bio-animal',
  thumbT: 1.6,
  title: { en: 'The heart and the cardiac cycle', vi: 'Tim và chu kì hoạt động của tim' },
  summary: {
    en: 'Watch the atria and ventricles contract in turn. Change the heart rate and stroke volume, and calculate the cardiac output.',
    vi: 'Quan sát tâm nhĩ, tâm thất lần lượt co bóp. Thay đổi nhịp tim và thể tích tâm thu, tính lưu lượng tim.',
  },
  controls: [
    { type: 'slider', key: 'hr', label: { en: 'Heart rate', vi: 'Nhịp tim' }, min: 40, max: 180, step: 5, value: 75, unit: '/min', reset: true },
    { type: 'slider', key: 'sv', label: { en: 'Stroke volume', vi: 'Thể tích tâm thu' }, min: 40, max: 130, step: 5, value: 70, unit: 'mL', reset: true },
  ],
  hint: { en: 'At 75 beats/min the cycle lasts 0.8 s. Raise the rate to 150: which phase gets shorter?', vi: 'Ở 75 nhịp/phút, một chu kì kéo dài 0,8 s. Tăng lên 150 nhịp/phút: pha nào bị rút ngắn?' },

  init() { return { t: 0, trace: [] }; },
  step(s, dt, p) {
    s.t += dt * 0.5; // chạy chậm ½ để dễ quan sát
    const T = 60 / p.hr, u = (s.t % T) / T;
    s.trace.push([s.t, ecg(u)]);
    if (s.trace.length > 900) s.trace.shift();
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#fbf5f4');
    const [a, v, r] = phases(p.hr), T = a + v + r, tau = s.t % T;
    const ph = tau < a ? 0 : tau < a + v ? 1 : 2;
    const atrC = ph === 0 ? Math.sin((tau / a) * Math.PI) : 0, venC = ph === 1 ? Math.sin(((tau - a) / v) * Math.PI) : 0;
    const cx = W * 0.24, cy = H * 0.5, S = Math.min(W * 0.0011, H * 0.0016); // tỉ lệ hình tim theo khung
    // tâm nhĩ (trên), tâm thất (dưới); trái giải phẫu = bên phải hình
    const chamber = (x, y, rx, ry, c, sq, label) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx * (1 - 0.18 * sq), ry * (1 - 0.18 * sq), 0, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, label, x, y, { align: 'center', size: 11, weight: 800, color: '#fff' });
    };
    chamber(cx - 48 * S, cy - 70 * S, 46 * S, 38 * S, '#5b7fd6', atrC, pick({ en: 'RA', vi: 'Nhĩ P' }));
    chamber(cx + 48 * S, cy - 70 * S, 46 * S, 38 * S, '#d9534f', atrC, pick({ en: 'LA', vi: 'Nhĩ T' }));
    chamber(cx - 46 * S, cy + 40 * S, 50 * S, 70 * S, '#4a6cc4', venC, pick({ en: 'RV', vi: 'Thất P' }));
    chamber(cx + 50 * S, cy + 40 * S, 56 * S, 76 * S, '#c43c38', venC, pick({ en: 'LV', vi: 'Thất T' }));
    // van nhĩ – thất: mở khi nhĩ co / dãn chung, đóng khi thất co
    ctx.strokeStyle = '#f5e6c8'; ctx.lineWidth = 4;
    [-1, 1].forEach((sg) => { const x = cx + sg * 48 * S, y = cy - 30 * S, open = ph !== 1; ctx.beginPath(); ctx.moveTo(x - 16 * S, y); ctx.lineTo(x - (open ? 6 : 0) * S, y + (open ? 14 : 0) * S); ctx.moveTo(x + 16 * S, y); ctx.lineTo(x + (open ? 6 : 0) * S, y + (open ? 14 : 0) * S); ctx.stroke(); });
    if (ph === 1) { D.arrow(ctx, cx + 50 * S, cy - 20 * S, cx + 70 * S, cy - 150 * S, '#c43c38', 4); D.arrow(ctx, cx - 46 * S, cy - 20 * S, cx - 70 * S, cy - 150 * S, '#4a6cc4', 4); }
    D.text(ctx, pick([{ en: 'Atria contract', vi: 'Tâm nhĩ co' }, { en: 'Ventricles contract', vi: 'Tâm thất co' }, { en: 'Whole heart relaxes', vi: 'Dãn chung' }][ph]), cx, cy + 150 * S, { align: 'center', weight: 800, color: '#7a2a2a' });
    // điện tâm đồ
    const gx = W * 0.5, gw = W - gx - 30, t0 = Math.max(0, s.t - 3);
    D.plot(ctx, gx + 40, 40, gw - 52, H * 0.3, { xMax: 3, yMin: -0.4, yMax: 1.1, xLabel: 't (s)', yLabel: 'ECG', title: pick({ en: 'Electrocardiogram', vi: 'Điện tâm đồ' }), series: [{ pts: s.trace.filter(([t]) => t >= t0).map(([t, y]) => [t - t0, y]), color: '#c43c38', width: 2 }] });
    // thanh thời gian các pha
    const by = H * 0.56, bw = gw - 10;
    D.text(ctx, `${pick({ en: 'One cycle', vi: 'Một chu kì' })}: ${n(T, 2)} s`, gx, by - 14, { weight: 800 });
    [[a, '#5b7fd6', { en: 'atria', vi: 'nhĩ co' }], [v, '#c43c38', { en: 'ventricles', vi: 'thất co' }], [r, '#9aa4b5', { en: 'relax', vi: 'dãn chung' }]].reduce((x, [d, c, l]) => {
      const w = (d / T) * bw; ctx.fillStyle = c; ctx.fillRect(x, by, w - 2, 22);
      if (w > 50) D.text(ctx, `${pick(l)} ${n(d, 2)} s`, x + w / 2, by + 11, { align: 'center', size: 11, weight: 700, color: '#fff' });
      return x + w;
    }, gx);
    ctx.fillStyle = '#1d2433'; ctx.fillRect(gx + (tau / T) * bw, by - 4, 2, 30);
    D.text(ctx, `${pick({ en: 'Cardiac output', vi: 'Lưu lượng tim' })} = ${p.hr} × ${p.sv} mL = ${n(output(p.hr, p.sv), 1)} L/${pick({ en: 'min', vi: 'phút' })}`, gx, by + 60, { weight: 800, color: '#1d3a5f' });
  },

  readouts: (_s, p) => {
    const [a, v, r] = phases(p.hr);
    return [
      { label: { en: 'Cycle length 60/HR', vi: 'Thời gian 1 chu kì 60/nhịp' }, value: 60 / p.hr, unit: 's', d: 2 },
      { label: { en: 'Atria / ventricles / relaxation', vi: 'Nhĩ co / thất co / dãn chung' }, value: `${n(a, 2)} / ${n(v, 2)} / ${n(r, 2)}`, unit: 's' },
      { label: { en: 'Cardiac output HR × SV', vi: 'Lưu lượng tim (nhịp × thể tích tâm thu)' }, value: output(p.hr, p.sv), unit: 'L/min', d: 1 },
    ];
  },

  describe(_s, p) {
    const [, , r] = phases(p.hr), co = output(p.hr, p.sv);
    if (p.hr >= 140) return { en: `At ${p.hr} beats/min the relaxation phase is only ${num(r, 2, 'en')} s: the ventricles have less time to fill. Cardiac output ${num(co, 1, 'en')} L/min.`, vi: `Ở ${p.hr} nhịp/phút, pha dãn chung chỉ còn ${num(r, 2, 'vi')} s: tâm thất có ít thời gian nhận máu. Lưu lượng tim ${num(co, 1, 'vi')} L/phút.` };
    return { en: `Atria contract, then ventricles, then the whole heart relaxes and fills. Cardiac output = ${p.hr} × ${p.sv} mL ≈ ${num(co, 1, 'en')} L/min.`, vi: `Tâm nhĩ co, rồi tâm thất co, sau đó cả tim dãn và nhận máu. Lưu lượng tim = ${p.hr} × ${p.sv} mL ≈ ${num(co, 1, 'vi')} L/phút.` };
  },

  ideas: [
    { en: 'The heart works automatically: impulses start in the sinoatrial node and spread through the heart.', vi: 'Tim hoạt động tự động: xung bắt nguồn từ nút xoang nhĩ rồi lan khắp tim.' },
    { en: 'A cardiac cycle: atria contract → ventricles contract → whole heart relaxes (0.1 + 0.3 + 0.4 s at 75 beats/min).', vi: 'Chu kì tim: nhĩ co → thất co → dãn chung (0,1 + 0,3 + 0,4 s khi nhịp tim 75 lần/phút).' },
    { en: 'Valves stop blood flowing backwards: AV valves close when the ventricles contract.', vi: 'Van tim giúp máu chảy theo một chiều: van nhĩ – thất đóng khi tâm thất co.' },
    { en: 'Cardiac output = heart rate × stroke volume; it rises during exercise.', vi: 'Lưu lượng tim = nhịp tim × thể tích tâm thu; tăng khi vận động.' },
  ],
  vocab: [
    { en: 'heart', ipa: '/hɑːt/', vi: 'tim', ex: { en: 'The heart pumps blood.', vi: 'Tim bơm máu đi khắp cơ thể.' } },
    { en: 'atrium (atria)', ipa: '/ˈeɪ.tri.əm/', vi: 'tâm nhĩ', ex: { en: 'Blood enters the atria first.', vi: 'Máu đổ vào tâm nhĩ trước.' } },
    { en: 'ventricle', ipa: '/ˈven.trɪ.kəl/', vi: 'tâm thất', ex: { en: 'The left ventricle pumps blood to the body.', vi: 'Tâm thất trái bơm máu đi nuôi cơ thể.' } },
    { en: 'heart rate', ipa: '/ˈhɑːt reɪt/', vi: 'nhịp tim', ex: { en: 'A normal heart rate is about 75 beats per minute.', vi: 'Nhịp tim bình thường khoảng 75 lần/phút.' } },
    { en: 'cardiac cycle', ipa: '/ˈkɑː.di.æk ˌsaɪ.kəl/', vi: 'chu kì tim', ex: { en: 'One cardiac cycle lasts 0.8 s.', vi: 'Một chu kì tim kéo dài 0,8 s.' } },
    { en: 'valve', ipa: '/vælv/', vi: 'van tim', ex: { en: 'Valves prevent backflow of blood.', vi: 'Van tim ngăn máu chảy ngược.' } },
  ],
  quiz: [
    {
      q: { en: 'A heart beats 60 times per minute. One cardiac cycle lasts…', vi: 'Tim đập 60 lần/phút. Một chu kì tim kéo dài…' },
      options: [{ en: '1 s', vi: '1 s' }, { en: '0.8 s', vi: '0,8 s' }, { en: '0.6 s', vi: '0,6 s' }],
      answer: 0,
    },
    {
      q: { en: 'HR = 80 beats/min, stroke volume = 70 mL. Cardiac output is…', vi: 'Nhịp tim 80 lần/phút, thể tích tâm thu 70 mL. Lưu lượng tim bằng…' },
      options: [{ en: '5.6 L/min', vi: '5,6 L/phút' }, { en: '150 mL/min', vi: '150 mL/phút' }, { en: '56 L/min', vi: '56 L/phút' }],
      answer: 0, explain: { en: '80 × 70 = 5 600 mL = 5.6 L/min.', vi: '80 × 70 = 5 600 mL = 5,6 L/phút.' },
    },
    {
      q: { en: 'Why can the heart work all life without getting tired?', vi: 'Vì sao tim hoạt động suốt đời mà không mỏi?' },
      options: [{ en: 'Its rest time in each cycle is longer than its work time', vi: 'Thời gian nghỉ trong mỗi chu kì dài hơn thời gian làm việc' }, { en: 'It never contracts', vi: 'Tim không bao giờ co' }, { en: 'It uses no energy', vi: 'Tim không dùng năng lượng' }],
      answer: 0,
    },
  ],
};
export default sim;
