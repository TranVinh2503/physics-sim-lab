/* Thống kê cho thực nghiệm một nhóm (pre–post), POE, khảo sát. Không phụ thuộc thư viện ngoài,
   có kiểm thử đối chiếu với giá trị chuẩn trong tests/stats.test.ts. */

export const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);

/** Độ lệch chuẩn mẫu (chia n − 1). */
export const sd = (a: number[]) => {
  if (a.length < 2) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
};

const variance = (a: number[]) => sd(a) ** 2;

/* ---------- hàm đặc biệt ---------- */
function lgamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x;
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  let s = 1.000000000190015;
  for (const ci of c) s += ci / ++y;
  return -t + Math.log((2.5066282746310005 * s) / x);
}

function betacf(a: number, b: number, x: number) {
  const MAXIT = 300, EPS = 3e-14, FPMIN = 1e-300;
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Hàm beta không đầy đủ chuẩn hoá I_x(a, b). */
export function ibeta(x: number, a: number, b: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** p hai phía của phân phối Student t. */
export const tTwoTailed = (t: number, df: number) => ibeta(df / (df + t * t), df / 2, 0.5);

/** Giá trị tới hạn t (hai phía) bằng chia đôi. */
export function tCritical(df: number, alpha = 0.05) {
  let lo = 0, hi = 100;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (tTwoTailed(mid, df) > alpha) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Phân phối chuẩn tắc: p hai phía. */
export function zTwoTailed(z: number) {
  // Abramowitz–Stegun 7.1.26
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 1 - erf;
}

/* ---------- kiểm định ---------- */
export type PairedResult = {
  n: number; meanPre: number; meanPost: number; sdPre: number; sdPost: number;
  meanDiff: number; sdDiff: number; t: number; df: number; p: number;
  ciLow: number; ciHigh: number; dz: number; dav: number;
};

/** Kiểm định t ghép cặp + khoảng tin cậy 95% + Cohen's d (d_z và d_av). */
export function pairedT(pre: number[], post: number[]): PairedResult | null {
  const n = Math.min(pre.length, post.length);
  if (n < 2) return null;
  const diff = post.slice(0, n).map((x, i) => x - pre[i]);
  const md = mean(diff), sdd = sd(diff), df = n - 1;
  const se = sdd / Math.sqrt(n);
  const t = se === 0 ? (md === 0 ? 0 : Infinity) : md / se;
  const p = isFinite(t) ? tTwoTailed(t, df) : 0;
  const tc = tCritical(df);
  const sdPre = sd(pre), sdPost = sd(post);
  return {
    n, meanPre: mean(pre), meanPost: mean(post), sdPre, sdPost,
    meanDiff: md, sdDiff: sdd, t, df, p,
    ciLow: md - tc * se, ciHigh: md + tc * se,
    dz: sdd === 0 ? NaN : md / sdd,
    dav: md / ((sdPre + sdPost) / 2 || NaN),
  };
}

/** Kiểm định Wilcoxon dấu-hạng (xấp xỉ chuẩn, hiệu chỉnh hạng bằng nhau) – dùng khi n nhỏ, phân phối lệch. */
export function wilcoxon(pre: number[], post: number[]) {
  const d = post.map((x, i) => x - pre[i]).filter((x) => x !== 0);
  const n = d.length;
  if (n < 1) return { n: 0, W: 0, z: 0, p: 1, r: 0 };
  const abs = d.map((x, i) => ({ a: Math.abs(x), s: Math.sign(x), i })).sort((p, q) => p.a - q.a);
  const ranks = new Array(n);
  let tie = 0;
  for (let i = 0; i < n; ) {
    let j = i;
    while (j + 1 < n && abs[j + 1].a === abs[i].a) j++;
    const r = (i + j + 2) / 2;
    for (let k = i; k <= j; k++) ranks[k] = r;
    const tcount = j - i + 1;
    tie += tcount ** 3 - tcount;
    i = j + 1;
  }
  let Wplus = 0;
  abs.forEach((x, k) => { if (x.s > 0) Wplus += ranks[k]; });
  const mu = (n * (n + 1)) / 4;
  const sigma = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24 - tie / 48);
  const z = sigma ? (Wplus - mu) / sigma : 0;
  return { n, W: Wplus, z, p: zTwoTailed(z), r: z / Math.sqrt(n) };
}

/** Kiểm định McNemar chính xác (nhị thức) cho dữ liệu đúng/sai trước–sau. b: đúng→sai, c: sai→đúng. */
export function mcnemar(b: number, c: number) {
  const n = b + c;
  if (n === 0) return 1;
  const k = Math.min(b, c);
  let p = 0;
  for (let i = 0; i <= k; i++) p += Math.exp(lgamma(n + 1) - lgamma(i + 1) - lgamma(n - i + 1) - n * Math.LN2);
  return Math.min(1, 2 * p);
}

/** Learning gain chuẩn hoá của Hake: <g> = (post% − pre%) / (100 − pre%), tính trên trung bình lớp. */
export function hakeGain(prePct: number[], postPct: number[]) {
  const a = mean(prePct), b = mean(postPct);
  return a >= 100 ? NaN : (b - a) / (100 - a);
}
export const hakeLevel = (g: number) => (!isFinite(g) ? '—' : g >= 0.7 ? 'cao' : g >= 0.3 ? 'trung bình' : 'thấp');
export const effectLevel = (d: number) => {
  const x = Math.abs(d);
  return !isFinite(x) ? '—' : x >= 0.8 ? 'lớn' : x >= 0.5 ? 'trung bình' : x >= 0.2 ? 'nhỏ' : 'không đáng kể';
};

/** Cronbach's alpha. rows: mỗi hàng là một người, mỗi cột là một câu. */
export function cronbachAlpha(rows: number[][]) {
  const r = rows.filter((x) => x.every((v) => typeof v === 'number' && isFinite(v)));
  if (r.length < 2 || !r[0] || r[0].length < 2) return NaN;
  const k = r[0].length;
  const itemVar = Array.from({ length: k }, (_, j) => variance(r.map((x) => x[j]))).reduce((s, v) => s + v, 0);
  const totVar = variance(r.map((x) => x.reduce((s, v) => s + v, 0)));
  return totVar === 0 ? NaN : (k / (k - 1)) * (1 - itemVar / totVar);
}

/** KR-20 cho bài trắc nghiệm chấm 0/1. */
export function kr20(rows: (0 | 1)[][]) {
  if (rows.length < 2 || !rows[0] || rows[0].length < 2) return NaN;
  const k = rows[0].length, n = rows.length;
  let pq = 0;
  for (let j = 0; j < k; j++) {
    const p = rows.reduce((s, r) => s + r[j], 0) / n;
    pq += p * (1 - p);
  }
  const tot = rows.map((r) => r.reduce<number>((s, v) => s + v, 0));
  const v = tot.reduce((s, x) => s + (x - mean(tot)) ** 2, 0) / n; // phương sai tổng thể theo công thức KR-20 gốc
  return v === 0 ? NaN : (k / (k - 1)) * (1 - pq / v);
}

/** Điểm SUS (0–100) từ 10 câu, mỗi câu 1..5. Câu lẻ tích cực, câu chẵn tiêu cực. */
export function susScore(a: number[]) {
  if (a.length !== 10) return NaN;
  return a.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
}
export const susGrade = (s: number) => (!isFinite(s) ? '—' : s >= 80.3 ? 'A (rất tốt)' : s >= 68 ? 'B–C (trên trung bình)' : s >= 51 ? 'D (dưới trung bình)' : 'F (kém)');

/** Độ khó (tỉ lệ đúng) và độ phân biệt (nhóm 27% trên − dưới) của từng câu. */
export function itemAnalysis(rows: (0 | 1)[][]) {
  if (!rows.length) return [];
  const k = rows[0].length;
  const order = rows.map((r) => ({ r, t: r.reduce<number>((s, v) => s + v, 0) })).sort((a, b) => b.t - a.t);
  const g = Math.max(1, Math.round(rows.length * 0.27));
  const top = order.slice(0, g), bot = order.slice(-g);
  return Array.from({ length: k }, (_, j) => ({
    p: rows.reduce((s, r) => s + r[j], 0) / rows.length,
    D: top.reduce((s, x) => s + x.r[j], 0) / g - bot.reduce((s, x) => s + x.r[j], 0) / g,
  }));
}

export const fmt = (x: number, d = 2) => (x === undefined || x === null || !isFinite(x) ? '—' : x.toFixed(d).replace('.', ','));
export const fmtP = (p: number) => (!isFinite(p) ? '—' : p < 0.001 ? '< 0,001' : p.toFixed(3).replace('.', ','));

/** Hệ số tương quan Pearson + p hai phía. */
export function pearson(x: number[], y: number[]) {
  const n = Math.min(x.length, y.length);
  if (n < 3) return { r: NaN, p: NaN, n };
  const mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN;
  const t = r * Math.sqrt((n - 2) / Math.max(1e-12, 1 - r * r));
  return { r, p: isFinite(t) ? tTwoTailed(t, n - 2) : NaN, n };
}
