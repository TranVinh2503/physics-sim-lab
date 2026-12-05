/* Thẩm thấu – co và phản co nguyên sinh (Bài 10, 11).
   Nước đi qua màng từ nơi nồng độ chất tan thấp sang nơi nồng độ chất tan cao.
   Thể tích tương đối của khối nguyên sinh chất tiến dần tới v* = C_trong / C_ngoài (định luật van 't Hoff – mô hình minh hoạ):
   - thực vật: thành tế bào giới hạn trương nước (v ≤ 1); trong dung dịch ưu trương thì co nguyên sinh (v giảm, tối thiểu 0,35);
   - động vật (hồng cầu): không có thành, trong dung dịch nhược trương trương lên và vỡ khi v vượt 1,45.
   Đổi dung dịch không làm lại từ đầu, để thấy phản co nguyên sinh. */
import { draw as D, num, pick, n } from '../../engine/core';

export const C_IN = 0.3; // nồng độ chất tan trong tế bào (mol/L, quy đổi)
const RATE = 0.7; // tốc độ tiến tới cân bằng (1/s)
export const SOL = [
  { value: 0, label: { en: 'Distilled water (0 M)', vi: 'Nước cất (0 M)' } },
  { value: 0.1, label: { en: 'Dilute solution (0.1 M)', vi: 'Dung dịch loãng (0,1 M)' } },
  { value: 0.3, label: { en: 'Isotonic (0.3 M)', vi: 'Đẳng trương (0,3 M)' } },
  { value: 0.6, label: { en: 'Salt / sugar solution (0.6 M)', vi: 'Dung dịch muối/đường (0,6 M)' } },
  { value: 1, label: { en: 'Concentrated solution (1 M)', vi: 'Dung dịch đặc (1 M)' } },
];
/** Thể tích cân bằng của khối nguyên sinh chất. */
export function vEq(cell, c) {
  const v = c <= 0 ? 3 : C_IN / c;
  return cell === 'plant' ? Math.min(Math.max(v, 0.35), 1) : Math.max(v, 0.45);
}
export const tonicity = (c) => (Math.abs(c - C_IN) < 1e-9 ? 'iso' : c > C_IN ? 'hyper' : 'hypo');
const TON = { iso: { en: 'isotonic', vi: 'đẳng trương' }, hyper: { en: 'hypertonic', vi: 'ưu trương' }, hypo: { en: 'hypotonic', vi: 'nhược trương' } };

function stateOf(s, p) {
  if (s.burst) return { en: 'burst (haemolysis)', vi: 'vỡ (tan máu)' };
  if (p.cell === 'plant') {
    if (s.v < 0.96) return { en: 'plasmolysed', vi: 'co nguyên sinh' };
    return tonicity(p.c) === 'hypo' ? { en: 'turgid (swollen, pressing on the wall)', vi: 'trương nước (căng, ép vào thành)' } : { en: 'normal', vi: 'bình thường' };
  }
  if (s.v < 0.95) return { en: 'shrunken (crenated)', vi: 'teo lại, nhăn nheo' };
  if (s.v > 1.05) return { en: 'swelling', vi: 'đang trương lên' };
  return { en: 'normal', vi: 'bình thường' };
}

const sim = {
  id: 'osmosis',
  subject: 'biology',
  grade: 10,
  topic: 'bio-membrane',
  thumbT: 2.5,
  title: { en: 'Osmosis: plasmolysis and deplasmolysis', vi: 'Thẩm thấu: co và phản co nguyên sinh' },
  summary: {
    en: 'Put an onion cell or a red blood cell in different solutions. Watch water move in or out, the cell shrink, swell or burst.',
    vi: 'Đặt tế bào biểu bì hành hoặc hồng cầu vào các dung dịch khác nhau. Quan sát nước đi vào, đi ra; tế bào co lại, trương lên hay vỡ.',
  },
  controls: [
    { type: 'choice', key: 'cell', label: { en: 'Cell', vi: 'Tế bào' }, value: 'plant', reset: true, options: [
      { value: 'plant', label: { en: 'Onion epidermis (plant)', vi: 'Biểu bì hành (thực vật)' } },
      { value: 'animal', label: { en: 'Red blood cell (animal)', vi: 'Hồng cầu (động vật)' } },
    ] },
    { type: 'choice', key: 'c', label: { en: 'Outside solution', vi: 'Dung dịch bên ngoài' }, value: 0.6, options: SOL },
  ],
  hint: { en: 'Plasmolyse the onion cell in 0.6 M, then switch to distilled water: the cell recovers (deplasmolysis).', vi: 'Cho tế bào hành co nguyên sinh trong dung dịch 0,6 M, rồi chuyển sang nước cất: tế bào phản co nguyên sinh.' },

  init() { return { t: 0, v: 1, burst: false, flow: 0, dots: Array.from({ length: 70 }, (_, i) => ({ a: (i * 2.399) % (Math.PI * 2), r: ((i * 37) % 100) / 100 })) }; },
  step(s, dt, p) {
    s.t += dt;
    if (s.burst) { s.flow = 0; return; }
    const target = vEq(p.cell, p.c), dv = (target - s.v) * (1 - Math.exp(-RATE * dt));
    s.v += dv; s.flow = dv / dt;
    if (p.cell === 'animal' && s.v > 1.45) s.burst = true;
    s.dots.forEach((d) => { d.r += s.flow * dt * 1.2 + 0.02 * dt; if (d.r > 1) d.r -= 1; if (d.r < 0) d.r += 1; });
  },

  draw(ctx, W, H, s, p) {
    const tint = Math.min(p.c, 1);
    D.bg(ctx, W, H, `rgb(${236 - tint * 30},${244 - tint * 20},${250 - tint * 40})`);
    const cx = W * 0.36, cy = H * 0.52, R = Math.min(W * 0.24, H * 0.36);
    // phân tử nước (chấm xanh) chuyển động theo chiều dòng nước
    const into = s.flow > 0.002, out = s.flow < -0.002;
    ctx.fillStyle = '#3a8fd0';
    s.dots.forEach((d) => {
      const rr = R * (0.9 + 0.5 * (into ? 1 - d.r : d.r)), x = cx + Math.cos(d.a) * rr * 1.3, y = cy + Math.sin(d.a) * rr * 0.9;
      if (into || out) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill(); }
    });
    ctx.globalAlpha = 1;
    if (p.cell === 'plant') {
      const w = R * 1.3, h = R * 0.9;
      ctx.strokeStyle = '#6a9a3a'; ctx.lineWidth = 7; ctx.strokeRect(cx - w, cy - h, 2 * w, 2 * h); // thành tế bào
      const k = Math.pow(s.v, 0.5), pw = (w - 6) * k, ph = (h - 6) * k;
      ctx.fillStyle = '#d986b8'; ctx.strokeStyle = '#b4508e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - pw, cy - ph, 2 * pw, 2 * ph, Math.max(6, 40 * (1 - k))); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c7b8e8'; ctx.beginPath(); ctx.ellipse(cx - pw * 0.55, cy - ph * 0.3, R * 0.13, R * 0.11, 0, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, pick({ en: 'cell wall', vi: 'thành tế bào' }), cx - w, cy - h - 14, { size: 11, color: '#4b7a2a', weight: 700 });
      if (s.v < 0.96) D.text(ctx, pick({ en: 'space between wall and membrane', vi: 'khoảng trống giữa thành và màng' }), cx, cy + h + 18, { size: 11, align: 'center', color: '#6b7280' });
    } else if (!s.burst) {
      const r = R * 0.75 * Math.cbrt(s.v);
      ctx.fillStyle = '#e04848'; ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const a = (i / 80) * Math.PI * 2, wob = s.v < 0.95 ? 1 + 0.07 * Math.sin(a * 14) * (1 - s.v) * 4 : 1; ctx.lineTo(cx + Math.cos(a) * r * wob, cy + Math.sin(a) * r * wob); }
      ctx.fill();
      ctx.fillStyle = 'rgba(120,10,20,.25)'; ctx.beginPath(); ctx.arc(cx, cy, r * (s.v > 1.1 ? 0.2 : 0.45), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#e04848'; ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.4, R * 0.12, a, a + 1.6); ctx.stroke(); }
    }
    if (into) D.arrow(ctx, cx + R * 1.75, cy, cx + R * 1.38, cy, '#3a8fd0', 4);
    if (out) D.arrow(ctx, cx + R * 1.38, cy, cx + R * 1.75, cy, '#3a8fd0', 4);
    D.text(ctx, into ? pick({ en: 'water in', vi: 'nước vào' }) : out ? pick({ en: 'water out', vi: 'nước ra' }) : '', cx + R * 1.56, cy - 18, { align: 'center', size: 12, weight: 700, color: '#2a6fa8' });
    // bảng so sánh nồng độ
    const x0 = W * 0.72;
    D.text(ctx, pick({ en: 'Solute concentration', vi: 'Nồng độ chất tan' }), x0, 40, { weight: 800, size: 12 });
    D.bars(ctx, x0, 60, W - x0 - 20, 130, [
      { label: pick({ en: 'inside', vi: 'trong tế bào' }), value: C_IN, color: '#b4508e' },
      { label: pick({ en: 'outside', vi: 'bên ngoài' }), value: p.c, color: '#3a8fd0' },
    ], 1, 'M');
    D.text(ctx, pick({ en: 'Outside is ', vi: 'Môi trường ' }) + pick(TON[tonicity(p.c)]), x0, 240, { weight: 800, color: '#1d3a5f' });
    D.text(ctx, pick(stateOf(s, p)), x0, 264, { weight: 700, color: s.burst ? '#c0302a' : '#4b5470' });
  },

  readouts: (s, p) => [
    { label: { en: 'Concentration outside', vi: 'Nồng độ bên ngoài' }, value: p.c, unit: 'M', d: 1 },
    { label: { en: 'Concentration inside', vi: 'Nồng độ trong tế bào' }, value: C_IN, unit: 'M', d: 1 },
    { label: { en: 'Relative volume', vi: 'Thể tích tương đối' }, value: s.burst ? NaN : s.v * 100, unit: '%', d: 0 },
    { label: { en: 'State', vi: 'Trạng thái' }, value: pick(stateOf(s, p)), unit: '' },
  ],

  describe(s, p) {
    const ton = tonicity(p.c), st = stateOf(s, p);
    if (s.burst) return { en: 'Water kept entering the red blood cell, which has no cell wall: it swelled and burst. Press Reset to start again.', vi: 'Nước liên tục đi vào hồng cầu, mà hồng cầu không có thành tế bào: tế bào trương lên rồi vỡ. Bấm Làm lại để bắt đầu lại.' };
    if (ton === 'iso') return { en: 'Isotonic: the concentrations inside and outside are equal, so water moves in and out equally. The cell keeps its shape.', vi: 'Đẳng trương: nồng độ chất tan trong và ngoài bằng nhau, nước vào và ra như nhau, tế bào giữ nguyên hình dạng.' };
    if (ton === 'hyper') return { en: `Hypertonic outside (${num(p.c, 1, 'en')} M > ${C_IN} M): water leaves the cell by osmosis, the cell is now ${st.en}.`, vi: `Môi trường ưu trương (${num(p.c, 1, 'vi')} M > 0,3 M): nước đi ra khỏi tế bào theo thẩm thấu, tế bào ${st.vi}.` };
    return p.cell === 'plant'
      ? { en: `Hypotonic outside: water enters. The protoplast presses on the cell wall, which stops it from bursting: the cell is ${st.en}.`, vi: `Môi trường nhược trương: nước đi vào tế bào. Khối nguyên sinh chất ép vào thành tế bào, thành giữ cho tế bào không vỡ: tế bào ${st.vi}.` }
      : { en: 'Hypotonic outside: water enters the red blood cell and it swells. With no cell wall, it may burst.', vi: 'Môi trường nhược trương: nước đi vào hồng cầu, tế bào trương lên. Không có thành tế bào nên có thể bị vỡ.' };
  },

  ideas: [
    { en: 'Osmosis: water diffuses through a membrane from lower to higher solute concentration.', vi: 'Thẩm thấu: nước khuếch tán qua màng từ nơi có nồng độ chất tan thấp sang nơi có nồng độ chất tan cao.' },
    { en: 'Hypertonic solution: plant cells lose water and the protoplast pulls away from the wall (plasmolysis).', vi: 'Dung dịch ưu trương: tế bào thực vật mất nước, khối nguyên sinh chất tách khỏi thành tế bào (co nguyên sinh).' },
    { en: 'Back in a hypotonic solution, water re-enters and the cell recovers (deplasmolysis).', vi: 'Chuyển sang dung dịch nhược trương, nước đi vào lại, tế bào trở lại bình thường (phản co nguyên sinh).' },
    { en: 'Animal cells have no wall: in a hypotonic solution they can swell and burst.', vi: 'Tế bào động vật không có thành tế bào: trong dung dịch nhược trương có thể trương lên và vỡ.' },
  ],
  vocab: [
    { en: 'osmosis', ipa: '/ɒzˈməʊ.sɪs/', vi: 'sự thẩm thấu', ex: { en: 'Water enters the root hair cell by osmosis.', vi: 'Nước vào tế bào lông hút bằng thẩm thấu.' } },
    { en: 'plasmolysis', ipa: '/plæzˈmɒl.ə.sɪs/', vi: 'sự co nguyên sinh', ex: { en: 'Salt water causes plasmolysis in onion cells.', vi: 'Nước muối làm tế bào hành co nguyên sinh.' } },
    { en: 'hypertonic', ipa: '/ˌhaɪ.pəˈtɒn.ɪk/', vi: 'ưu trương', ex: { en: 'A hypertonic solution has more solute than the cell.', vi: 'Dung dịch ưu trương có nồng độ chất tan cao hơn tế bào.' } },
    { en: 'hypotonic', ipa: '/ˌhaɪ.pəʊˈtɒn.ɪk/', vi: 'nhược trương', ex: { en: 'Distilled water is hypotonic to the cell.', vi: 'Nước cất là môi trường nhược trương đối với tế bào.' } },
    { en: 'isotonic', ipa: '/ˌaɪ.səˈtɒn.ɪk/', vi: 'đẳng trương', ex: { en: 'Saline drips are isotonic to blood.', vi: 'Nước muối sinh lí đẳng trương với máu.' } },
    { en: 'solute', ipa: '/ˈsɒl.juːt/', vi: 'chất tan', ex: { en: 'Sugar is the solute in sugar water.', vi: 'Đường là chất tan trong nước đường.' } },
    { en: 'concentration', ipa: '/ˌkɒn.sənˈtreɪ.ʃən/', vi: 'nồng độ', ex: { en: 'The concentration outside is higher.', vi: 'Nồng độ bên ngoài cao hơn.' } },
  ],
  quiz: [
    {
      q: { en: 'An onion cell is placed in a concentrated salt solution. What happens?', vi: 'Đặt tế bào biểu bì hành vào dung dịch muối đặc. Hiện tượng gì xảy ra?' },
      options: [{ en: 'Plasmolysis: water leaves the cell', vi: 'Co nguyên sinh: nước đi ra khỏi tế bào' }, { en: 'The cell bursts', vi: 'Tế bào bị vỡ' }, { en: 'Nothing changes', vi: 'Không có gì thay đổi' }],
      answer: 0,
    },
    {
      q: { en: 'Why do plant cells not burst in pure water?', vi: 'Vì sao tế bào thực vật không bị vỡ trong nước cất?' },
      options: [{ en: 'They have a cell wall', vi: 'Vì có thành tế bào' }, { en: 'They have chloroplasts', vi: 'Vì có lục lạp' }, { en: 'Water cannot enter them', vi: 'Vì nước không vào được' }],
      answer: 0,
    },
    {
      q: { en: 'Water moves by osmosis from…', vi: 'Theo thẩm thấu, nước di chuyển từ…' },
      options: [{ en: 'high to low solute concentration', vi: 'nơi nồng độ chất tan cao sang nơi thấp' }, { en: 'low to high solute concentration', vi: 'nơi nồng độ chất tan thấp sang nơi cao' }, { en: 'any direction at random', vi: 'theo hướng bất kì' }],
      answer: 1,
    },
  ],
};
export default sim;
