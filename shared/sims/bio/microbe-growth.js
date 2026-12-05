/* Sinh trưởng của quần thể vi khuẩn trong nuôi cấy không liên tục (Bài 21).
   Pha tiềm phát (lag) → pha luỹ thừa: N = N₀·2ⁿ, n = t/g (g: thời gian thế hệ) → pha cân bằng (hết dinh dưỡng, N ≈ N_max)
   → pha suy vong (tế bào chết dần, giảm theo hàm mũ). Thời gian: 1 giây chạy = 20 phút nuôi cấy. */
import { draw as D, num, pick, n } from '../../engine/core';

const MIN_PER_S = 20, LAG = 60, STAT = 240, DEATH = 0.004; // phút, phút, 1/phút
export const NMAX = { low: 1e7, mid: 1e8, high: 1e9 };
const T_END = 24 * 60;
/** Số tế bào (tế bào/mL) sau t phút. */
export function cells(t, N0, g, nmax) {
  if (t <= LAG) return N0;
  const tLog = LAG + g * Math.log2(nmax / N0); // thời điểm đạt N_max
  if (t <= tLog) return N0 * Math.pow(2, (t - LAG) / g);
  if (t <= tLog + STAT) return nmax;
  return nmax * Math.exp(-DEATH * (t - tLog - STAT));
}
export function phase(t, N0, g, nmax) {
  const tLog = LAG + g * Math.log2(nmax / N0);
  return t <= LAG ? 0 : t <= tLog ? 1 : t <= tLog + STAT ? 2 : 3;
}
export const PH = [
  { vi: 'Pha tiềm phát', en: 'Lag phase', d: { vi: 'Vi khuẩn thích nghi với môi trường, tổng hợp enzyme; số lượng chưa tăng.', en: 'Bacteria adapt and make enzymes; numbers do not increase yet.' } },
  { vi: 'Pha luỹ thừa', en: 'Log (exponential) phase', d: { vi: 'Vi khuẩn phân chia mạnh, số lượng tăng gấp đôi sau mỗi thế hệ.', en: 'Bacteria divide fast; the number doubles every generation.' } },
  { vi: 'Pha cân bằng', en: 'Stationary phase', d: { vi: 'Dinh dưỡng cạn dần, chất thải tích luỹ: số tế bào sinh ra bằng số tế bào chết.', en: 'Nutrients run low and waste builds up: births equal deaths.' } },
  { vi: 'Pha suy vong', en: 'Death phase', d: { vi: 'Dinh dưỡng cạn kiệt, chất độc tích luỹ: số tế bào chết nhiều hơn số sinh ra.', en: 'Nutrients are exhausted and toxins build up: more cells die than are made.' } },
];

const sim = {
  id: 'microbe-growth',
  subject: 'biology',
  grade: 10,
  topic: 'bio-microbe',
  thumbT: 40,
  title: { en: 'Growth of a bacterial population', vi: 'Sinh trưởng của quần thể vi khuẩn' },
  summary: {
    en: 'Grow bacteria in a closed flask. See the four growth phases and calculate N = N₀·2ⁿ.',
    vi: 'Nuôi vi khuẩn trong bình kín (nuôi cấy không liên tục). Quan sát bốn pha sinh trưởng và tính N = N₀·2ⁿ.',
  },
  controls: [
    { type: 'slider', key: 'N0', label: { en: 'Starting number N₀', vi: 'Số tế bào ban đầu N₀' }, min: 100, max: 10000, step: 100, value: 1000, unit: '/mL', reset: true },
    { type: 'slider', key: 'g', label: { en: 'Generation time g', vi: 'Thời gian thế hệ g' }, min: 20, max: 60, step: 5, value: 30, unit: 'min', reset: true },
    { type: 'choice', key: 'food', label: { en: 'Nutrients in the flask', vi: 'Lượng dinh dưỡng' }, value: 'mid', reset: true, options: [
      { value: 'low', label: { en: 'Little', vi: 'Ít' } }, { value: 'mid', label: { en: 'Medium', vi: 'Vừa' } }, { value: 'high', label: { en: 'Plenty', vi: 'Nhiều' } },
    ] },
  ],
  hint: { en: 'E. coli at 37 °C has g ≈ 20 min. Compare g = 20 and g = 60: when is the stationary phase reached?', vi: 'E. coli ở 37 °C có g ≈ 20 phút. So sánh g = 20 và g = 60: khi nào đạt pha cân bằng?' },

  init(p) { return { t: 0, hist: [[0, Math.log10(p.N0)]] }; },
  step(s, dt, p) {
    s.t = Math.min(T_END, s.t + dt * MIN_PER_S);
    const last = s.hist[s.hist.length - 1];
    if (!last || s.t - last[0] >= 5) s.hist.push([s.t, Math.log10(cells(s.t, p.N0, p.g, NMAX[p.food]))]);
  },
  done: (s) => s.t >= T_END,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f9f4');
    const N = cells(s.t, p.N0, p.g, NMAX[p.food]), ph = phase(s.t, p.N0, p.g, NMAX[p.food]);
    // bình nuôi cấy: độ đục theo log N
    const fx = 110, base = H - 70, r = Math.min(90, H * 0.22), turb = Math.max(0, (Math.log10(N) - 2) / 7);
    ctx.fillStyle = `rgba(${230 - turb * 60},${220 - turb * 50},${150 - turb * 40},${0.35 + 0.6 * turb})`;
    ctx.beginPath(); ctx.moveTo(fx - 16, base - r * 2.1); ctx.lineTo(fx + 16, base - r * 2.1); ctx.lineTo(fx + 16, base - r * 1.2); ctx.lineTo(fx + r, base); ctx.lineTo(fx - r, base); ctx.lineTo(fx - 16, base - r * 1.2); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillRect(fx - r, base - r * 1.15, 2 * r, r * 1.15); ctx.restore();
    ctx.strokeStyle = '#7f8796'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e9e2cf'; ctx.fillRect(fx - 20, base - r * 2.1 - 14, 40, 14); // nút bông
    D.text(ctx, `${pick({ en: 'time', vi: 'thời gian' })}: ${n(s.t / 60, 1)} h`, fx, base + 18, { align: 'center', weight: 700 });
    D.text(ctx, `N ≈ ${N.toExponential(1).replace('e+', '·10^')}`, fx, base + 38, { align: 'center', size: 12, color: '#4b5470' });
    // đồ thị log N theo thời gian, có dải màu từng pha
    const gx = 260, gw = W - gx - 30, gh = H - 120;
    if (gw > 180) {
      const tLog = LAG + p.g * Math.log2(NMAX[p.food] / p.N0), edges = [0, LAG, tLog, tLog + STAT, T_END].map((t) => Math.min(t, T_END) / 60);
      const cols = ['#eef3fb', '#e7f6ec', '#fff5dc', '#fbe9e7'];
      const X = (h) => gx + 40 + (h / 24) * (gw - 52);
      D.plot(ctx, gx + 40, 50, gw - 52, gh, {
        xMax: 24, yMin: 2, yMax: 10, xLabel: 't (h)', yLabel: 'log N', title: '',
        series: [{ pts: s.hist.map(([t, y]) => [t / 60, y]), color: '#2e7d4a', width: 2.6 }], marker: [s.t / 60, Math.log10(N)],
      });
      /* tô màu từng pha lên trên đồ thị bằng chế độ trộn "multiply": nền trắng nhận màu, đường dữ liệu vẫn rõ */
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      edges.slice(0, 4).forEach((e, k) => { ctx.fillStyle = cols[k]; ctx.fillRect(X(e), 50, Math.max(0, X(edges[k + 1]) - X(e)), gh); });
      ctx.restore();
      edges.slice(0, 4).forEach((e, k) => { if (X(edges[k + 1]) - X(e) > 46) D.text(ctx, pick(PH[k]).replace(/^Pha /, ''), (X(e) + X(edges[k + 1])) / 2, 64, { align: 'center', size: 10, weight: 700, color: '#4b5470' }); });
    }
    D.text(ctx, pick(PH[ph]), W - 30, 22, { weight: 800, size: 14, color: '#1d3a5f', align: 'right' });
  },

  readouts: (s, p) => {
    const ph = phase(s.t, p.N0, p.g, NMAX[p.food]), gens = Math.max(0, (Math.min(s.t, LAG + p.g * Math.log2(NMAX[p.food] / p.N0)) - LAG) / p.g);
    return [
      { label: { en: 'Phase', vi: 'Pha' }, value: pick(PH[ph]), unit: '' },
      { label: { en: 'Time', vi: 'Thời gian' }, value: s.t / 60, unit: 'h', d: 1 },
      { label: { en: 'Generations so far n', vi: 'Số thế hệ n' }, value: gens, unit: '', d: 1 },
      { label: { en: 'Cells N', vi: 'Số tế bào N' }, value: cells(s.t, p.N0, p.g, NMAX[p.food]).toExponential(2).replace('e+', '·10^'), unit: pick({ en: 'cells/mL', vi: 'tế bào/mL' }) },
    ];
  },

  describe(s, p) {
    const ph = phase(s.t, p.N0, p.g, NMAX[p.food]);
    return { en: `${PH[ph].en}: ${PH[ph].d.en}`, vi: `${PH[ph].vi}: ${PH[ph].d.vi}` };
  },

  ideas: [
    { en: 'In a closed (batch) culture, a bacterial population goes through 4 phases: lag, log, stationary, death.', vi: 'Trong nuôi cấy không liên tục, quần thể vi khuẩn trải qua 4 pha: tiềm phát, luỹ thừa, cân bằng, suy vong.' },
    { en: 'Generation time g: the time for the population to double.', vi: 'Thời gian thế hệ g: thời gian để số tế bào tăng gấp đôi.' },
    { en: 'In the log phase: N = N₀·2ⁿ, with n = t/g generations.', vi: 'Ở pha luỹ thừa: N = N₀·2ⁿ, với n = t/g là số thế hệ.' },
    { en: 'Continuous culture (adding nutrients, removing waste) keeps bacteria in the log phase – used in industry.', vi: 'Nuôi cấy liên tục (bổ sung dinh dưỡng, lấy bớt chất thải) giữ vi khuẩn ở pha luỹ thừa – ứng dụng trong sản xuất.' },
  ],
  vocab: [
    { en: 'bacteria', ipa: '/bækˈtɪə.ri.ə/', vi: 'vi khuẩn', ex: { en: 'Bacteria divide by binary fission.', vi: 'Vi khuẩn sinh sản bằng phân đôi.' } },
    { en: 'population', ipa: '/ˌpɒp.jəˈleɪ.ʃən/', vi: 'quần thể', ex: { en: 'The population doubles every 20 minutes.', vi: 'Quần thể tăng gấp đôi sau mỗi 20 phút.' } },
    { en: 'generation time', ipa: '/ˌdʒen.əˈreɪ.ʃən taɪm/', vi: 'thời gian thế hệ', ex: { en: 'The generation time of E. coli is about 20 minutes.', vi: 'Thời gian thế hệ của E. coli khoảng 20 phút.' } },
    { en: 'exponential', ipa: '/ˌek.spəˈnen.ʃəl/', vi: 'luỹ thừa (hàm mũ)', ex: { en: 'Growth is exponential in the log phase.', vi: 'Ở pha luỹ thừa, số tế bào tăng theo hàm mũ.' } },
    { en: 'culture', ipa: '/ˈkʌl.tʃər/', vi: 'môi trường nuôi cấy', ex: { en: 'A batch culture is not refreshed.', vi: 'Nuôi cấy không liên tục không được bổ sung dinh dưỡng.' } },
    { en: 'binary fission', ipa: '/ˌbaɪ.nər.i ˈfɪʃ.ən/', vi: 'phân đôi', ex: { en: 'One cell splits into two by binary fission.', vi: 'Một tế bào phân đôi thành hai.' } },
  ],
  quiz: [
    {
      q: { en: '100 bacteria with g = 20 min grow for 2 hours in the log phase. How many are there?', vi: '100 vi khuẩn có g = 20 phút, sinh trưởng 2 giờ ở pha luỹ thừa. Số vi khuẩn thu được là…' },
      options: [{ en: '600', vi: '600' }, { en: '6 400', vi: '6 400' }, { en: '1 200', vi: '1 200' }],
      answer: 1, explain: { en: 'n = 120/20 = 6; N = 100 × 2⁶ = 6 400.', vi: 'n = 120/20 = 6; N = 100 × 2⁶ = 6 400.' },
    },
    {
      q: { en: 'In which phase is the number of new cells equal to the number of dying cells?', vi: 'Pha nào có số tế bào sinh ra bằng số tế bào chết đi?' },
      options: [{ en: 'Stationary phase', vi: 'Pha cân bằng' }, { en: 'Lag phase', vi: 'Pha tiềm phát' }, { en: 'Log phase', vi: 'Pha luỹ thừa' }],
      answer: 0,
    },
    {
      q: { en: 'Why does the number not increase in the lag phase?', vi: 'Vì sao ở pha tiềm phát số lượng tế bào chưa tăng?' },
      options: [{ en: 'Bacteria are adapting and making enzymes', vi: 'Vi khuẩn đang thích nghi, tổng hợp enzyme' }, { en: 'All bacteria are dead', vi: 'Vi khuẩn đã chết hết' }, { en: 'There are no nutrients', vi: 'Không có dinh dưỡng' }],
      answer: 0,
    },
  ],
};
export default sim;
