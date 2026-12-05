/* Giảm phân (Bài 17, 18). 1 tế bào 2n → 4 tế bào n.
   Giảm phân I: tiếp hợp và (có thể) trao đổi chéo ở kì đầu I; các cặp tương đồng xếp 2 hàng ở kì giữa I;
   mỗi NST kép của cặp về một cực (phân li độc lập, ngẫu nhiên) ở kì sau I → 2 tế bào n kép.
   Giảm phân II: như nguyên phân, crômatit tách nhau → 4 tế bào n đơn.
   Số loại giao tử tối đa (không trao đổi chéo) = 2^n. */
import { draw as D, num, pick } from '../../engine/core';
import { MOM, DAD, LEN, chromosome, spindle, cellOutline, countTable } from './chromo';

export const PHASES = [
  { vi: 'Kì trung gian', en: 'Interphase', dur: 2.5, d: { vi: 'DNA nhân đôi: mỗi NST thành NST kép.', en: 'DNA replicates: each chromosome becomes double.' } },
  { vi: 'Kì đầu I', en: 'Prophase I', dur: 4, d: { vi: 'Các NST tương đồng tiếp hợp thành từng cặp; có thể trao đổi chéo đoạn crômatit.', en: 'Homologous chromosomes pair up; crossing over may swap chromatid segments.' } },
  { vi: 'Kì giữa I', en: 'Metaphase I', dur: 3, d: { vi: 'Các cặp NST tương đồng xếp thành hai hàng ở mặt phẳng xích đạo.', en: 'Homologous pairs line up in two rows at the equator.' } },
  { vi: 'Kì sau I', en: 'Anaphase I', dur: 3, d: { vi: 'Mỗi NST kép trong cặp tương đồng đi về một cực (phân li độc lập, ngẫu nhiên).', en: 'Each double chromosome of a pair goes to one pole (independent, random assortment).' } },
  { vi: 'Kì cuối I', en: 'Telophase I', dur: 3, d: { vi: 'Tạo 2 tế bào con, mỗi tế bào có n NST kép.', en: 'Two cells form, each with n double chromosomes.' } },
  { vi: 'Kì giữa II', en: 'Metaphase II', dur: 3, d: { vi: 'Trong mỗi tế bào, n NST kép xếp một hàng ở mặt phẳng xích đạo.', en: 'In each cell, n double chromosomes line up in one row.' } },
  { vi: 'Kì sau II', en: 'Anaphase II', dur: 3, d: { vi: 'Hai crômatit tách nhau thành NST đơn, đi về hai cực.', en: 'Chromatids separate into single chromosomes and move to the poles.' } },
  { vi: 'Kì cuối II', en: 'Telophase II', dur: 3.5, d: { vi: 'Tạo 4 tế bào con, mỗi tế bào có n NST đơn (giao tử).', en: 'Four cells form, each with n single chromosomes (gametes).' } },
];
const TOTAL = PHASES.reduce((a, p) => a + p.dur, 0);
export function phaseAt(t) {
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) { if (t < acc + PHASES[i].dur) return { i, u: (t - acc) / PHASES[i].dur }; acc += PHASES[i].dur; }
  return { i: PHASES.length - 1, u: 1 };
}
/** Đếm trong một tế bào ở từng kì: [NST đơn, NST kép, crômatit, tâm động]. */
export const counts = (n2) => {
  const n = n2 / 2;
  return [[0, n2, 2 * n2, n2], [0, n2, 2 * n2, n2], [0, n2, 2 * n2, n2], [0, n2, 2 * n2, n2], [0, n, 2 * n, n], [0, n, 2 * n, n], [n2, 0, 0, n2], [n, 0, 0, n]];
};

const sim = {
  id: 'meiosis',
  subject: 'biology',
  grade: 10,
  topic: 'bio-division',
  thumbT: 12,
  title: { en: 'Meiosis: making gametes', vi: 'Giảm phân: hình thành giao tử' },
  summary: {
    en: 'Watch homologous chromosomes pair, cross over and separate. Why are the four gametes all different?',
    vi: 'Quan sát NST tương đồng tiếp hợp, trao đổi chéo và phân li. Vì sao bốn giao tử tạo ra đều khác nhau?',
  },
  runLabel: { en: 'Divide', vi: 'Phân bào' },
  controls: [
    { type: 'choice', key: 'n2', label: { en: 'Chromosome number 2n', vi: 'Bộ NST 2n' }, value: 4, reset: true, options: [4, 6, 8].map((v) => ({ value: v, label: { en: `2n = ${v}`, vi: `2n = ${v}` } })) },
    { type: 'check', key: 'cross', label: { en: 'Crossing over', vi: 'Có trao đổi chéo' }, value: true, reset: true },
  ],
  hint: { en: 'Press Reset several times: each time the pairs separate differently, giving different gametes.', vi: 'Bấm Làm lại nhiều lần: mỗi lần các cặp NST phân li khác nhau, tạo các giao tử khác nhau.' },

  init(p) {
    const n = p.n2 / 2;
    return { t: 0, flip: Array.from({ length: n }, () => Math.random() < 0.5) }; // cặp nào: mẹ về cực trái?
  },
  step(s, dt) { s.t = Math.min(TOTAL, s.t + dt); },
  done: (s) => s.t >= TOTAL,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f9f7f3');
    const { i, u } = phaseAt(s.t), n = p.n2 / 2;
    const cx = W * 0.3, cy = H * 0.47, rx = Math.min(W * 0.25, 230), ry = Math.min(H * 0.34, 165), L = ry * 0.4;
    /* crômatit của mỗi NST sau trao đổi chéo: crômatit trong (gần chiếc tương đồng) đổi đầu mút */
    const tipsOf = (k, mom) => (p.cross ? (mom ? [null, DAD[k]] : [MOM[k], null]) : []);
    const pairY = (k) => cy + (k - (n - 1) / 2) * Math.min((ry * 1.5) / n, 60);
    const poles = [[cx - rx * 0.85, cy], [cx + rx * 0.85, cy]];
    const side = (k, mom) => ((s.flip[k] ? mom : !mom) ? -1 : 1); // −1: cực trái
    if (i <= 3) cellOutline(ctx, cx, cy, rx, ry, i === 3 ? u * 0.25 : 0);
    if (i === 0) {
      ctx.save(); ctx.strokeStyle = '#a28bd8'; ctx.fillStyle = '#efe9fb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, ry * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      for (let k = 0; k < n; k++) [true, false].forEach((mom, m) => chromosome(ctx, cx + (m ? 30 : -30) + (k - (n - 1) / 2) * 22, cy + (k - (n - 1) / 2) * 30, LEN[k] * L * 0.6, mom ? MOM[k] : DAD[k], u > 0.5 ? 'X' : 'I', 0.3 * (m ? 1 : -1)));
    } else if (i === 1) {
      const pull = Math.min(1, u * 1.6);
      for (let k = 0; k < n; k++) {
        const y = cy + (k - (n - 1) / 2) * 60 * (1 - 0.3 * pull), gap = 34 - 22 * pull;
        chromosome(ctx, cx - gap / 2 + (k - 1) * 30, y, LEN[k] * L, MOM[k], 'X', 0.2, u > 0.55 ? tipsOf(k, true) : []);
        chromosome(ctx, cx + gap / 2 + (k - 1) * 30, y, LEN[k] * L, DAD[k], 'X', 0.2, u > 0.55 ? tipsOf(k, false) : []);
      }
      D.text(ctx, u > 0.55 && p.cross ? pick({ en: 'crossing over', vi: 'trao đổi chéo' }) : pick({ en: 'pairing (synapsis)', vi: 'tiếp hợp' }), cx, cy + ry + 20, { align: 'center', weight: 700, color: '#7b5cd6' });
    } else if (i === 2 || i === 3) {
      const d = i === 3 ? 18 + u * rx * 0.55 : 18;
      spindle(ctx, poles, Array.from({ length: n }, (_, k) => [[cx - d, pairY(k)], [cx + d, pairY(k)]]).flat(), 0.3);
      for (let k = 0; k < n; k++) [true, false].forEach((mom) => chromosome(ctx, cx + side(k, mom) * d, pairY(k), LEN[k] * L, mom ? MOM[k] : DAD[k], 'X', Math.PI / 2, tipsOf(k, mom)));
      if (i === 2) D.dashed(ctx, cx, cy - ry * 0.85, cx, cy + ry * 0.85, '#c9a227', 1.2);
    } else {
      /* sau giảm phân I: 2 tế bào (trái, phải); sau giảm phân II: 4 tế bào */
      const cells = i >= 7 && u > 0.5 ? 4 : 2, cw = cells === 2 ? rx * 0.48 : rx * 0.32;
      for (let c = 0; c < cells; c++) {
        const sd = cells === 2 ? (c ? 1 : -1) : (c < 2 ? -1 : 1), sub = cells === 4 ? (c % 2 ? 1 : -1) : 0;
        const ccx = cells === 2 ? cx + sd * rx * 0.55 : cx + (c - 1.5) * cw * 2.1, ccy = cy;
        cellOutline(ctx, ccx, ccy, cw, ry * (cells === 2 ? 0.8 : 0.55), i === 6 ? u * 0.4 : i === 7 && cells === 2 ? u * 0.9 : 0);
        for (let k = 0; k < n; k++) {
          const mom = s.flip[k] ? sd < 0 : sd > 0, col = mom ? MOM[k] : DAD[k], tips = tipsOf(k, mom), y = ccy + (k - (n - 1) / 2) * Math.min((ry * 1.1) / n, 40);
          if (i === 4 || i === 5) chromosome(ctx, ccx, y, LEN[k] * L * 0.9, col, 'X', i === 5 ? Math.PI / 2 : 0.3, tips);
          else if (i === 6 || (i === 7 && cells === 2)) { const d2 = (i === 6 ? u : 1) * cw * 0.55; chromosome(ctx, ccx - d2, y, LEN[k] * L * 0.9, col, 'I', Math.PI / 2, [tips[0]]); chromosome(ctx, ccx + d2, y, LEN[k] * L * 0.9, col, 'I', -Math.PI / 2, [tips[1]]); }
          else chromosome(ctx, ccx, y, LEN[k] * L * 0.75, col, 'I', 0.2, [tips[sub < 0 ? 0 : 1]]);
        }
      }
      if (cells === 4) D.text(ctx, pick({ en: '4 gametes, each n', vi: '4 giao tử, mỗi giao tử n' }) + ` = ${n}`, cx, cy + ry * 0.7 + 22, { align: 'center', weight: 800, color: '#1f6f3a' });
    }
    const x0 = W * 0.56, w = W - x0 - 16;
    D.text(ctx, pick(PHASES[i]), x0, 34, { weight: 800, size: 16, color: '#1d3a5f' });
    countTable(ctx, x0, 66, w, counts(p.n2).map((r, j) => [pick(PHASES[j]), ...r]), i);
    D.text(ctx, pick({ en: 'per cell', vi: 'tính trong 1 tế bào' }), x0, 66 + 20 + 8 * 22, { size: 11, color: '#6b7280' });
    const by = H - 40; let acc = 0;
    PHASES.forEach((ph, j) => { const x = 30 + (acc / TOTAL) * (W - 60), w2 = (ph.dur / TOTAL) * (W - 60); ctx.fillStyle = j === i ? '#2f7bc8' : j < i ? '#a9c9ec' : '#e3e8f0'; ctx.fillRect(x, by, w2 - 2, 10); acc += ph.dur; });
    D.text(ctx, pick({ en: 'Meiosis I', vi: 'Giảm phân I' }), 30, by + 24, { size: 10, color: '#4b5470', weight: 700 });
    D.text(ctx, pick({ en: 'Meiosis II', vi: 'Giảm phân II' }), W - 30, by + 24, { size: 10, color: '#4b5470', weight: 700, align: 'right' });
  },

  readouts: (s, p) => {
    const { i } = phaseAt(s.t), c = counts(p.n2)[i];
    return [
      { label: { en: 'Phase', vi: 'Kì' }, value: pick(PHASES[i]), unit: '' },
      { label: { en: 'Chromosomes in one cell', vi: 'Số NST trong 1 tế bào' }, value: c[1] ? `${c[1]} ${pick({ en: 'double', vi: 'kép' })}` : `${c[0]} ${pick({ en: 'single', vi: 'đơn' })}`, unit: '' },
      { label: { en: 'Gamete types (no crossing over) 2^n', vi: 'Số loại giao tử tối đa (không trao đổi chéo) 2^n' }, value: Math.pow(2, p.n2 / 2), unit: '', d: 0 },
    ];
  },

  describe(s, p) {
    const { i } = phaseAt(s.t);
    if (s.t >= TOTAL) return { en: `Done: one cell 2n = ${p.n2} made 4 cells with n = ${p.n2 / 2}. Random assortment${p.cross ? ' and crossing over' : ''} make the gametes different from each other.`, vi: `Kết thúc: từ 1 tế bào 2n = ${p.n2} tạo 4 tế bào n = ${p.n2 / 2}. Phân li ngẫu nhiên${p.cross ? ' và trao đổi chéo' : ''} làm các giao tử khác nhau.` };
    return { en: `${PHASES[i].en}: ${PHASES[i].d.en}`, vi: `${PHASES[i].vi}: ${PHASES[i].d.vi}` };
  },

  ideas: [
    { en: 'Meiosis: two divisions, one DNA replication → 4 cells with half the chromosome number (n).', vi: 'Giảm phân gồm 2 lần phân bào nhưng NST chỉ nhân đôi 1 lần → 4 tế bào có bộ NST giảm một nửa (n).' },
    { en: 'Crossing over and independent assortment create many genetic combinations in gametes.', vi: 'Trao đổi chéo và phân li độc lập tạo nhiều tổ hợp NST khác nhau ở giao tử: cơ sở của biến dị tổ hợp.' },
    { en: 'Fertilisation (n + n) restores the 2n number in the zygote.', vi: 'Thụ tinh (n + n) khôi phục bộ NST 2n ở hợp tử.' },
    { en: 'Without crossing over, a cell 2n can make up to 2^n kinds of gametes.', vi: 'Không có trao đổi chéo, cơ thể 2n tạo tối đa 2^n loại giao tử.' },
  ],
  vocab: [
    { en: 'meiosis', ipa: '/maɪˈəʊ.sɪs/', vi: 'giảm phân', ex: { en: 'Gametes are made by meiosis.', vi: 'Giao tử được tạo ra qua giảm phân.' } },
    { en: 'gamete', ipa: '/ˈɡæm.iːt/', vi: 'giao tử', ex: { en: 'Eggs and sperm are gametes.', vi: 'Trứng và tinh trùng là giao tử.' } },
    { en: 'homologous chromosomes', ipa: '/həˈmɒl.ə.ɡəs ˈkrəʊ.mə.səʊmz/', vi: 'NST tương đồng', ex: { en: 'Homologous chromosomes pair up in prophase I.', vi: 'Các NST tương đồng tiếp hợp ở kì đầu I.' } },
    { en: 'crossing over', ipa: '/ˌkrɒs.ɪŋ ˈəʊ.vər/', vi: 'trao đổi chéo', ex: { en: 'Crossing over swaps parts of chromatids.', vi: 'Trao đổi chéo hoán đổi các đoạn crômatit.' } },
    { en: 'haploid', ipa: '/ˈhæp.lɔɪd/', vi: 'đơn bội (n)', ex: { en: 'Gametes are haploid.', vi: 'Giao tử là tế bào đơn bội.' } },
    { en: 'diploid', ipa: '/ˈdɪp.lɔɪd/', vi: 'lưỡng bội (2n)', ex: { en: 'Body cells are diploid.', vi: 'Tế bào sinh dưỡng là lưỡng bội.' } },
    { en: 'fertilisation', ipa: '/ˌfɜː.tɪ.laɪˈzeɪ.ʃən/', vi: 'thụ tinh', ex: { en: 'Fertilisation forms a zygote.', vi: 'Thụ tinh tạo thành hợp tử.' } },
  ],
  quiz: [
    {
      q: { en: 'A cell with 2n = 8 undergoes meiosis. Each gamete has…', vi: 'Tế bào 2n = 8 giảm phân. Mỗi giao tử có…' },
      options: [{ en: '8 chromosomes', vi: '8 NST' }, { en: '4 chromosomes', vi: '4 NST' }, { en: '16 chromosomes', vi: '16 NST' }],
      answer: 1,
    },
    {
      q: { en: 'In which phase do homologous chromosomes separate?', vi: 'Các NST tương đồng phân li về hai cực ở kì nào?' },
      options: [{ en: 'Anaphase I', vi: 'Kì sau I' }, { en: 'Anaphase II', vi: 'Kì sau II' }, { en: 'Metaphase I', vi: 'Kì giữa I' }],
      answer: 0,
    },
    {
      q: { en: 'Without crossing over, how many kinds of gametes can a 2n = 6 cell make?', vi: 'Không có trao đổi chéo, cơ thể 2n = 6 tạo tối đa bao nhiêu loại giao tử?' },
      options: [{ en: '6', vi: '6' }, { en: '8', vi: '8' }, { en: '3', vi: '3' }],
      answer: 1, explain: { en: 'n = 3, so 2³ = 8.', vi: 'n = 3 nên 2³ = 8.' },
    },
  ],
};
export default sim;
