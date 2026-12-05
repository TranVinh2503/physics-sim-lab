/* Chu trình nhân lên của virus (phage) trong tế bào vi khuẩn (Bài 24): 5 giai đoạn
   hấp phụ → xâm nhập → sinh tổng hợp → lắp ráp → phóng thích (chu trình tan).
   Mỗi tế bào bị nhiễm giải phóng b virus mới; sau k vòng xâm nhiễm (mỗi virus nhiễm 1 tế bào mới) có V₀·bᵏ virus. */
import { draw as D, num, pick } from '../../engine/core';

export const STAGES = [
  { vi: 'Hấp phụ', en: 'Attachment', dur: 3, d: { vi: 'Gai/sợi đuôi của virus bám đặc hiệu vào thụ thể trên bề mặt tế bào chủ.', en: 'The virus tail fibres bind specifically to receptors on the host cell.' } },
  { vi: 'Xâm nhập', en: 'Penetration', dur: 3, d: { vi: 'Phage bơm vật chất di truyền (DNA) vào tế bào, vỏ capsid ở lại bên ngoài.', en: 'The phage injects its genetic material (DNA); the capsid stays outside.' } },
  { vi: 'Sinh tổng hợp', en: 'Biosynthesis', dur: 4, d: { vi: 'Virus dùng nguyên liệu và enzyme của tế bào chủ để tổng hợp DNA và protein của mình.', en: "The virus uses the host's materials and enzymes to make its own DNA and proteins." } },
  { vi: 'Lắp ráp', en: 'Assembly', dur: 3, d: { vi: 'Các thành phần (DNA, vỏ capsid, đuôi) lắp ráp thành virus hoàn chỉnh.', en: 'The parts (DNA, capsid, tail) assemble into complete viruses.' } },
  { vi: 'Phóng thích', en: 'Release', dur: 3, d: { vi: 'Tế bào chủ bị phá vỡ (tan), giải phóng hàng loạt virus mới đi xâm nhiễm tế bào khác.', en: 'The host cell bursts (lysis), releasing many new viruses that infect other cells.' } },
];
const TOTAL = STAGES.reduce((a, s) => a + s.dur, 0);
export function stageAt(t) {
  let acc = 0;
  for (let i = 0; i < STAGES.length; i++) { if (t < acc + STAGES[i].dur) return { i, u: (t - acc) / STAGES[i].dur }; acc += STAGES[i].dur; }
  return { i: STAGES.length - 1, u: 1 };
}

/** Phage: đầu lục giác (capsid), đuôi, sợi đuôi. */
function phage(ctx, x, y, s = 1, rot = 0, empty = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = empty ? '#cfd6e3' : '#6b5fb5'; ctx.strokeStyle = '#3f3685'; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; ctx.lineTo(Math.cos(a) * 10, -22 + Math.sin(a) * 10); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8f86c9'; ctx.fillRect(-2.5, -12, 5, 16);
  ctx.strokeStyle = '#3f3685'; ctx.lineWidth = 1.2;
  [-1, 1].forEach((sg) => { ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(sg * 8, 9); ctx.lineTo(sg * 10, 15); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(sg * 4, 12); ctx.stroke(); });
  ctx.restore();
}
const rnd = (i) => { const x = Math.sin(i * 78.233) * 43758.5453; return x - Math.floor(x); };

const sim = {
  id: 'virus',
  subject: 'biology',
  grade: 10,
  topic: 'bio-virus',
  thumbT: 11,
  title: { en: 'How a virus multiplies (phage)', vi: 'Quá trình nhân lên của virus (phage)' },
  summary: {
    en: 'Follow a bacteriophage through the five stages of multiplication, and see how fast viruses spread.',
    vi: 'Theo dõi phage qua 5 giai đoạn nhân lên trong tế bào vi khuẩn và xem virus lây lan nhanh như thế nào.',
  },
  runLabel: { en: 'Infect', vi: 'Xâm nhiễm' },
  controls: [
    { type: 'slider', key: 'b', label: { en: 'New viruses per cell (burst size)', vi: 'Số virus mới từ 1 tế bào' }, min: 20, max: 200, step: 10, value: 100, unit: '' },
    { type: 'slider', key: 'k', label: { en: 'Rounds of infection k', vi: 'Số vòng xâm nhiễm k' }, min: 1, max: 4, step: 1, value: 2, unit: '' },
  ],
  hint: { en: 'With 100 new viruses per cell, how many viruses are there after 3 rounds?', vi: 'Mỗi tế bào giải phóng 100 virus: sau 3 vòng xâm nhiễm có bao nhiêu virus?' },

  init() { return { t: 0 }; },
  step(s, dt) { s.t = Math.min(TOTAL, s.t + dt); },
  done: (s) => s.t >= TOTAL,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f8fb');
    const { i, u } = stageAt(s.t), cx = W * 0.32, cy = H * 0.56, rw = Math.min(W * 0.22, 200), rh = rw * 0.5;
    const burst = i === 4 && u > 0.25;
    // tế bào vi khuẩn
    if (!burst) {
      ctx.fillStyle = '#f3e3c2'; ctx.strokeStyle = '#b88a4a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - rw, cy - rh, 2 * rw, 2 * rh, rh); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a6d55'; ctx.lineWidth = 2; ctx.beginPath(); for (let q = 0; q <= 50; q++) ctx.lineTo(cx - rw * 0.5 + q * rw * 0.02, cy + Math.sin(q * 0.8) * 10); ctx.stroke(); // DNA vi khuẩn
    } else {
      ctx.strokeStyle = '#b88a4a'; ctx.lineWidth = 3;
      for (let q = 0; q < 8; q++) { const a = q * 0.8, d = u * 40; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (rw * 0.6 + d), cy + Math.sin(a) * (rh * 0.6 + d * 0.5), 22, a, a + 1.1); ctx.stroke(); }
    }
    const top = cy - rh;
    if (i === 0) phage(ctx, cx, top - 60 + u * 34, 1.6);
    if (i === 1) {
      phage(ctx, cx, top - 26, 1.6, 0, u > 0.6);
      ctx.strokeStyle = '#e2533f'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let q = 0; q <= 20 * u; q++) ctx.lineTo(cx + Math.sin(q) * 6, top + q * 2.5); ctx.stroke();
    }
    if (i >= 2 && !burst) phage(ctx, cx, top - 26, 1.6, 0, true);
    if (i === 2) {
      const nD = Math.floor(2 + u * 10), nC = Math.floor(u * 10);
      for (let q = 0; q < nD; q++) { ctx.strokeStyle = '#e2533f'; ctx.lineWidth = 2; ctx.beginPath(); const x0 = cx - rw * 0.7 + rnd(q) * rw * 1.4, y0 = cy - rh * 0.5 + rnd(q + 9) * rh; for (let z = 0; z < 8; z++) ctx.lineTo(x0 + z * 4, y0 + Math.sin(z + q) * 4); ctx.stroke(); }
      for (let q = 0; q < nC; q++) { ctx.fillStyle = '#9c92d6'; ctx.beginPath(); ctx.arc(cx - rw * 0.7 + rnd(q + 3) * rw * 1.4, cy - rh * 0.5 + rnd(q + 13) * rh, 5, 0, Math.PI * 2); ctx.fill(); }
    }
    if (i === 3 || (i === 4 && !burst)) { const m = i === 3 ? Math.floor(2 + u * 10) : 12; for (let q = 0; q < m; q++) phage(ctx, cx - rw * 0.75 + rnd(q + 21) * rw * 1.5, cy + 10 - rh * 0.4 + rnd(q + 31) * rh * 0.7, 0.55, rnd(q) * 6); }
    if (burst) for (let q = 0; q < 18; q++) { const a = rnd(q + 41) * Math.PI * 2, d = 40 + u * 130 * (0.5 + rnd(q + 51)); phage(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 0.6, a); }
    // tên giai đoạn + sơ đồ 5 bước
    const x0 = W * 0.62;
    D.text(ctx, `${i + 1}. ${pick(STAGES[i])}`, x0, 36, { weight: 800, size: 16, color: '#1d3a5f' });
    STAGES.forEach((st, j) => {
      const y = 76 + j * 34;
      ctx.fillStyle = j === i ? '#6b5fb5' : j < i ? '#c9c3ea' : '#e6e9f0'; ctx.beginPath(); ctx.roundRect(x0, y - 13, W - x0 - 24, 26, 8); ctx.fill();
      D.text(ctx, `${j + 1}. ${pick(st)}`, x0 + 12, y, { weight: 700, size: 12.5, color: j === i ? '#fff' : '#1d2433' });
    });
    D.text(ctx, `${pick({ en: 'After', vi: 'Sau' })} ${p.k} ${pick({ en: 'rounds', vi: 'vòng' })}: ${Math.pow(p.b, p.k).toLocaleString('vi-VN')} virus`, x0, 76 + 5 * 34 + 10, { weight: 800, color: '#c0302a' });
  },

  readouts: (s, p) => {
    const { i } = stageAt(s.t);
    return [
      { label: { en: 'Stage', vi: 'Giai đoạn' }, value: pick(STAGES[i]), unit: '' },
      { label: { en: 'New viruses from 1 cell', vi: 'Virus mới từ 1 tế bào' }, value: p.b, unit: '', d: 0 },
      { label: { en: 'Viruses after k rounds (bᵏ)', vi: 'Số virus sau k vòng (bᵏ)' }, value: Math.pow(p.b, p.k).toLocaleString('vi-VN'), unit: '' },
    ];
  },

  describe(s) {
    const { i } = stageAt(s.t);
    if (s.t >= TOTAL) return { en: 'The cell has burst and released new viruses. Each one can infect another bacterium: the number grows very fast.', vi: 'Tế bào đã bị phá vỡ, giải phóng các virus mới. Mỗi virus lại có thể xâm nhiễm một vi khuẩn khác: số lượng tăng rất nhanh.' };
    return { en: `${STAGES[i].en}: ${STAGES[i].d.en}`, vi: `${STAGES[i].vi}: ${STAGES[i].d.vi}` };
  },

  ideas: [
    { en: 'Viruses are not cells: they can only multiply inside a living host cell (obligate parasites).', vi: 'Virus chưa có cấu tạo tế bào, chỉ nhân lên được trong tế bào sống (kí sinh nội bào bắt buộc).' },
    { en: 'A virus has a nucleic acid core (DNA or RNA) inside a protein coat (capsid); some also have an envelope.', vi: 'Virus gồm lõi nucleic acid (DNA hoặc RNA) và vỏ protein (capsid); một số có thêm vỏ ngoài.' },
    { en: 'Five stages: attachment, penetration, biosynthesis, assembly, release.', vi: 'Năm giai đoạn: hấp phụ, xâm nhập, sinh tổng hợp, lắp ráp, phóng thích.' },
    { en: 'Attachment is specific: each virus infects only cells with the right receptors.', vi: 'Giai đoạn hấp phụ mang tính đặc hiệu: mỗi loại virus chỉ xâm nhiễm tế bào có thụ thể phù hợp.' },
  ],
  vocab: [
    { en: 'virus', ipa: '/ˈvaɪə.rəs/', vi: 'virus', ex: { en: 'A virus can only multiply inside a host cell.', vi: 'Virus chỉ nhân lên được trong tế bào chủ.' } },
    { en: 'bacteriophage', ipa: '/bækˈtɪə.ri.ə.feɪdʒ/', vi: 'thể thực khuẩn (phage)', ex: { en: 'A bacteriophage infects bacteria.', vi: 'Phage xâm nhiễm vi khuẩn.' } },
    { en: 'host cell', ipa: '/ˈhəʊst sel/', vi: 'tế bào chủ', ex: { en: 'The virus uses the host cell to make copies.', vi: 'Virus dùng tế bào chủ để tạo bản sao.' } },
    { en: 'capsid', ipa: '/ˈkæp.sɪd/', vi: 'vỏ capsid', ex: { en: 'The capsid is made of protein.', vi: 'Vỏ capsid được cấu tạo từ protein.' } },
    { en: 'replication', ipa: '/ˌrep.lɪˈkeɪ.ʃən/', vi: 'sự nhân lên', ex: { en: 'Viral replication kills the host cell.', vi: 'Sự nhân lên của virus làm chết tế bào chủ.' } },
    { en: 'receptor', ipa: '/rɪˈsep.tər/', vi: 'thụ thể', ex: { en: 'The virus binds to a receptor.', vi: 'Virus bám vào thụ thể.' } },
    { en: 'lysis', ipa: '/ˈlaɪ.sɪs/', vi: 'sự tan (phá vỡ tế bào)', ex: { en: 'Lysis releases new viruses.', vi: 'Tế bào tan, giải phóng virus mới.' } },
  ],
  quiz: [
    {
      q: { en: 'Put the stages in order.', vi: 'Thứ tự đúng các giai đoạn nhân lên của virus là…' },
      options: [{ en: 'Attachment → penetration → biosynthesis → assembly → release', vi: 'Hấp phụ → xâm nhập → sinh tổng hợp → lắp ráp → phóng thích' }, { en: 'Penetration → attachment → assembly → biosynthesis → release', vi: 'Xâm nhập → hấp phụ → lắp ráp → sinh tổng hợp → phóng thích' }, { en: 'Attachment → biosynthesis → penetration → release → assembly', vi: 'Hấp phụ → sinh tổng hợp → xâm nhập → phóng thích → lắp ráp' }],
      answer: 0,
    },
    {
      q: { en: 'Why can a virus not multiply on its own in a nutrient broth?', vi: 'Vì sao virus không thể tự nhân lên trong môi trường dinh dưỡng nhân tạo?' },
      options: [{ en: 'It has no cell machinery of its own', vi: 'Vì virus không có bộ máy tổng hợp riêng (chưa có cấu tạo tế bào)' }, { en: 'It needs light', vi: 'Vì virus cần ánh sáng' }, { en: 'It is too big', vi: 'Vì virus quá lớn' }],
      answer: 0,
    },
    {
      q: { en: 'Each infected cell releases 100 phages. One phage starts. After 2 rounds there are…', vi: 'Mỗi tế bào bị nhiễm giải phóng 100 phage. Bắt đầu với 1 phage, sau 2 vòng xâm nhiễm có…' },
      options: [{ en: '200 phages', vi: '200 phage' }, { en: '10 000 phages', vi: '10 000 phage' }, { en: '100 phages', vi: '100 phage' }],
      answer: 1, explain: { en: '100² = 10 000.', vi: '100² = 10 000.' },
    },
  ],
};
export default sim;
