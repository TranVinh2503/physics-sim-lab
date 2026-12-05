/* Vẽ nhiễm sắc thể dùng chung cho nguyên phân và giảm phân.
   Mỗi cặp tương đồng: một chiếc từ mẹ (đỏ), một chiếc từ bố (xanh); các cặp khác nhau về kích thước. */
import { draw as D, pick } from '../../engine/core';

export const MOM = ['#e2533f', '#e98b3a', '#d6457a', '#c0392b'];
export const DAD = ['#2f7bc8', '#3aa0b8', '#5b6fd6', '#1d5fa0'];
export const LEN = [1, 0.8, 0.62, 0.48];

/** Một crômatit (thanh bo tròn), có thể hai màu (đoạn trao đổi chéo ở đầu mút). */
function chromatid(ctx, x, y, len, w, color, tip, tipFrac = 0.35) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - len / 2, w, len, w / 2); ctx.fill();
  if (tip) { ctx.fillStyle = tip; ctx.beginPath(); ctx.roundRect(x - w / 2, y + len / 2 - len * tipFrac, w, len * tipFrac, w / 2); ctx.fill(); }
}
/**
 * Vẽ một NST tại (x, y), dài len (px), góc rot.
 * kind 'X' = NST kép (2 crômatit dính ở tâm động), 'I' = NST đơn.
 * tips: màu đầu mút của từng crômatit (trao đổi chéo), có thể bỏ trống.
 */
export function chromosome(ctx, x, y, len, color, kind = 'X', rot = 0, tips = []) {
  const w = Math.max(4, len * 0.16);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (kind === 'X') { chromatid(ctx, -w * 0.55, 0, len, w, color, tips[0]); chromatid(ctx, w * 0.55, 0, len, w, color, tips[1]); }
  else chromatid(ctx, 0, 0, len, w, color, tips[0]);
  ctx.fillStyle = '#2b2f38'; ctx.beginPath(); ctx.arc(0, -len * 0.12, w * 0.45, 0, Math.PI * 2); ctx.fill(); // tâm động
  ctx.restore();
}

/** Thoi phân bào từ hai cực tới các điểm. */
export function spindle(ctx, poles, targets, alpha = 0.5) {
  ctx.save(); ctx.strokeStyle = `rgba(120,130,150,${alpha})`; ctx.lineWidth = 1;
  poles.forEach(([px, py]) => targets.forEach(([tx, ty]) => { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke(); }));
  poles.forEach(([px, py]) => { ctx.fillStyle = '#6b7280'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}

/** Màng tế bào (elip), có thể thắt eo ở giữa (pinch 0–1). */
export function cellOutline(ctx, cx, cy, rx, ry, pinch = 0, fill = '#fdf6ea') {
  ctx.save(); ctx.fillStyle = fill; ctx.strokeStyle = '#d19b5a'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const squeeze = 1 - pinch * Math.exp(-Math.pow(c / 0.28, 2));
    ctx.lineTo(cx + c * rx, cy + s * ry * squeeze);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

/** Bảng đếm theo kì: hàng đang xét được tô sáng. rows: [tên kì, NST đơn, NST kép, crômatit, tâm động]. */
export function countTable(ctx, x, y, w, rows, cur) {
  /* tiêu đề cột viết 2 dòng cho vừa cột hẹp */
  const cols = [[pick({ en: 'Phase', vi: 'Kì' }), ''], [pick({ en: 'Single', vi: 'NST' }), pick({ en: 'chr.', vi: 'đơn' })], [pick({ en: 'Double', vi: 'NST' }), pick({ en: 'chr.', vi: 'kép' })], [pick({ en: 'Chro-', vi: 'Crô-' }), pick({ en: 'matids', vi: 'matit' })], [pick({ en: 'Centro-', vi: 'Tâm' }), pick({ en: 'meres', vi: 'động' })]];
  const cw = [w * 0.32, w * 0.17, w * 0.17, w * 0.17, w * 0.17], rh = 22;
  let cx = x; cols.forEach(([a, b], i) => { D.text(ctx, a, cx + (i ? cw[i] / 2 : 0), y - 7, { size: 10.5, weight: 800, align: i ? 'center' : 'left', color: '#4b5470' }); if (b) D.text(ctx, b, cx + cw[i] / 2, y + 6, { size: 10.5, weight: 800, align: 'center', color: '#4b5470' }); cx += cw[i]; });
  y += 6;
  rows.forEach((r, j) => {
    const yy = y + 20 + j * rh;
    if (j === cur) { ctx.fillStyle = '#fff3cf'; ctx.fillRect(x - 6, yy - rh / 2, w + 6, rh); }
    let xx = x; r.forEach((v, i) => { D.text(ctx, String(v), xx + (i ? cw[i] / 2 : 0), yy, { size: 11.5, weight: j === cur ? 800 : 500, align: i ? 'center' : 'left' }); xx += cw[i]; });
  });
}
