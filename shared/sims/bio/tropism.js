/* Cảm ứng ở thực vật – hướng sáng và auxin (Sinh học 11 – Bài 15, 16), theo thí nghiệm với bao lá mầm.
   Đỉnh ngọn cảm nhận ánh sáng; auxin do đỉnh ngọn tạo ra dồn về phía khuất sáng → tế bào phía tối dài ra nhanh hơn → ngọn uốn về phía ánh sáng.
   - Cắt bỏ đỉnh ngọn: không có auxin → không sinh trưởng, không uốn.
   - Chụp mũ che đỉnh ngọn: ngọn không "thấy" hướng sáng → mọc thẳng.
   - Che phần dưới (giữ đỉnh ngọn): vẫn uốn về phía sáng.
   Để trong tối: mọc thẳng, vống cao, nhợt (mô hình minh hoạ, thời gian thu gọn). */
import { draw as D, num, pick } from '../../engine/core';

export const LIGHT = { left: -1, right: 1, top: 0, dark: 0 };
export const TREAT = {
  none: { vi: 'Để nguyên', en: 'Intact' },
  cut: { vi: 'Cắt bỏ đỉnh ngọn', en: 'Tip removed' },
  cap: { vi: 'Chụp mũ che đỉnh ngọn', en: 'Tip covered' },
  base: { vi: 'Che phần thân bên dưới', en: 'Base covered' },
};
const H_RATE = 1.2, BEND_RATE = 9, MAX_BEND = 50; // mm/giờ, độ/giờ, độ
/** Hướng uốn: −1 trái, +1 phải, 0 không uốn. */
export function bendDir(light, treat) {
  if (treat === 'cut' || treat === 'cap' || light === 'top' || light === 'dark') return 0;
  return LIGHT[light];
}
export const grows = (treat) => treat !== 'cut';
/** Tỉ lệ auxin phía tối / phía sáng. */
export const auxinRatio = (light, treat) => (bendDir(light, treat) !== 0 ? 1.7 : grows(treat) ? 1 : 0);

const sim = {
  id: 'tropism',
  subject: 'biology',
  grade: 11,
  topic: 'bio-plant',
  thumbT: 6,
  title: { en: 'Phototropism and auxin', vi: 'Hướng sáng ở thực vật và auxin' },
  summary: {
    en: 'Shine light on a seedling from one side. Remove or cover the tip: which part senses the light, and how does auxin make it bend?',
    vi: 'Chiếu sáng một phía vào cây mầm. Cắt hoặc che đỉnh ngọn: bộ phận nào cảm nhận ánh sáng, auxin làm cây uốn cong như thế nào?',
  },
  controls: [
    { type: 'choice', key: 'light', label: { en: 'Light', vi: 'Ánh sáng' }, value: 'right', reset: true, options: [
      { value: 'right', label: { en: 'From the right', vi: 'Chiếu từ bên phải' } }, { value: 'left', label: { en: 'From the left', vi: 'Chiếu từ bên trái' } },
      { value: 'top', label: { en: 'From above', vi: 'Chiếu từ trên xuống' } }, { value: 'dark', label: { en: 'Darkness', vi: 'Để trong tối' } },
    ] },
    { type: 'choice', key: 'treat', label: { en: 'Seedling tip', vi: 'Xử lí đỉnh ngọn' }, value: 'none', reset: true, options: Object.entries(TREAT).map(([value, t]) => ({ value, label: t })) },
  ],
  hint: { en: 'Repeat Darwin’s experiment: compare “Tip covered” with “Base covered”.', vi: 'Làm lại thí nghiệm của Darwin: so sánh "Chụp mũ che đỉnh ngọn" với "Che phần thân bên dưới".' },

  init() { return { h: 0, ang: 0, t: 0 }; }, // h: phần mọc thêm (mm), ang: góc uốn (độ), t: giờ
  step(s, dt, p) {
    const hours = dt * 1.5; s.t += hours; // 1 giây chạy = 1,5 giờ
    if (!grows(p.treat)) return;
    s.h += H_RATE * hours * (p.light === 'dark' ? 1.8 : 1);
    s.ang = Math.max(-MAX_BEND, Math.min(MAX_BEND, s.ang + bendDir(p.light, p.treat) * BEND_RATE * hours * (1 - Math.abs(s.ang) / MAX_BEND)));
  },
  done: (s) => s.t >= 12,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, p.light === 'dark' ? '#2a2f3d' : '#f5f8f0');
    const gx = W * 0.32, gy = H - 70, base = 120, len = base + s.h * 14;
    // nguồn sáng
    const dir = LIGHT[p.light];
    if (p.light !== 'dark') {
      const lx = p.light === 'top' ? gx : gx + dir * W * 0.26, ly = p.light === 'top' ? 40 : gy - 200;
      ctx.fillStyle = 'rgba(255,220,100,.25)'; ctx.beginPath(); ctx.arc(lx, ly, 60, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, '💡', lx, ly, { align: 'center', size: 30 });
      for (let i = -2; i <= 2; i++) D.arrow(ctx, lx - (p.light === 'top' ? -i * 14 : dir * 50), ly + (p.light === 'top' ? 50 : i * 14), lx - (p.light === 'top' ? -i * 14 : dir * 110), ly + (p.light === 'top' ? 110 : i * 14), 'rgba(230,170,30,.7)', 2);
    }
    // chậu đất
    ctx.fillStyle = '#a0673a'; ctx.beginPath(); ctx.moveTo(gx - 60, gy); ctx.lineTo(gx + 60, gy); ctx.lineTo(gx + 45, gy + 50); ctx.lineTo(gx - 45, gy + 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b3b22'; ctx.fillRect(gx - 60, gy - 6, 120, 8);
    // thân (bao lá mầm): phần dưới thẳng, phần trên uốn cung theo góc
    const pale = p.light === 'dark', col = pale ? '#d9d28a' : '#5fae4a', bendLen = Math.min(len * 0.55, 160), straight = len - bendLen;
    const segs = 30, pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, y = gy - u * straight;
      pts.push([gx, y]);
    }
    let x = gx, y = gy - straight, a = 0;
    const da = (s.ang * Math.PI / 180) / segs;
    for (let i = 0; i < segs; i++) { a += da; x += Math.sin(a) * (bendLen / segs); y -= Math.cos(a) * (bendLen / segs); pts.push([x, y]); }
    ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
    // auxin: chấm cam dồn về phía tối của đoạn uốn
    if (grows(p.treat)) {
      const shadeSide = -bendDir(p.light, p.treat) || 0;
      ctx.fillStyle = '#e98b3a';
      for (let i = segs; i < pts.length; i += 3) { const [px, py] = pts[i]; for (let k = 0; k < (shadeSide ? 3 : 1); k++) { ctx.beginPath(); ctx.arc(px + (shadeSide || (k % 2 ? 1 : -1)) * 5, py + k * 4, 2.4, 0, Math.PI * 2); ctx.fill(); } if (!shadeSide) { ctx.beginPath(); ctx.arc(px - 5, py, 2.4, 0, Math.PI * 2); ctx.fill(); } }
    }
    // xử lí đỉnh ngọn
    const [tx, ty] = pts[pts.length - 1];
    if (p.treat === 'cut') { ctx.fillStyle = '#e8e0c8'; ctx.fillRect(gx - 9, gy - straight - bendLen - 6, 18, 6); D.text(ctx, '✂', gx + 24, gy - len, { size: 18 }); }
    if (p.treat === 'cap') { ctx.fillStyle = '#2b2f38'; ctx.beginPath(); ctx.arc(tx, ty, 13, Math.PI, 0); ctx.lineTo(tx + 13, ty + 18); ctx.lineTo(tx - 13, ty + 18); ctx.fill(); }
    if (p.treat === 'base') { ctx.fillStyle = 'rgba(43,47,56,.85)'; ctx.fillRect(gx - 14, gy - straight, 28, straight); }
    // chú thích
    const x0 = W * 0.64, tc = pale ? '#e6e9f0' : '#1d2433';
    D.text(ctx, pick(TREAT[p.treat]), x0, 40, { weight: 800, size: 15, color: tc });
    D.text(ctx, `${pick({ en: 'Time', vi: 'Thời gian' })}: ${num(s.t, 1, 'vi')} ${pick({ en: 'h', vi: 'giờ' })}`, x0, 72, { color: tc });
    D.text(ctx, `${pick({ en: 'Bending', vi: 'Góc uốn' })}: ${num(Math.abs(s.ang), 0, 'vi')}° ${s.ang > 1 ? '→' : s.ang < -1 ? '←' : ''}`, x0, 98, { color: tc, weight: 700 });
    D.text(ctx, `${pick({ en: 'Growth', vi: 'Mọc thêm' })}: ${num(s.h, 1, 'vi')} mm`, x0, 124, { color: tc });
    D.text(ctx, '● auxin', x0, 160, { color: '#e98b3a', weight: 800 });
    D.text(ctx, pick({ en: 'more auxin on the shaded side → those cells elongate more', vi: 'auxin nhiều ở phía tối → tế bào phía tối dài ra nhanh hơn' }), x0, 182, { size: 11, color: tc });
  },

  readouts: (s, p) => [
    { label: { en: 'Bending angle', vi: 'Góc uốn' }, value: Math.abs(s.ang), unit: '°', d: 0 },
    { label: { en: 'Extra growth', vi: 'Chiều dài mọc thêm' }, value: s.h, unit: 'mm', d: 1 },
    { label: { en: 'Auxin shaded/lit side', vi: 'Auxin phía tối / phía sáng' }, value: auxinRatio(p.light, p.treat), unit: '×', d: 1 },
  ],

  describe(_s, p) {
    if (p.treat === 'cut') return { en: 'With the tip removed there is no auxin: the seedling stops growing and does not bend. The tip makes auxin.', vi: 'Cắt bỏ đỉnh ngọn thì không còn auxin: cây ngừng sinh trưởng và không uốn. Đỉnh ngọn là nơi tạo ra auxin.' };
    if (p.light === 'dark') return { en: 'In darkness the seedling grows straight, tall and pale (etiolated), searching for light.', vi: 'Trong tối, cây mọc thẳng, vống cao và nhợt nhạt (hiện tượng mọc vống), như đang "tìm" ánh sáng.' };
    if (p.treat === 'cap') return { en: 'The covered tip cannot sense where the light comes from: auxin stays even, the seedling grows straight up.', vi: 'Đỉnh ngọn bị che nên không cảm nhận được hướng sáng: auxin phân bố đều, cây mọc thẳng.' };
    if (p.light === 'top') return { en: 'Light from above: auxin is spread evenly, so both sides grow equally and the seedling grows straight.', vi: 'Ánh sáng chiếu từ trên xuống: auxin phân bố đều hai phía nên cây mọc thẳng.' };
    return { en: `${p.treat === 'base' ? 'Even with the base covered, ' : ''}the tip senses light from one side: auxin moves to the shaded side, those cells elongate more and the seedling bends towards the light (positive phototropism).`, vi: `${p.treat === 'base' ? 'Dù che phần thân bên dưới, ' : ''}đỉnh ngọn cảm nhận ánh sáng một phía: auxin dồn về phía khuất sáng, tế bào phía đó dài ra nhanh hơn làm ngọn uốn về phía ánh sáng (hướng sáng dương).` };
  },

  ideas: [
    { en: 'Tropism: a growth response of a plant organ towards or away from a one-directional stimulus.', vi: 'Hướng động: phản ứng sinh trưởng của cơ quan thực vật đối với tác nhân kích thích từ một hướng.' },
    { en: 'Shoots show positive phototropism (grow towards light); roots show positive gravitropism.', vi: 'Thân, ngọn có tính hướng sáng dương (mọc về phía ánh sáng); rễ có tính hướng trọng lực dương.' },
    { en: 'The tip senses light; auxin moves to the shaded side and makes those cells elongate faster.', vi: 'Đỉnh ngọn cảm nhận ánh sáng; auxin di chuyển về phía khuất sáng, kích thích tế bào phía đó kéo dài nhanh hơn.' },
    { en: 'Darwin covered the tip or the base of seedlings to show that the tip is the light sensor.', vi: 'Darwin che đỉnh ngọn hoặc phần dưới của cây mầm để chứng minh đỉnh ngọn là nơi cảm nhận ánh sáng.' },
  ],
  vocab: [
    { en: 'phototropism', ipa: '/ˌfəʊ.təʊˈtrəʊ.pɪ.zəm/', vi: 'tính hướng sáng', ex: { en: 'Phototropism makes shoots bend to light.', vi: 'Tính hướng sáng làm ngọn uốn về phía ánh sáng.' } },
    { en: 'auxin', ipa: '/ˈɔːk.sɪn/', vi: 'auxin', ex: { en: 'Auxin stimulates cell elongation.', vi: 'Auxin kích thích tế bào kéo dài.' } },
    { en: 'seedling', ipa: '/ˈsiːd.lɪŋ/', vi: 'cây mầm', ex: { en: 'The seedling grows towards the window.', vi: 'Cây mầm mọc về phía cửa sổ.' } },
    { en: 'stimulus', ipa: '/ˈstɪm.jə.ləs/', vi: 'tác nhân kích thích', ex: { en: 'Light is a stimulus for plants.', vi: 'Ánh sáng là tác nhân kích thích đối với cây.' } },
    { en: 'shoot tip', ipa: '/ʃuːt tɪp/', vi: 'đỉnh ngọn', ex: { en: 'The shoot tip makes auxin.', vi: 'Đỉnh ngọn tạo ra auxin.' } },
    { en: 'elongation', ipa: '/ˌiː.lɒŋˈɡeɪ.ʃən/', vi: 'sự kéo dài (tế bào)', ex: { en: 'Cell elongation causes bending.', vi: 'Sự kéo dài tế bào gây ra uốn cong.' } },
  ],
  quiz: [
    {
      q: { en: 'The tip is covered with a cap and light comes from one side. The seedling…', vi: 'Chụp mũ che đỉnh ngọn rồi chiếu sáng một phía. Cây mầm…' },
      options: [{ en: 'grows straight', vi: 'mọc thẳng' }, { en: 'bends towards the light', vi: 'uốn về phía ánh sáng' }, { en: 'stops growing', vi: 'ngừng sinh trưởng' }],
      answer: 0,
    },
    {
      q: { en: 'A shoot bends towards light because…', vi: 'Ngọn cây uốn về phía ánh sáng vì…' },
      options: [{ en: 'cells on the shaded side elongate faster (more auxin)', vi: 'tế bào phía tối kéo dài nhanh hơn (nhiều auxin hơn)' }, { en: 'cells on the lit side elongate faster', vi: 'tế bào phía sáng kéo dài nhanh hơn' }, { en: 'light pulls the shoot', vi: 'ánh sáng kéo ngọn cây' }],
      answer: 0,
    },
    {
      q: { en: 'Removing the tip stops bending. This shows that…', vi: 'Cắt bỏ đỉnh ngọn thì cây không uốn. Điều này chứng tỏ…' },
      options: [{ en: 'the tip makes the growth substance (auxin)', vi: 'đỉnh ngọn tạo ra chất kích thích sinh trưởng (auxin)' }, { en: 'the roots sense light', vi: 'rễ cảm nhận ánh sáng' }, { en: 'light kills the seedling', vi: 'ánh sáng làm chết cây' }],
      answer: 0,
    },
  ],
};
export default sim;
