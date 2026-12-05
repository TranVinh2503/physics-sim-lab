/* Khám phá tế bào (Bài 7, 8, 9): tế bào nhân sơ (vi khuẩn), tế bào động vật, tế bào thực vật.
   Chọn loại tế bào và một bộ phận: hình làm nổi bộ phận đó, kèm chức năng; bộ phận không có ở loại tế bào này thì báo "không có". */
import { draw as D, pick } from '../../engine/core';

/** Bộ phận tế bào: tên, chức năng, có ở loại tế bào nào. */
export const PARTS = {
  membrane: { vi: 'Màng sinh chất', en: 'Cell membrane', in: ['bacteria', 'animal', 'plant'], color: '#e0864b',
    fn: { vi: 'Bao bọc tế bào, kiểm soát các chất đi vào và đi ra.', en: 'Surrounds the cell and controls what enters and leaves.' } },
  wall: { vi: 'Thành tế bào', en: 'Cell wall', in: ['bacteria', 'plant'], color: '#6a9a3a',
    fn: { vi: 'Giữ hình dạng và bảo vệ tế bào (vi khuẩn: peptidoglycan; thực vật: cellulose).', en: 'Keeps the shape and protects the cell (bacteria: peptidoglycan; plants: cellulose).' } },
  nucleus: { vi: 'Nhân / vùng nhân', en: 'Nucleus / nucleoid', in: ['bacteria', 'animal', 'plant'], color: '#7b5cd6',
    fn: { vi: 'Chứa vật chất di truyền (DNA), điều khiển hoạt động của tế bào. Tế bào nhân sơ chỉ có vùng nhân, không có màng nhân.', en: 'Holds the genetic material (DNA) and controls the cell. Prokaryotes only have a nucleoid, with no nuclear membrane.' } },
  ribosome: { vi: 'Ribosome', en: 'Ribosome', in: ['bacteria', 'animal', 'plant'], color: '#1d3a5f',
    fn: { vi: 'Nơi tổng hợp protein. Có ở mọi tế bào.', en: 'Makes proteins. Found in every cell.' } },
  mito: { vi: 'Ti thể', en: 'Mitochondrion', in: ['animal', 'plant'], color: '#e2533f',
    fn: { vi: 'Nơi diễn ra hô hấp tế bào, tạo ATP cung cấp năng lượng.', en: 'Site of cellular respiration; makes ATP to supply energy.' } },
  chloro: { vi: 'Lục lạp', en: 'Chloroplast', in: ['plant'], color: '#2e9a4a',
    fn: { vi: 'Nơi diễn ra quang hợp, chuyển năng lượng ánh sáng thành năng lượng hoá học.', en: 'Site of photosynthesis; turns light energy into chemical energy.' } },
  er: { vi: 'Lưới nội chất', en: 'Endoplasmic reticulum', in: ['animal', 'plant'], color: '#3a8fd0',
    fn: { vi: 'Hệ thống ống và túi: tổng hợp protein (lưới hạt), lipid (lưới trơn) và vận chuyển các chất.', en: 'Network of tubes and sacs: makes proteins (rough ER) and lipids (smooth ER) and transports them.' } },
  golgi: { vi: 'Bộ máy Golgi', en: 'Golgi apparatus', in: ['animal', 'plant'], color: '#d6a51f',
    fn: { vi: 'Thu nhận, hoàn thiện, đóng gói và phân phối sản phẩm của tế bào.', en: 'Receives, modifies, packs and sends out cell products.' } },
  vacuole: { vi: 'Không bào', en: 'Vacuole', in: ['animal', 'plant'], color: '#5fb6c9',
    fn: { vi: 'Chứa nước, chất dự trữ, chất thải. Tế bào thực vật có không bào trung tâm rất lớn.', en: 'Stores water, nutrients and waste. Plant cells have a very large central vacuole.' } },
  flagellum: { vi: 'Roi (tiên mao)', en: 'Flagellum', in: ['bacteria'], color: '#8a6d55',
    fn: { vi: 'Giúp một số vi khuẩn di chuyển.', en: 'Helps some bacteria move.' } },
};
export const CELLS = {
  bacteria: { vi: 'Tế bào nhân sơ (vi khuẩn)', en: 'Prokaryotic cell (bacterium)', size: { vi: 'khoảng 1–5 µm', en: 'about 1–5 µm' } },
  animal: { vi: 'Tế bào động vật', en: 'Animal cell', size: { vi: 'khoảng 10–30 µm', en: 'about 10–30 µm' } },
  plant: { vi: 'Tế bào thực vật', en: 'Plant cell', size: { vi: 'khoảng 10–100 µm', en: 'about 10–100 µm' } },
};

/* ---------- vẽ ---------- */
function blob(ctx, x, y, rx, ry, rot, fill, stroke, w = 1.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
  ctx.restore();
}
const dim = (on, c) => (on ? c : c + '55');

function drawCell(ctx, cx, cy, R, cell, part) {
  const hi = (k) => part === k, col = (k) => dim(!part || hi(k) || part === 'none', PARTS[k].color);
  const glow = (k) => { if (hi(k)) { ctx.shadowColor = PARTS[k].color; ctx.shadowBlur = 18; } else ctx.shadowBlur = 0; };
  ctx.save();
  if (cell === 'bacteria') {
    const w = R * 1.5, h = R * 0.62;
    glow('flagellum'); ctx.strokeStyle = col('flagellum'); ctx.lineWidth = hi('flagellum') ? 4 : 2.5;
    ctx.beginPath(); ctx.moveTo(cx + w, cy); for (let i = 0; i <= 40; i++) ctx.lineTo(cx + w + i * R * 0.025, cy + Math.sin(i / 4) * R * 0.08); ctx.stroke();
    glow('wall'); ctx.fillStyle = col('wall'); ctx.beginPath(); ctx.roundRect(cx - w - 8, cy - h - 8, 2 * w + 16, 2 * h + 16, h + 8); ctx.fill();
    glow('membrane'); ctx.fillStyle = col('membrane'); ctx.beginPath(); ctx.roundRect(cx - w - 2, cy - h - 2, 2 * w + 4, 2 * h + 4, h + 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.roundRect(cx - w + 3, cy - h + 3, 2 * w - 6, 2 * h - 6, h - 3); ctx.fill();
    glow('nucleus'); ctx.strokeStyle = col('nucleus'); ctx.lineWidth = hi('nucleus') ? 3 : 2;
    ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; const r = R * 0.28 * (1 + 0.25 * Math.sin(a * 7)); ctx.lineTo(cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * 0.7); } ctx.stroke();
  } else {
    const plant = cell === 'plant';
    if (plant) { glow('wall'); ctx.fillStyle = col('wall'); ctx.beginPath(); ctx.roundRect(cx - R * 1.25 - 10, cy - R - 10, R * 2.5 + 20, R * 2 + 20, 16); ctx.fill(); }
    glow('membrane'); ctx.fillStyle = col('membrane');
    ctx.beginPath(); if (plant) ctx.roundRect(cx - R * 1.25 - 2, cy - R - 2, R * 2.5 + 4, R * 2 + 4, 12); else ctx.ellipse(cx, cy, R * 1.25 + 3, R + 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fdf5e6';
    ctx.beginPath(); if (plant) ctx.roundRect(cx - R * 1.25 + 3, cy - R + 3, R * 2.5 - 6, R * 2 - 6, 10); else ctx.ellipse(cx, cy, R * 1.25 - 2, R - 2, 0, 0, Math.PI * 2); ctx.fill();
    glow('vacuole'); if (plant) blob(ctx, cx + R * 0.15, cy + R * 0.05, R * 0.75, R * 0.55, 0, dim(!part || hi('vacuole'), '#bfe6ef'), col('vacuole'), 2);
    else blob(ctx, cx + R * 0.7, cy + R * 0.45, R * 0.12, R * 0.1, 0, dim(!part || hi('vacuole'), '#bfe6ef'), col('vacuole'), 1.5);
    glow('nucleus'); const nx = plant ? cx - R * 0.75 : cx - R * 0.1, ny = plant ? cy - R * 0.35 : cy;
    blob(ctx, nx, ny, R * 0.32, R * 0.3, 0, dim(!part || hi('nucleus'), '#d9cff5'), col('nucleus'), 2.5);
    blob(ctx, nx + R * 0.05, ny - R * 0.03, R * 0.1, R * 0.09, 0, col('nucleus'));
    glow('er'); ctx.strokeStyle = col('er'); ctx.lineWidth = hi('er') ? 3 : 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let t = -1; t <= 1.001; t += 0.1) ctx.lineTo(nx + (R * 0.45 + i * 9) * Math.cos(t + 0.3), ny + (R * 0.45 + i * 9) * Math.sin(t + 0.3) + Math.sin(t * 9) * 3); ctx.stroke(); }
    glow('golgi'); ctx.strokeStyle = col('golgi'); ctx.lineWidth = hi('golgi') ? 4 : 3;
    const gx = plant ? cx - R * 0.6 : cx + R * 0.55, gy = plant ? cy + R * 0.55 : cy - R * 0.45;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(gx, gy + 30 + i * 6, 22 - i * 2, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    glow('mito'); [[0.6, 0.1, 0.4], [-0.55, 0.6, -0.3], [0.2, -0.65, 0.9]].forEach(([dx, dy, r]) => {
      const x = cx + dx * R * (plant ? 1.4 : 1), y = cy + dy * R * (plant ? 0.8 : 1);
      blob(ctx, x, y, R * 0.17, R * 0.08, r, dim(!part || hi('mito'), '#f6c1b7'), col('mito'), 2);
      ctx.strokeStyle = col('mito'); ctx.lineWidth = 1; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.beginPath(); for (let t = -1; t <= 1; t += 0.1) ctx.lineTo(t * R * 0.14, Math.sin(t * 14) * R * 0.04); ctx.stroke(); ctx.restore();
    });
    if (plant) { glow('chloro'); [[0.85, -0.6, 0.2], [-0.15, -0.72, -0.1], [1.0, 0.55, 0.5], [-0.95, 0.7, 0.3]].forEach(([dx, dy, r]) => {
      const x = cx + dx * R, y = cy + dy * R;
      blob(ctx, x, y, R * 0.16, R * 0.09, r, dim(!part || hi('chloro'), '#7fca7a'), col('chloro'), 2);
      ctx.fillStyle = col('chloro'); for (let k = -2; k <= 2; k++) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillRect(k * R * 0.05 - 2, -R * 0.04, 4, R * 0.08); ctx.restore(); }
    }); }
  }
  ctx.shadowBlur = 0;
  // ribosome: chấm nhỏ khắp tế bào chất
  const rr = (i) => { const a = i * 2.399, r = Math.sqrt((i + 0.5) / 60); return [Math.cos(a) * r, Math.sin(a) * r]; };
  ctx.fillStyle = col('ribosome');
  for (let i = 0; i < 60; i++) {
    const [u, v] = rr(i), x = cx + u * R * (cell === 'bacteria' ? 1.35 : 1.1), y = cy + v * R * (cell === 'bacteria' ? 0.5 : 0.85);
    ctx.beginPath(); ctx.arc(x, y, hi('ribosome') ? 3 : 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

const partOptions = [{ value: 'none', label: { en: '(whole cell)', vi: '(cả tế bào)' } }, ...Object.entries(PARTS).map(([value, p]) => ({ value, label: { vi: p.vi, en: p.en } }))];

const sim = {
  id: 'cell-explorer',
  subject: 'biology',
  grade: 10,
  topic: 'bio-cell',
  static: true,
  title: { en: 'Inside the cell: prokaryotic and eukaryotic cells', vi: 'Khám phá tế bào nhân sơ và nhân thực' },
  summary: {
    en: 'Explore a bacterium, an animal cell and a plant cell. Find each organelle, what it does, and which cells have it.',
    vi: 'Khám phá tế bào vi khuẩn, tế bào động vật và tế bào thực vật: mỗi bộ phận ở đâu, làm nhiệm vụ gì, loại tế bào nào có.',
  },
  controls: [
    { type: 'choice', key: 'cell', label: { en: 'Cell type', vi: 'Loại tế bào' }, value: 'animal', options: Object.entries(CELLS).map(([value, c]) => ({ value, label: { vi: c.vi, en: c.en } })) },
    { type: 'choice', key: 'part', label: { en: 'Highlight a part', vi: 'Làm nổi bộ phận' }, value: 'none', options: partOptions },
  ],
  hint: { en: 'Pick the same part (e.g. mitochondrion) and switch between the three cell types.', vi: 'Chọn cùng một bộ phận (ví dụ ti thể) rồi lần lượt đổi ba loại tế bào để so sánh.' },

  init: () => ({}),
  step() {},

  draw(ctx, W, H, _s, p) {
    D.bg(ctx, W, H, '#f6f9f4');
    const cell = p.cell, part = p.part === 'none' ? null : p.part;
    const R = Math.min(W * 0.2, H * 0.32), cx = W * 0.32, cy = H * 0.5;
    drawCell(ctx, cx, cy, R, cell, part);
    D.text(ctx, pick(CELLS[cell]), cx, 26, { align: 'center', weight: 800, size: 15, color: '#2f4f3a' });
    D.text(ctx, pick({ en: 'size ', vi: 'kích thước ' }) + pick(CELLS[cell].size), cx, H - 20, { align: 'center', size: 12, color: '#6b7280' });
    // bảng bộ phận bên phải
    const x0 = W * 0.62, rowH = Math.min(26, (H - 70) / 10);
    D.text(ctx, pick({ en: 'Part', vi: 'Bộ phận' }), x0, 30, { weight: 800, size: 12 });
    D.text(ctx, pick({ en: 'Present?', vi: 'Có không?' }), W - 20, 30, { weight: 800, size: 12, align: 'right' });
    Object.entries(PARTS).forEach(([k, pt], i) => {
      const y = 54 + i * rowH, has = pt.in.includes(cell), on = part === k;
      if (on) { ctx.fillStyle = pt.color + '22'; ctx.fillRect(x0 - 6, y - rowH / 2, W - x0 - 14, rowH); }
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(x0 + 5, y, 5, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, pick(pt), x0 + 16, y, { size: 12, weight: on ? 800 : 500, color: has ? '#1d2433' : '#9aa3b5' });
      D.text(ctx, has ? '✓' : '—', W - 24, y, { align: 'right', weight: 800, color: has ? '#1f8a4c' : '#c0302a' });
    });
  },

  readouts: (_s, p) => {
    const pt = PARTS[p.part];
    return [
      { label: { en: 'Cell', vi: 'Tế bào' }, value: pick(CELLS[p.cell]), unit: '' },
      { label: { en: 'Part', vi: 'Bộ phận' }, value: pt ? pick(pt) : '—', unit: '' },
      { label: { en: 'Present in this cell?', vi: 'Có ở tế bào này?' }, value: pt ? (pt.in.includes(p.cell) ? pick({ en: 'yes', vi: 'có' }) : pick({ en: 'no', vi: 'không' })) : '—', unit: '' },
    ];
  },

  describe(_s, p) {
    const pt = PARTS[p.part], c = CELLS[p.cell];
    if (!pt) return p.cell === 'bacteria'
      ? { en: 'A bacterium is a prokaryotic cell: no nucleus with a membrane, no membrane-bound organelles, only ribosomes. Pick a part to learn more.', vi: 'Vi khuẩn là tế bào nhân sơ: chưa có nhân hoàn chỉnh (không có màng nhân), không có bào quan có màng, chỉ có ribosome. Chọn một bộ phận để tìm hiểu.' }
      : { en: `${c.en} is a eukaryotic cell: it has a real nucleus and membrane-bound organelles. Pick a part to learn more.`, vi: `${c.vi} là tế bào nhân thực: có nhân hoàn chỉnh và các bào quan có màng bao bọc. Chọn một bộ phận để tìm hiểu.` };
    if (!pt.in.includes(p.cell)) return { en: `${c.en} has no ${pt.en.toLowerCase()}. ${pt.fn.en}`, vi: `${c.vi} không có ${pt.vi.toLowerCase()}. (${pt.fn.vi})` };
    return { en: `${pt.en}: ${pt.fn.en}`, vi: `${pt.vi}: ${pt.fn.vi}` };
  },

  ideas: [
    { en: 'All cells have a cell membrane, cytoplasm, ribosomes and genetic material (DNA).', vi: 'Mọi tế bào đều có màng sinh chất, tế bào chất, ribosome và vật chất di truyền (DNA).' },
    { en: 'Prokaryotic cells (bacteria) are small, have no nuclear membrane and no membrane-bound organelles.', vi: 'Tế bào nhân sơ (vi khuẩn) có kích thước nhỏ, chưa có màng nhân, không có bào quan có màng.' },
    { en: 'Eukaryotic cells have a nucleus and organelles such as mitochondria, ER and the Golgi apparatus.', vi: 'Tế bào nhân thực có nhân hoàn chỉnh và các bào quan như ti thể, lưới nội chất, bộ máy Golgi.' },
    { en: 'Plant cells also have a cellulose cell wall, chloroplasts and a large central vacuole.', vi: 'Tế bào thực vật có thêm thành cellulose, lục lạp và không bào trung tâm lớn.' },
  ],
  vocab: [
    { en: 'organelle', ipa: '/ˌɔː.ɡənˈel/', vi: 'bào quan', ex: { en: 'Mitochondria are organelles.', vi: 'Ti thể là một bào quan.' } },
    { en: 'nucleus', ipa: '/ˈnjuː.kli.əs/', vi: 'nhân tế bào', ex: { en: 'The nucleus contains DNA.', vi: 'Nhân chứa DNA.' } },
    { en: 'mitochondrion', ipa: '/ˌmaɪ.təˈkɒn.dri.ən/', vi: 'ti thể', ex: { en: 'Mitochondria make ATP.', vi: 'Ti thể tạo ra ATP.' } },
    { en: 'chloroplast', ipa: '/ˈklɒr.ə.plæst/', vi: 'lục lạp', ex: { en: 'Photosynthesis happens in chloroplasts.', vi: 'Quang hợp diễn ra trong lục lạp.' } },
    { en: 'cell wall', ipa: '/ˈsel ˌwɔːl/', vi: 'thành tế bào', ex: { en: 'Plant cells have a cell wall made of cellulose.', vi: 'Tế bào thực vật có thành cellulose.' } },
    { en: 'eukaryotic', ipa: '/ˌjuː.kær.iˈɒt.ɪk/', vi: 'nhân thực', ex: { en: 'Animal cells are eukaryotic.', vi: 'Tế bào động vật là tế bào nhân thực.' } },
    { en: 'ribosome', ipa: '/ˈraɪ.bə.səʊm/', vi: 'ribosome', ex: { en: 'Ribosomes make proteins.', vi: 'Ribosome tổng hợp protein.' } },
  ],
  quiz: [
    {
      q: { en: 'Which structure do ALL cells have?', vi: 'Cấu trúc nào có ở MỌI tế bào?' },
      options: [{ en: 'Mitochondria', vi: 'Ti thể' }, { en: 'Ribosomes', vi: 'Ribosome' }, { en: 'Chloroplasts', vi: 'Lục lạp' }],
      answer: 1, explain: { en: 'Prokaryotes have no mitochondria, but every cell has ribosomes.', vi: 'Tế bào nhân sơ không có ti thể, nhưng mọi tế bào đều có ribosome.' },
    },
    {
      q: { en: 'What is the main difference between prokaryotic and eukaryotic cells?', vi: 'Điểm khác cơ bản giữa tế bào nhân sơ và nhân thực là gì?' },
      options: [{ en: 'Prokaryotes have no nuclear membrane', vi: 'Tế bào nhân sơ chưa có màng nhân' }, { en: 'Prokaryotes have no DNA', vi: 'Tế bào nhân sơ không có DNA' }, { en: 'Prokaryotes have no cell membrane', vi: 'Tế bào nhân sơ không có màng sinh chất' }],
      answer: 0, explain: { en: 'Their DNA lies in a nucleoid with no membrane around it.', vi: 'DNA của chúng nằm ở vùng nhân, không có màng bao bọc.' },
    },
    {
      q: { en: 'Which organelle is found in plant cells but not in animal cells?', vi: 'Bào quan nào có ở tế bào thực vật nhưng không có ở tế bào động vật?' },
      options: [{ en: 'Golgi apparatus', vi: 'Bộ máy Golgi' }, { en: 'Chloroplast', vi: 'Lục lạp' }, { en: 'Mitochondrion', vi: 'Ti thể' }],
      answer: 1,
    },
  ],
};
export default sim;
