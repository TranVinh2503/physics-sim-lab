/* Lõi dùng chung cho mọi mô phỏng: ngôn ngữ hiện tại, định dạng số, tiện ích vẽ canvas. */
export type Lang = 'vi' | 'en' | 'both';
export type Bi = { en: string; vi: string };

let current: Lang = 'both';
export const setEngineLang = (l: Lang) => { current = l; };
export const lang = (): Lang => current;

/** Chữ vẽ trên canvas: chỉ một ngôn ngữ. Chế độ song ngữ dùng tiếng Anh để luyện. */
export const pick = (o: Bi) => (current === 'vi' ? o.vi : o.en);

/** Tiếng Anh dùng dấu chấm, tiếng Việt dùng dấu phẩy thập phân. */
export const num = (x: number, d = 2, l: Lang | string = 'en') => {
  if (!isFinite(x)) return '—';
  if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
  const s = x.toFixed(d);
  return l === 'vi' ? s.replace('.', ',') : s;
};
/** Số theo ngôn ngữ đang chọn trên canvas. */
export const n = (x: number, d = 2) => num(x, d, current);

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const deg = Math.PI / 180;

type Ctx = CanvasRenderingContext2D;
type TextOpt = { size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline; color?: string; bg?: string };

export const draw = {
  font: (size = 13, weight = 500) => `${weight} ${size}px "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif`,

  arrow(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, width = 3) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const head = Math.min(12, len * 0.45), a = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - head * 0.7 * Math.cos(a), y2 - head * 0.7 * Math.sin(a));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.42), y2 - head * Math.sin(a - 0.42));
    ctx.lineTo(x2 - head * Math.cos(a + 0.42), y2 - head * Math.sin(a + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  text(ctx: Ctx, txt: string, x: number, y: number, opt: TextOpt = {}) {
    ctx.save();
    ctx.font = draw.font(opt.size || 13, opt.weight || 500);
    ctx.textAlign = opt.align || 'left';
    ctx.textBaseline = opt.base || 'middle';
    if (opt.bg) {
      const w = ctx.measureText(txt).width, h = (opt.size || 13) + 8;
      let bx = x - 4;
      if (ctx.textAlign === 'center') bx = x - w / 2 - 4;
      if (ctx.textAlign === 'right') bx = x - w - 4;
      ctx.fillStyle = opt.bg;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, y - h / 2, w + 8, h, 5); else ctx.rect(bx, y - h / 2, w + 8, h);
      ctx.fill();
    }
    ctx.fillStyle = opt.color || '#1d2433';
    ctx.fillText(txt, x, y);
    ctx.restore();
  },

  dashed(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color = '#9aa3b5', width = 1.5, dash = [6, 5]) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  },

  /** Bước chia trục đẹp: 1, 2, 5 × 10^n */
  niceStep(range: number, target = 6) {
    const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  },

  bg(ctx: Ctx, W: number, H: number, color = '#fbfcff') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  },

  /** Khung đồ thị nhỏ: trục, nhãn, các đường dữ liệu. series: [{pts:[[x,y]], color}] */
  plot(ctx: Ctx, x0: number, y0: number, w: number, h: number, o: {
    xMax: number; yMin?: number; yMax: number; xLabel: string; yLabel: string;
    series: { pts: number[][]; color: string; width?: number; fill?: string }[];
    marker?: number[] | null; title?: string;
  }) {
    const yMin = o.yMin ?? 0;
    const X = (x: number) => x0 + (x / (o.xMax || 1)) * w;
    const Y = (y: number) => y0 + h - ((y - yMin) / (o.yMax - yMin || 1)) * h;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = '#dfe4ee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x0 - 40, y0 - 24, w + 52, h + 52, 10); else ctx.rect(x0 - 40, y0 - 24, w + 52, h + 52);
    ctx.fill();
    ctx.stroke();
    // lưới + vạch
    const ys = draw.niceStep(o.yMax - yMin, 4);
    ctx.strokeStyle = '#eef1f6';
    for (let v = Math.ceil(yMin / ys) * ys; v <= o.yMax + 1e-9; v += ys) {
      ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x0 + w, Y(v)); ctx.stroke();
      draw.text(ctx, num(v, ys < 1 ? 1 : 0, current), x0 - 5, Y(v), { align: 'right', size: 10, color: '#8a91a6' });
    }
    const xs = draw.niceStep(o.xMax, 5);
    for (let v = 0; v <= o.xMax + 1e-9; v += xs) draw.text(ctx, num(v, xs < 1 ? 1 : 0, current), X(v), y0 + h + 10, { align: 'center', size: 10, color: '#8a91a6' });
    ctx.strokeStyle = '#9aa3b5';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + h); ctx.lineTo(x0 + w, y0 + h); ctx.stroke();
    if (yMin < 0) draw.dashed(ctx, x0, Y(0), x0 + w, Y(0), '#b9c0d0', 1, [3, 3]);
    draw.text(ctx, o.yLabel, x0 - 34, y0 - 12, { size: 11, weight: 700, color: '#4b5470' });
    draw.text(ctx, o.xLabel, x0 + w, y0 + h + 22, { size: 11, weight: 600, color: '#4b5470', align: 'right' });
    if (o.title) draw.text(ctx, o.title, x0 + w, y0 - 12, { size: 11, weight: 700, color: '#4b5470', align: 'right' });
    ctx.beginPath(); ctx.rect(x0, y0 - 2, w + 2, h + 4); ctx.clip();
    o.series.forEach((s) => {
      if (!s.pts.length) return;
      if (s.fill) {
        ctx.fillStyle = s.fill;
        ctx.beginPath();
        ctx.moveTo(X(s.pts[0][0]), Y(Math.max(yMin, 0)));
        s.pts.forEach(([x, y]) => ctx.lineTo(X(x), Y(y)));
        ctx.lineTo(X(s.pts[s.pts.length - 1][0]), Y(Math.max(yMin, 0)));
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width || 2.2;
      ctx.beginPath();
      s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.stroke();
    });
    if (o.marker) {
      ctx.fillStyle = '#ef4b4b';
      ctx.beginPath(); ctx.arc(X(o.marker[0]), Y(o.marker[1]), 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** Cột năng lượng/giá trị: items [{label, value, color}] vẽ chung một thang. */
  bars(ctx: Ctx, x0: number, y0: number, w: number, h: number, items: { label: string; value: number; color: string }[], vMax: number, unit = '') {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = '#dfe4ee';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x0 - 8, y0 - 8, w + 16, h + 46, 10); else ctx.rect(x0 - 8, y0 - 8, w + 16, h + 46);
    ctx.fill(); ctx.stroke();
    const bw = w / items.length;
    items.forEach((it, i) => {
      const bh = Math.max(0, Math.min(1, it.value / (vMax || 1))) * h;
      const x = x0 + i * bw + bw * 0.18;
      ctx.fillStyle = it.color;
      ctx.fillRect(x, y0 + h - bh, bw * 0.64, bh);
      draw.text(ctx, num(it.value, it.value >= 100 ? 0 : 1, current) + unit, x + bw * 0.32, y0 + h - bh - 9, { align: 'center', size: 10.5, weight: 700, color: '#3c4257' });
      draw.text(ctx, it.label, x + bw * 0.32, y0 + h + 14, { align: 'center', size: 11, weight: 700, color: it.color });
    });
    ctx.restore();
  },
};

export const D = draw;
