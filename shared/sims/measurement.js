/* Thực hành tính sai số phép đo (Bài 3, 6, 11): đo thời gian rơi của viên bi bằng đồng hồ bấm tay
   (sai số ngẫu nhiên lớn do phản xạ) hoặc cổng quang điện. Sai số tuyệt đối Δt = Δt_ngẫu nhiên + Δt_dụng cụ. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8;
const METHODS = {
  hand: { en: 'Hand stopwatch', vi: 'Đồng hồ bấm tay', sigma: 0.06, inst: 0.01 },
  gate: { en: 'Photogate timer', vi: 'Cổng quang điện', sigma: 0.002, inst: 0.001 },
};
let trials = [], trialKey = '';
/** Các lần đo đã ghi (để cảnh 3D hiện bảng kết quả). */
export const getTrials = () => trials;
export const METHOD_INFO = METHODS;

const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

export function errorStats(list, inst) {
  const k = list.length;
  if (!k) return { mean: NaN, dRand: NaN, dAbs: NaN, rel: NaN };
  const mean = list.reduce((a, b) => a + b, 0) / k;
  const dRand = list.reduce((a, b) => a + Math.abs(b - mean), 0) / k;
  const dAbs = dRand + inst;
  return { mean, dRand, dAbs, rel: (dAbs / mean) * 100 };
}

const sim = {
  id: 'measurement',
  thumbT: 0.25, // ảnh thu nhỏ dừng trước khi kết thúc để không ghi kết quả vào bảng
  grade: 10,
  topic: 'mech',
  title: { en: 'Measurement errors', vi: 'Sai số phép đo' },
  summary: {
    en: 'Time a falling ball many times with a stopwatch or a photogate. Calculate the mean, the absolute error and the relative error.',
    vi: 'Đo nhiều lần thời gian rơi của viên bi bằng đồng hồ bấm tay hoặc cổng quang điện. Tính giá trị trung bình, sai số tuyệt đối và sai số tỉ đối.',
  },
  autoplay: false,
  runLabel: { en: 'Measure', vi: 'Đo' },
  controls: [
    { type: 'slider', key: 'h', label: { en: 'Drop height h', vi: 'Độ cao thả h' }, min: 0.4, max: 2, step: 0.1, value: 0.8, unit: 'm', reset: true },
    { type: 'choice', key: 'method', label: { en: 'Instrument', vi: 'Dụng cụ đo' }, value: 'hand', reset: true, options: Object.entries(METHODS).map(([value, o]) => ({ value, label: { en: `${o.en} (±${o.inst} s)`, vi: `${o.vi} (±${String(o.inst).replace('.', ',')} s)` } })) },
  ],
  hint: { en: 'Press Measure 5–10 times, then read the error values below.', vi: 'Bấm Đo từ 5 đến 10 lần, rồi đọc các giá trị sai số bên dưới.' },

  init(p) {
    const key = `${p.h}|${p.method}`;
    if (key !== trialKey) { trials = []; trialKey = key; }
    return { t: 0, y: p.h, tTrue: Math.sqrt((2 * p.h) / G), landed: false, h: p.h, method: p.method };
  },
  done: (s) => s.landed,

  step(s, dt) {
    if (s.landed) return;
    s.t = Math.min(s.t + dt, s.tTrue);
    s.y = s.h - 0.5 * G * s.t * s.t;
    if (s.t >= s.tTrue) {
      s.landed = true; s.y = 0;
      const m = METHODS[s.method];
      const step = m.inst;
      trials.push(Math.round((s.tTrue + m.sigma * gauss()) / step) * step);
      if (trials.length > 12) trials.shift();
    }
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const top = 40, bottom = H - 50, sx = Math.min(W * 0.3, 220);
    const Y = (y) => bottom - (y / s.h) * (bottom - top);
    ctx.fillStyle = '#5b6478'; ctx.fillRect(sx - 60, top - 16, 120, 8);
    ctx.fillRect(sx - 64, top - 16, 6, bottom - top + 30);
    ctx.fillStyle = '#c9b48f'; ctx.fillRect(sx - 70, bottom + 12, 160, 10);
    if (s.method === 'gate') {
      [top + 8, bottom - 4].forEach((y) => { ctx.fillStyle = '#e0453a'; ctx.fillRect(sx - 28, y - 4, 8, 8); ctx.fillRect(sx + 20, y - 4, 8, 8); D.dashed(ctx, sx - 20, y, sx + 20, y, '#e0453a', 1, [2, 2]); });
    }
    ctx.fillStyle = '#2f5bea';
    ctx.beginPath(); ctx.arc(sx, Math.min(Y(s.y), bottom), 10, 0, Math.PI * 2); ctx.fill();
    D.text(ctx, `h = ${n(s.h, 2)} m`, sx + 40, (top + bottom) / 2, { weight: 700, color: '#4b5470' });
    D.text(ctx, pick(METHODS[s.method]), sx, H - 14, { align: 'center', weight: 700, color: '#4b5470', size: 12 });
    // bảng kết quả
    const tx = sx + 130, tw = W - tx - 20, row = 22;
    if (tw < 160) return;
    const dec = s.method === 'gate' ? 3 : 2;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#dfe4ee';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(tx, 24, tw, H - 48, 10) : ctx.rect(tx, 24, tw, H - 48); ctx.fill(); ctx.stroke();
    D.text(ctx, pick({ en: 'Trial', vi: 'Lần đo' }), tx + 16, 44, { weight: 700, size: 12, color: '#4b5470' });
    D.text(ctx, 't (s)', tx + tw * 0.45, 44, { weight: 700, size: 12, color: '#4b5470', align: 'center' });
    D.text(ctx, '|t − t̄| (s)', tx + tw * 0.8, 44, { weight: 700, size: 12, color: '#4b5470', align: 'center' });
    const st = errorStats(trials, METHODS[s.method].inst);
    trials.forEach((t, i) => {
      const y = 66 + i * row;
      if (y > H - 110) return;
      D.text(ctx, String(i + 1), tx + 16, y, { size: 12 });
      D.text(ctx, n(t, dec), tx + tw * 0.45, y, { size: 12, align: 'center' });
      D.text(ctx, n(Math.abs(t - st.mean), dec), tx + tw * 0.8, y, { size: 12, align: 'center', color: '#7a8299' });
    });
    if (trials.length) {
      const y = H - 62;
      D.text(ctx, `t̄ = ${n(st.mean, dec)} s   Δt = ${n(st.dAbs, dec)} s   δ = ${n(st.rel, 1)} %`, tx + 16, y, { weight: 700, color: '#1f8a4c', size: 13 });
      D.text(ctx, `t = ${n(st.mean, dec)} ± ${n(st.dAbs, dec)} s`, tx + 16, y + 22, { weight: 700, color: '#2f5bea', size: 13 });
    } else D.text(ctx, pick({ en: 'No measurements yet', vi: 'Chưa có lần đo nào' }), tx + 16, 70, { color: '#9aa3b5' });
  },

  readouts: (s) => {
    const st = errorStats(trials, METHODS[s.method].inst);
    const d = s.method === 'gate' ? 3 : 2;
    return [
      { label: { en: 'Number of trials', vi: 'Số lần đo' }, value: String(trials.length), unit: '' },
      { label: { en: 'Mean t̄', vi: 'Giá trị trung bình t̄' }, value: st.mean, unit: 's', d },
      { label: { en: 'Random error', vi: 'Sai số ngẫu nhiên' }, value: st.dRand, unit: 's', d },
      { label: { en: 'Absolute error Δt', vi: 'Sai số tuyệt đối Δt' }, value: st.dAbs, unit: 's', d },
      { label: { en: 'Relative error δ', vi: 'Sai số tỉ đối δ' }, value: st.rel, unit: '%', d: 1 },
      { label: { en: 'g from t̄: 2h/t̄²', vi: 'g tính từ t̄: 2h/t̄²' }, value: (2 * s.h) / (st.mean * st.mean), unit: 'm/s²' },
    ];
  },

  describe(s) {
    const e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    if (!trials.length) return { en: 'Press Measure to time the falling ball. One measurement is not enough: repeat it several times.', vi: 'Bấm Đo để đo thời gian rơi của viên bi. Một lần đo là chưa đủ: hãy đo lặp lại nhiều lần.' };
    const st = errorStats(trials, METHODS[s.method].inst);
    if (s.method === 'hand') return { en: `With a hand stopwatch, your reaction time causes a large random error: δ = ${e(st.rel, 1)} %. Try the photogate.`, vi: `Với đồng hồ bấm tay, thời gian phản xạ của tay gây sai số ngẫu nhiên lớn: δ = ${v(st.rel, 1)} %. Hãy thử cổng quang điện.` };
    return { en: `The photogate gives a much smaller error: δ = ${e(st.rel, 2)} %. Write the result as t = t̄ ± Δt.`, vi: `Cổng quang điện cho sai số nhỏ hơn nhiều: δ = ${v(st.rel, 2)} %. Viết kết quả dạng t = t̄ ± Δt.` };
  },

  ideas: [
    { en: 'Systematic errors come from the instrument; random errors change from one measurement to the next.', vi: 'Sai số hệ thống do dụng cụ đo; sai số ngẫu nhiên thay đổi theo từng lần đo.' },
    { en: 'Mean: t̄ = (t₁ + t₂ + … + tₙ)/n. Random error: Δt̄ = (|t₁ − t̄| + … + |tₙ − t̄|)/n.', vi: 'Giá trị trung bình: t̄ = (t₁ + t₂ + … + tₙ)/n. Sai số ngẫu nhiên: Δt̄ = (|t₁ − t̄| + … + |tₙ − t̄|)/n.' },
    { en: 'Absolute error: Δt = Δt̄ + Δt_instrument. Result: t = t̄ ± Δt.', vi: 'Sai số tuyệt đối: Δt = Δt̄ + Δt_dc. Kết quả: t = t̄ ± Δt.' },
    { en: 'Relative error: δ = Δt / t̄ × 100%. The smaller δ, the more precise the measurement.', vi: 'Sai số tỉ đối: δ = Δt / t̄ × 100%. δ càng nhỏ, phép đo càng chính xác.' },
  ],
  vocab: [
    { en: 'measurement', ipa: '/ˈmeʒ.ə.mənt/', vi: 'phép đo', ex: { en: 'We repeat the measurement five times.', vi: 'Chúng ta lặp lại phép đo năm lần.' } },
    { en: 'error', ipa: '/ˈer.ər/', vi: 'sai số', ex: { en: 'Every measurement has an error.', vi: 'Mọi phép đo đều có sai số.' } },
    { en: 'random error', ipa: '/ˌræn.dəm ˈer.ər/', vi: 'sai số ngẫu nhiên', ex: { en: 'Reaction time causes a random error.', vi: 'Thời gian phản xạ gây ra sai số ngẫu nhiên.' } },
    { en: 'systematic error', ipa: '/ˌsɪs.təˈmæt.ɪk ˈer.ər/', vi: 'sai số hệ thống', ex: { en: 'A badly set scale gives a systematic error.', vi: 'Cân chỉnh sai gây ra sai số hệ thống.' } },
    { en: 'mean value', ipa: '/ˌmiːn ˈvæl.juː/', vi: 'giá trị trung bình', ex: { en: 'The mean value is 0.40 seconds.', vi: 'Giá trị trung bình là 0,40 giây.' } },
    { en: 'relative error', ipa: '/ˌrel.ə.tɪv ˈer.ər/', vi: 'sai số tỉ đối', ex: { en: 'The relative error is less than 1 percent.', vi: 'Sai số tỉ đối nhỏ hơn 1 phần trăm.' } },
  ],
  quiz: [
    {
      q: { en: 'Three measurements: 0.40 s, 0.42 s, 0.38 s. The mean is…', vi: 'Ba lần đo: 0,40 s; 0,42 s; 0,38 s. Giá trị trung bình là…' },
      options: [{ en: '0.38 s', vi: '0,38 s' }, { en: '0.40 s', vi: '0,40 s' }, { en: '0.42 s', vi: '0,42 s' }, { en: '1.20 s', vi: '1,20 s' }],
      answer: 1, explain: { en: '(0.40 + 0.42 + 0.38)/3 = 0.40 s.', vi: '(0,40 + 0,42 + 0,38)/3 = 0,40 s.' },
    },
    {
      q: { en: 'Why is a photogate better than a hand stopwatch here?', vi: 'Vì sao ở đây dùng cổng quang điện tốt hơn đồng hồ bấm tay?' },
      options: [{ en: 'It removes the reaction time of the hand', vi: 'Loại bỏ thời gian phản xạ của tay' }, { en: 'It makes the ball fall faster', vi: 'Làm viên bi rơi nhanh hơn' }, { en: 'It has no error at all', vi: 'Hoàn toàn không có sai số' }],
      answer: 0, explain: { en: 'The random error from human reaction disappears, but there is still a small instrument error.', vi: 'Sai số ngẫu nhiên do phản xạ của người biến mất, nhưng vẫn còn sai số dụng cụ nhỏ.' },
    },
    {
      q: { en: 't̄ = 0.50 s and Δt = 0.02 s. The relative error is…', vi: 't̄ = 0,50 s và Δt = 0,02 s. Sai số tỉ đối là…' },
      options: [{ en: '0.04 %', vi: '0,04 %' }, { en: '2 %', vi: '2 %' }, { en: '4 %', vi: '4 %' }, { en: '25 %', vi: '25 %' }],
      answer: 2, explain: { en: 'δ = 0.02 / 0.50 × 100% = 4%.', vi: 'δ = 0,02 / 0,50 × 100% = 4%.' },
    },
  ],
  verify: [0.5, 0.8, 1.5].map((h) => ({
    quantity: { en: `True fall time used by the model, h = ${h} m`, vi: `Thời gian rơi thật trong mô hình, h = ${String(h).replace('.', ',')} m` },
    params: { h, method: 'gate' }, until: 'done', measure: (s) => s.t, expected: (p) => Math.sqrt((2 * p.h) / G), unit: 's', formula: 't = √(2h/g)',
  })),
};
export default sim;
