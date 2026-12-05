/* Chu kì tế bào và nguyên phân (Bài 16, 18). Bộ NST 2n chọn được (4, 6, 8).
   Kì trung gian (pha S nhân đôi DNA) → kì đầu → kì giữa → kì sau → kì cuối (phân chia tế bào chất): 1 tế bào 2n → 2 tế bào 2n.
   Sau k lần nguyên phân: 2^k tế bào con; môi trường cung cấp 2n·(2^k − 1) NST đơn. */
import { draw as D, num, pick, n } from '../../engine/core';
import { MOM, DAD, LEN, chromosome, spindle, cellOutline, countTable } from './chromo';

export const PHASES = [
  { vi: 'Kì trung gian', en: 'Interphase', dur: 3.5, d: { vi: 'Tế bào lớn lên; pha S: DNA nhân đôi, mỗi NST thành NST kép gồm 2 crômatit.', en: 'The cell grows; S phase: DNA replicates, each chromosome becomes double (2 chromatids).' } },
  { vi: 'Kì đầu', en: 'Prophase', dur: 3, d: { vi: 'NST kép co xoắn, hiện rõ; màng nhân tiêu biến; thoi phân bào hình thành.', en: 'Double chromosomes condense; the nuclear envelope breaks down; the spindle forms.' } },
  { vi: 'Kì giữa', en: 'Metaphase', dur: 3, d: { vi: 'Các NST kép co xoắn cực đại, xếp thành một hàng ở mặt phẳng xích đạo.', en: 'Fully condensed double chromosomes line up in one row at the equator.' } },
  { vi: 'Kì sau', en: 'Anaphase', dur: 3, d: { vi: 'Hai crômatit của mỗi NST kép tách nhau thành 2 NST đơn, đi về hai cực tế bào.', en: 'The two chromatids of each chromosome separate and move to opposite poles.' } },
  { vi: 'Kì cuối', en: 'Telophase', dur: 5, d: { vi: 'NST dãn xoắn, màng nhân xuất hiện; tế bào chất phân chia tạo 2 tế bào con giống hệt tế bào mẹ.', en: 'Chromosomes uncoil, nuclei re-form; the cytoplasm divides into two identical daughter cells.' } },
];
const TOTAL = PHASES.reduce((a, p) => a + p.dur, 0);
export function phaseAt(t) {
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) { if (t < acc + PHASES[i].dur) return { i, u: (t - acc) / PHASES[i].dur }; acc += PHASES[i].dur; }
  return { i: PHASES.length - 1, u: 1 };
}
/** Số NST đơn, NST kép, crômatit, tâm động trong MỘT tế bào ở từng kì (bộ 2n). */
export const counts = (n2) => [
  [0, n2, 2 * n2, n2], [0, n2, 2 * n2, n2], [0, n2, 2 * n2, n2], [2 * n2, 0, 0, 2 * n2], [n2, 0, 0, n2],
];

const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

const sim = {
  id: 'mitosis',
  subject: 'biology',
  grade: 10,
  topic: 'bio-division',
  thumbT: 9,
  title: { en: 'The cell cycle and mitosis', vi: 'Chu kì tế bào và nguyên phân' },
  summary: {
    en: 'Follow a cell through interphase and the four phases of mitosis. Count chromosomes, chromatids and centromeres at each stage.',
    vi: 'Theo dõi tế bào qua kì trung gian và bốn kì nguyên phân. Đếm số NST, crômatit, tâm động ở từng kì.',
  },
  runLabel: { en: 'Divide', vi: 'Phân bào' },
  controls: [
    { type: 'choice', key: 'n2', label: { en: 'Chromosome number 2n', vi: 'Bộ NST 2n' }, value: 4, reset: true, options: [4, 6, 8].map((v) => ({ value: v, label: { en: `2n = ${v}`, vi: `2n = ${v}` } })) },
    { type: 'slider', key: 'k', label: { en: 'Number of divisions k (for counting)', vi: 'Số lần nguyên phân k (để tính)' }, min: 1, max: 6, step: 1, value: 3, unit: '' },
  ],
  hint: { en: 'Pause at each phase (speed ×0.25) and check the counts in the table.', vi: 'Dừng ở từng kì (tốc độ ×0,25) và đối chiếu số lượng trong bảng.' },

  init() { return { t: 0 }; },
  step(s, dt) { s.t = Math.min(TOTAL, s.t + dt); },
  done: (s) => s.t >= TOTAL,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f9f7f3');
    const { i, u } = phaseAt(s.t), npair = p.n2 / 2;
    const cx = W * 0.3, cy = H * 0.5, rx = Math.min(W * 0.25, 230), ry = Math.min(H * 0.36, 170), L = ry * 0.42;
    const chroms = []; for (let k = 0; k < npair; k++) { chroms.push({ c: MOM[k], len: LEN[k] * L, id: 2 * k }); chroms.push({ c: DAD[k], len: LEN[k] * L, id: 2 * k + 1 }); }
    const scatter = (c) => [cx + (rnd(c.id + 1) - 0.5) * rx * 0.75, cy + (rnd(c.id + 7) - 0.5) * ry * 0.75, (rnd(c.id + 3) - 0.5) * 2.4];
    const plateY = (j) => cy + (j - (chroms.length - 1) / 2) * Math.min(ry * 1.5 / chroms.length, 40);
    const poles = [[cx - rx * 0.85, cy], [cx + rx * 0.85, cy]];
    if (i < 4 || u < 0.75) cellOutline(ctx, cx, cy, rx, ry, i === 4 ? Math.min(1, u / 0.75) * 0.95 : 0);
    else { cellOutline(ctx, cx - rx * 0.5, cy, rx * 0.48, ry * 0.85); cellOutline(ctx, cx + rx * 0.5, cy, rx * 0.48, ry * 0.85); }
    if (i === 0) {
      ctx.save(); ctx.strokeStyle = '#a28bd8'; ctx.lineWidth = 2; ctx.fillStyle = '#efe9fb';
      ctx.beginPath(); ctx.arc(cx, cy, ry * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      chroms.forEach((c) => { ctx.strokeStyle = c.c + 'aa'; ctx.lineWidth = u > 0.5 ? 2.5 : 1.5; ctx.beginPath(); const [x0, y0] = scatter(c); for (let q = 0; q < 30; q++) ctx.lineTo(x0 * 0.6 + cx * 0.4 + Math.sin(q * 0.9 + c.id) * 14, y0 * 0.6 + cy * 0.4 + (q - 15) * 2.2); ctx.stroke(); });
      ctx.restore();
      if (u > 0.5) D.text(ctx, pick({ en: 'S phase: DNA replicating', vi: 'Pha S: DNA đang nhân đôi' }), cx, cy + ry + 22, { align: 'center', weight: 700, color: '#7b5cd6' });
    } else if (i === 1) {
      ctx.save(); ctx.globalAlpha = 1 - u; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#a28bd8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, ry * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = u; spindle(ctx, poles, [[cx, cy - ry * 0.4], [cx, cy + ry * 0.4]], 0.3); ctx.restore();
      chroms.forEach((c) => { const [x, y, r] = scatter(c); chromosome(ctx, x, y, c.len * (0.7 + 0.3 * u), c.c, 'X', r); });
    } else if (i === 2) {
      const e = Math.min(1, u * 2);
      spindle(ctx, poles, chroms.map((_, j) => [cx, plateY(j)]), 0.35);
      chroms.forEach((c, j) => { const [x0, y0, r0] = scatter(c); chromosome(ctx, x0 + (cx - x0) * e, y0 + (plateY(j) - y0) * e, c.len, c.c, 'X', r0 * (1 - e) + Math.PI / 2 * e); });
      D.dashed(ctx, cx, cy - ry * 0.85, cx, cy + ry * 0.85, '#c9a227', 1.2);
      D.text(ctx, pick({ en: 'equator', vi: 'mặt phẳng xích đạo' }), cx, cy - ry - 10, { align: 'center', size: 11, color: '#9a7a17', weight: 700 });
    } else if (i === 3) {
      const d = u * rx * 0.62;
      spindle(ctx, poles, chroms.flatMap((_, j) => [[cx - d, plateY(j)], [cx + d, plateY(j)]]), 0.3);
      chroms.forEach((c, j) => { chromosome(ctx, cx - d - c.len * 0.3, plateY(j), c.len, c.c, 'I', Math.PI / 2); chromosome(ctx, cx + d + c.len * 0.3, plateY(j), c.len, c.c, 'I', -Math.PI / 2); });
    } else {
      const split = u >= 0.75, d = rx * 0.62;
      [-1, 1].forEach((sg) => {
        const nx = split ? cx + sg * rx * 0.5 : cx + sg * d;
        ctx.save(); ctx.globalAlpha = Math.min(1, u * 2); ctx.strokeStyle = '#a28bd8'; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(239,233,251,.7)'; ctx.beginPath(); ctx.arc(nx, cy, ry * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        chroms.forEach((c, j) => chromosome(ctx, nx + (rnd(c.id + 11) - 0.5) * ry * 0.4, cy + (j - (chroms.length - 1) / 2) * Math.min(ry * 0.6 / chroms.length, 22), c.len * (1 - 0.35 * u), c.c, 'I', (rnd(c.id + 5) - 0.5) * 1.5));
      });
      if (split) D.text(ctx, pick({ en: '2 daughter cells, each 2n', vi: '2 tế bào con, mỗi tế bào 2n' }) + ` = ${p.n2}`, cx, cy + ry + 22, { align: 'center', weight: 800, color: '#1f6f3a' });
    }
    // tên kì + bảng đếm
    const x0 = W * 0.56, w = W - x0 - 16;
    D.text(ctx, `${i + 1}. ${pick(PHASES[i])}`, x0, 34, { weight: 800, size: 16, color: '#1d3a5f' });
    const rows = counts(p.n2).map((r, j) => [pick(PHASES[j]), ...r]);
    countTable(ctx, x0, 70, w, rows, i);
    D.text(ctx, pick({ en: 'per cell', vi: 'tính trong 1 tế bào' }), x0, 70 + 20 + 5 * 22, { size: 11, color: '#6b7280' });
    // tiến trình
    const by = H - 40; let acc = 0;
    PHASES.forEach((ph, j) => { const x = 30 + (acc / TOTAL) * (W - 60), w2 = (ph.dur / TOTAL) * (W - 60); ctx.fillStyle = j === i ? '#2f7bc8' : j < i ? '#a9c9ec' : '#e3e8f0'; ctx.fillRect(x, by, w2 - 2, 10); D.text(ctx, pick(ph), x + w2 / 2, by + 24, { align: 'center', size: 10, color: '#4b5470' }); acc += ph.dur; });
  },

  readouts: (s, p) => {
    const { i } = phaseAt(s.t), c = counts(p.n2)[i];
    return [
      { label: { en: 'Phase', vi: 'Kì' }, value: pick(PHASES[i]), unit: '' },
      { label: { en: 'Chromosomes in the cell', vi: 'Số NST trong tế bào' }, value: c[1] ? `${c[1]} ${pick({ en: 'double', vi: 'kép' })}` : `${c[0]} ${pick({ en: 'single', vi: 'đơn' })}`, unit: '' },
      { label: { en: 'Cells after k divisions (2^k)', vi: 'Số tế bào sau k lần nguyên phân (2^k)' }, value: Math.pow(2, p.k), unit: '', d: 0 },
      { label: { en: 'Chromosomes supplied 2n(2^k − 1)', vi: 'NST môi trường cung cấp 2n(2^k − 1)' }, value: p.n2 * (Math.pow(2, p.k) - 1), unit: '', d: 0 },
    ];
  },

  describe(s, p) {
    const { i } = phaseAt(s.t);
    if (s.t >= TOTAL) return { en: `Done: one cell (2n = ${p.n2}) gave 2 identical daughter cells, each with 2n = ${p.n2} chromosomes.`, vi: `Kết thúc: từ 1 tế bào (2n = ${p.n2}) tạo ra 2 tế bào con giống hệt nhau, mỗi tế bào có 2n = ${p.n2} NST.` };
    return { en: `${PHASES[i].en}: ${PHASES[i].d.en}`, vi: `${PHASES[i].vi}: ${PHASES[i].d.vi}` };
  },

  ideas: [
    { en: 'The cell cycle: interphase (G1, S, G2) followed by division (mitosis + cytokinesis).', vi: 'Chu kì tế bào gồm kì trung gian (G1, S, G2) và quá trình phân bào (nguyên phân + phân chia tế bào chất).' },
    { en: 'Mitosis: 1 cell (2n) → 2 identical cells (2n). It allows growth, repair and asexual reproduction.', vi: 'Nguyên phân: 1 tế bào (2n) → 2 tế bào con giống nhau (2n). Giúp cơ thể lớn lên, tái sinh mô, sinh sản vô tính.' },
    { en: 'After k divisions: 2^k cells; the environment supplies 2n·(2^k − 1) chromosomes.', vi: 'Sau k lần nguyên phân: 2^k tế bào con; môi trường cung cấp 2n·(2^k − 1) NST đơn.' },
    { en: 'Uncontrolled cell division can lead to cancer.', vi: 'Phân bào mất kiểm soát có thể dẫn tới ung thư.' },
  ],
  vocab: [
    { en: 'mitosis', ipa: '/maɪˈtəʊ.sɪs/', vi: 'nguyên phân', ex: { en: 'Skin cells divide by mitosis.', vi: 'Tế bào da phân chia bằng nguyên phân.' } },
    { en: 'chromosome', ipa: '/ˈkrəʊ.mə.səʊm/', vi: 'nhiễm sắc thể (NST)', ex: { en: 'Humans have 46 chromosomes.', vi: 'Người có 46 NST.' } },
    { en: 'chromatid', ipa: '/ˈkrəʊ.mə.tɪd/', vi: 'crômatit', ex: { en: 'A double chromosome has two chromatids.', vi: 'NST kép gồm hai crômatit.' } },
    { en: 'centromere', ipa: '/ˈsen.trə.mɪər/', vi: 'tâm động', ex: { en: 'Spindle fibres attach at the centromere.', vi: 'Sợi thoi đính vào tâm động.' } },
    { en: 'spindle', ipa: '/ˈspɪn.dəl/', vi: 'thoi phân bào', ex: { en: 'The spindle pulls chromatids apart.', vi: 'Thoi phân bào kéo các crômatit tách nhau.' } },
    { en: 'interphase', ipa: '/ˈɪn.tə.feɪz/', vi: 'kì trung gian', ex: { en: 'DNA is copied during interphase.', vi: 'DNA nhân đôi ở kì trung gian.' } },
    { en: 'daughter cell', ipa: '/ˈdɔː.tə sel/', vi: 'tế bào con', ex: { en: 'Mitosis makes two daughter cells.', vi: 'Nguyên phân tạo hai tế bào con.' } },
  ],
  quiz: [
    {
      q: { en: 'In which phase do chromosomes line up in one row at the equator?', vi: 'NST kép xếp thành một hàng ở mặt phẳng xích đạo vào kì nào?' },
      options: [{ en: 'Metaphase', vi: 'Kì giữa' }, { en: 'Anaphase', vi: 'Kì sau' }, { en: 'Prophase', vi: 'Kì đầu' }],
      answer: 0,
    },
    {
      q: { en: 'A cell with 2n = 8 is in anaphase of mitosis. How many single chromosomes does it have?', vi: 'Tế bào 2n = 8 đang ở kì sau nguyên phân. Có bao nhiêu NST đơn?' },
      options: [{ en: '8', vi: '8' }, { en: '16', vi: '16' }, { en: '4', vi: '4' }],
      answer: 1, explain: { en: 'In anaphase the 8 double chromosomes split into 16 single ones (4n).', vi: 'Ở kì sau, 8 NST kép tách thành 16 NST đơn (4n).' },
    },
    {
      q: { en: 'One cell divides by mitosis 3 times. How many cells are made?', vi: 'Một tế bào nguyên phân 3 lần liên tiếp tạo ra bao nhiêu tế bào con?' },
      options: [{ en: '6', vi: '6' }, { en: '8', vi: '8' }, { en: '3', vi: '3' }],
      answer: 1, explain: { en: '2³ = 8.', vi: '2³ = 8.' },
    },
  ],
};
export default sim;
