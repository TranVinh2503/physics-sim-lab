/* Cảnh 3D: đo lường và động học (chương I–II lớp 10). */
import { draw as D, n, pick, deg } from '@bpl/shared/engine/core';
import { errorStats, getTrials, METHOD_INFO } from '@bpl/shared/sims/measurement';
import { getGhosts } from '@bpl/shared/sims/projectile';
import { COLOR, V, hudPlot, panel, type View3D, type Vec } from './kit';

/* ---------- Sai số phép đo: thả bi trên giá, đo thời gian rơi ---------- */
export const measurement: View3D = (k, s) => {
  const h = s.h, r = 0.04;
  k.box(1.4, 0.06, 0.9, COLOR.wood, [0, -0.03, 0]);
  k.box(0.05, h + 0.25, 0.05, COLOR.metal, [-0.28, (h + 0.25) / 2, 0], { metal: 0.7, rough: 0.3 });
  k.box(0.36, 0.04, 0.05, COLOR.metal, [-0.12, h + 0.2, 0], { metal: 0.7, rough: 0.3 });
  k.box(0.07, 0.05, 0.07, COLOR.dark, [0, h + 0.14, 0]); // nam châm giữ bi
  k.ruler([-0.22, 0, 0.06], [-0.22, h, 0.06], h, h > 1.2 ? 0.5 : 0.2, { unit: 'm', fmt: (x) => n(x, 1), tick: [0.06, 0, 0] });
  if (s.method === 'gate') [h - 0.02, 0.06].forEach((y) => {
    k.box(0.05, 0.08, 0.05, COLOR.red, [-0.1, y, 0]); k.box(0.05, 0.08, 0.05, COLOR.red, [0.1, y, 0]);
    k.cyl(0.004, 0.004, 0.2, COLOR.red, [0, y, 0], { emissive: COLOR.red, opacity: 0.8 }).rotation.z = Math.PI / 2;
  });
  const ball = k.sphere(r, COLOR.blue, [0, h, 0], { metal: 0.5, rough: 0.25 });
  k.label(pick(METHOD_INFO[s.method as 'hand' | 'gate']), [0.3, h + 0.2, 0], { color: COLOR.dark });
  const t = k.label('', [0.25, 0.12, 0], { color: COLOR.blue });
  return {
    camera: { pos: [1.1, h * 0.65 + 0.3, h + 1.1], target: [0.15, h / 2, 0] },
    update(s) { ball.position.y = Math.max(s.y, 0) + r; t.setText(`t = ${n(s.t, 2)} s`); },
    hud(ctx, W, H, s) {
      const list = getTrials(), inst = METHOD_INFO[s.method as 'hand' | 'gate'].inst, dec = s.method === 'gate' ? 3 : 2, st = errorStats(list, inst);
      const w = Math.min(300, W * 0.45), rows = Math.min(list.length, Math.floor((H - 150) / 20)), hh = 96 + Math.max(rows, 1) * 20, x = W - w - 12, y = 12;
      panel(ctx, x, y, w, hh);
      D.text(ctx, pick({ en: 'Trial', vi: 'Lần đo' }), x + 14, y + 20, { weight: 700, size: 12, color: '#4b5470' });
      D.text(ctx, 't (s)', x + w * 0.45, y + 20, { weight: 700, size: 12, color: '#4b5470', align: 'center' });
      D.text(ctx, '|t − t̄| (s)', x + w * 0.8, y + 20, { weight: 700, size: 12, color: '#4b5470', align: 'center' });
      if (!list.length) D.text(ctx, pick({ en: 'No measurements yet: press Measure', vi: 'Chưa có lần đo nào: bấm Đo' }), x + 14, y + 46, { color: '#9aa3b5', size: 12 });
      list.slice(-rows).forEach((v, i) => {
        const yy = y + 42 + i * 20;
        D.text(ctx, String(list.length - rows + i + 1), x + 14, yy, { size: 12 });
        D.text(ctx, n(v, dec), x + w * 0.45, yy, { size: 12, align: 'center' });
        D.text(ctx, n(Math.abs(v - st.mean), dec), x + w * 0.8, yy, { size: 12, align: 'center', color: '#7a8299' });
      });
      if (list.length) {
        D.text(ctx, `t̄ = ${n(st.mean, dec)} s  Δt = ${n(st.dAbs, dec)} s  δ = ${n(st.rel, 1)} %`, x + 14, y + hh - 38, { weight: 700, color: COLOR.green, size: 12 });
        D.text(ctx, `t = ${n(st.mean, dec)} ± ${n(st.dAbs, dec)} s`, x + 14, y + hh - 16, { weight: 700, color: COLOR.blue, size: 13 });
      }
    },
  };
};

/* ---------- Độ dịch chuyển và quãng đường: đi hai đoạn trên sân ---------- */
export const displacement: View3D = (k, s) => {
  const P = (x: number, y: number): Vec => [x, 0.03, -y]; // Đông = +x, Bắc = −z
  const end = [s.d1 + s.d2 * Math.cos(s.th), s.d2 * Math.sin(s.th)];
  const xs = [0, s.d1, end[0]], ys = [0, 0, end[1]];
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = Math.max(...ys) / 2, span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys), 8);
  k.ground(span + 12, span + 12, '#e4ecd8', { grid: 1, x: cx, z: -cy });
  k.line([P(0, 0), P(s.d1, 0), P(end[0], end[1])], '#8c977c', { dashed: true });
  k.sphere(0.25, COLOR.green, P(0, 0));
  k.label(pick({ en: 'Start', vi: 'Xuất phát' }), P(0, -0.9), { color: COLOR.green });
  const nArrow = k.arrow(COLOR.dark, 0.06).set(P(cx + span / 2 + 2, cy), [0, 0, -2]);
  k.label(pick({ en: 'N', vi: 'Bắc' }), V(...P(cx + span / 2 + 2, cy + 2.6)), { color: COLOR.dark });
  void nArrow;
  const walked = k.tube([P(0, 0), P(0.01, 0)], COLOR.orange, 0.09);
  const disp = k.arrow(COLOR.blue, 0.09);
  const man = k.group();
  k.cyl(0.18, 0.22, 0.9, COLOR.red, [0, 0.45, 0], undefined, man); k.sphere(0.17, '#f2c9a0', [0, 1.05, 0], undefined, man);
  const lab = k.label('', [0, 2, 0], { parent: man });
  const pos = (t: number) => {
    const d = Math.min(t * 2, s.d1 + s.d2);
    return d <= s.d1 ? [d, 0] : [s.d1 + (d - s.d1) * Math.cos(s.th), (d - s.d1) * Math.sin(s.th)];
  };
  return {
    camera: { pos: [cx, span * 0.95 + 4, -cy + span * 0.9 + 5], target: [cx, 0, -cy] },
    update(s) {
      const [x, y] = pos(s.t), d = Math.min(s.t * 2, s.d1 + s.d2);
      const pts: Vec[] = [P(0, 0)]; if (d > s.d1) pts.push(P(s.d1, 0)); pts.push(P(x, y));
      if (d > 0.05) walked.setPoints(pts.length === 2 ? [pts[0], P((x) / 2, y / 2), pts[1]] : pts);
      walked.visible = d > 0.05;
      disp.set(P(0, 0), [x, 0, -y]);
      man.position.set(x, 0, -y);
      lab.setText(`s = ${n(d, 1)} m · |d| = ${n(Math.hypot(x, y), 1)} m`);
    },
  };
};

/* ---------- Thuyền qua sông ---------- */
export const velocity: View3D = (k, s, p) => {
  const W = 60, b = (p.beta as number) * deg, drift = s.vx * s.T;
  const x0 = Math.min(0, drift) - 20, x1 = Math.max(0, drift) + 20, cx = (x0 + x1) / 2, L = x1 - x0;
  k.box(L, 0.4, W, '#5aa9dc', [cx, -0.3, -W / 2], { opacity: 0.85, rough: 0.15 });
  k.box(L, 1, 14, '#9cc47a', [cx, -0.1, 7]); k.box(L, 1, 14, '#9cc47a', [cx, -0.1, -W - 7]);
  k.label(pick({ en: 'Far bank', vi: 'Bờ bên kia' }), [x0 + 6, 1, -W - 3]);
  k.label(pick({ en: 'Start bank', vi: 'Bờ xuất phát' }), [x0 + 6, 1, 3]);
  k.line([[0, 0.05, 0], [0, 0.05, -W]], COLOR.dark, { dashed: true });
  const ripples = Array.from({ length: 28 }, (_, i) => k.box(2.2, 0.03, 0.18, '#ffffff', [x0 + ((i * 37) % L), 0.02, -4 - ((i * 13) % (W - 8))], { opacity: 0.7 }));
  const trail = k.tube([[0, 0.1, 0], [0.01, 0.1, 0]], COLOR.orange, 0.25);
  const boat = k.group();
  const hull = k.group(undefined, boat);
  k.box(1.6, 0.7, 4, '#8a4b1f', [0, 0.35, 0], undefined, hull);
  k.cyl(0, 0.8, 1.6, '#8a4b1f', [0, 0.35, -2.8], undefined, hull).rotation.x = -Math.PI / 2;
  hull.rotation.y = b; // mũi thuyền theo hướng lái
  const vs = 2.2;
  const aB = k.arrow(COLOR.blue, 0.22), aW = k.arrow(COLOR.teal, 0.22), aR = k.arrow(COLOR.pink, 0.26);
  const lb = k.label(pick({ en: 'boat rel. water', vi: 'thuyền so với nước' }), [0, 0, 0], { color: COLOR.blue, size: 12 });
  const lw = k.label(pick({ en: 'water rel. bank', vi: 'nước so với bờ' }), [0, 0, 0], { color: COLOR.teal, size: 12 });
  const lr = k.label(pick({ en: 'boat rel. bank', vi: 'thuyền so với bờ' }), [0, 0, 0], { color: COLOR.pink, size: 12 });
  return {
    camera: { pos: [cx - L * 0.05, W * 0.95, 30], target: [cx, 0, -W / 2] },
    update(s, p) {
      const o = V(s.x, 1.6, -s.y);
      boat.position.set(s.x, 0, -s.y);
      ripples.forEach((r, i) => { r.position.x = x0 + ((((i * 37) + s.t * (p.vw as number) * 3) % L) + L) % L; });
      if (s.trail.length > 1) trail.setPoints([...s.trail.map(([x, y]: number[]) => [x, 0.15, -y] as Vec), [s.x, 0.15, -s.y]]);
      const vb = V(-(p.vb as number) * Math.sin(b), 0, -(p.vb as number) * Math.cos(b)).multiplyScalar(vs);
      const vw = V(p.vw as number, 0, 0).multiplyScalar(vs), vr = V(s.vx, 0, -s.vy).multiplyScalar(vs);
      aB.set(o, vb); aW.set(o, vw); aR.set(o, vr);
      lb.position.copy(o.clone().add(vb).add(V(0, 1.4, 0)));
      lw.position.copy(o.clone().add(vw).add(V(0, 1.4, 0)));
      lr.position.copy(o.clone().add(vr).add(V(0, 2.6, 0)));
    },
  };
};

/* ---------- Đồ thị độ dịch chuyển – thời gian: hai xe trên đường ---------- */
const car = (k: Parameters<View3D>[0], color: string) => {
  const g = k.group();
  k.box(2.4, 0.7, 1.2, color, [0, 0.55, 0], undefined, g);
  k.box(1.3, 0.55, 1.1, '#dfe8ff', [-0.15, 1.15, 0], { opacity: 0.85 }, g);
  [[-0.8, 0.55], [0.8, 0.55], [-0.8, -0.55], [0.8, -0.55]].forEach(([x, z]) => { k.cyl(0.3, 0.3, 0.2, '#1f2433', [x, 0.3, z], undefined, g).rotation.x = Math.PI / 2; });
  return g;
};
export const motionGraph: View3D = (k, s, p) => {
  const S = 0.1, X0 = -100, X1 = 200; // 1 đơn vị = 10 m
  k.ground(46, 20, COLOR.ground, { x: 5 });
  k.box((X1 - X0) * S + 4, 0.06, 5, '#4a4f5c', [5, 0.01, 0]);
  for (let x = X0; x <= X1; x += 10) k.box(0.6, 0.02, 0.12, '#f5d76e', [x * S, 0.05, 0]);
  for (let x = X0; x <= X1; x += 50) k.label(`${x} m`, [x * S, 0.1, 3.1], { size: 11, color: '#5b6478', bg: false });
  const A = car(k, COLOR.blue), B = car(k, COLOR.red);
  A.position.z = -1.2; B.position.z = 1.2;
  if ((p.vB as number) < 0) B.rotation.y = Math.PI; if ((p.vA as number) < 0) A.rotation.y = Math.PI;
  const la = k.label('A', [0, 2.2, 0], { color: COLOR.blue, parent: A }), lb = k.label('B', [0, 2.2, 0], { color: COLOR.red, parent: B });
  void la; void lb;
  const meet = p.vA === p.vB ? null : ((p.xB as number) - (p.xA as number)) / ((p.vA as number) - (p.vB as number));
  return {
    camera: { pos: [5, 14, 22], target: [5, 0, 0] },
    update(s, p) {
      const clampX = (x: number) => Math.max(X0, Math.min(X1, x)) * S;
      A.position.x = clampX((p.xA as number) + (p.vA as number) * s.t);
      B.position.x = clampX((p.xB as number) + (p.vB as number) * s.t);
    },
    hud(ctx, W, H, s, p) {
      const ser = (x0: number, v: number) => { const pts: number[][] = []; for (let t = 0; t <= s.t + 1e-9; t += 0.1) pts.push([t, x0 + v * t]); return pts; };
      hudPlot(ctx, W, H, {
        xMax: 20, yMin: X0, yMax: X1, xLabel: 't (s)', yLabel: 'x (m)',
        title: meet !== null && meet >= 0 && meet <= s.t ? `${pick({ en: 'Meet', vi: 'Gặp nhau' })}: t = ${n(meet, 1)} s` : undefined,
        series: [
          { pts: [[0, p.xA as number], [20, (p.xA as number) + (p.vA as number) * 20]], color: COLOR.blue + '30', width: 1.5 },
          { pts: [[0, p.xB as number], [20, (p.xB as number) + (p.vB as number) * 20]], color: COLOR.red + '30', width: 1.5 },
          { pts: ser(p.xA as number, p.vA as number), color: COLOR.blue, width: 3 }, { pts: ser(p.xB as number, p.vB as number), color: COLOR.red, width: 3 },
        ],
      }, { w: 380, h: 230 });
    },
  };
};

/* ---------- Chuyển động thẳng biến đổi đều ---------- */
export const uniformAccel: View3D = (k, s, p) => {
  const v0 = p.v0 as number, a = p.a as number;
  const dMax = Math.max(v0 * s.tEnd + 0.5 * a * s.tEnd * s.tEnd, 10), S = 40 / dMax; // đường dài 40 đơn vị
  k.ground(56, 18, COLOR.ground, { x: 20 });
  k.box(48, 0.06, 5, '#4a4f5c', [20, 0.01, 0]);
  k.ruler([0, 0.06, 2.8], [40, 0.06, 2.8], dMax, D.niceStep(dMax, 8), { unit: 'm', fmt: (x) => n(x, 0), tick: [0, 0, 0.25] });
  const posts = Array.from({ length: 11 }, () => { const m = k.cyl(0.08, 0.08, 0.9, COLOR.blue, [0, 0.45, -2.2], { opacity: 0.55 }); m.visible = false; return m; });
  const c = car(k, COLOR.blue);
  const acc = k.arrow(COLOR.pink, 0.1), lab = k.label('', [0, 3.2, 0], { parent: c });
  return {
    camera: { pos: [20, 15, 33], target: [20, 1, 0] },
    update(s) {
      c.position.x = s.d * S;
      posts.forEach((m, i) => { m.visible = i >= 1 && i <= s.t; m.position.x = (v0 * i + 0.5 * a * i * i) * S; });
      acc.set(V(s.d * S, 2.4, 0), [Math.sign(a) * Math.min(Math.abs(a) * 0.9, 4), 0, 0]);
      lab.setText(`v = ${n(s.v, 1)} m/s`);
    },
    hud(ctx, W, H, s) {
      const vmax = Math.max(v0, v0 + a * s.tEnd, 1) * 1.15;
      hudPlot(ctx, W, H, { xMax: 10, yMax: vmax, xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Area = displacement', vi: 'Diện tích = độ dịch chuyển' }), series: [{ pts: s.vt, color: COLOR.blue, width: 3, fill: 'rgba(47,91,234,.14)' }], marker: [s.t, s.v] });
    },
  };
};

/* ---------- Sự rơi tự do: hai quả bóng thả từ tháp ---------- */
export const freeFall: View3D = (k, s, p) => {
  const h = s.h, r = Math.max(0.25, h * 0.022), gap = Math.max(1.2, h * 0.09);
  const COLORS = [COLOR.blue, COLOR.red];
  k.ground(h * 1.6 + 8, h * 1.2 + 8, s.g < 5 ? '#d9d6d0' : COLOR.ground, { grid: D.niceStep(h, 6) });
  k.box(gap * 3.2, 0.3, 1.2, COLOR.metal, [0, h + r * 2 + 0.15, -r * 2]); // giá thả
  k.box(0.3, h + r * 2, 0.3, COLOR.metal, [-gap * 1.6, (h + r * 2) / 2, -r * 2]);
  k.ruler([-gap * 1.3, 0, 0], [-gap * 1.3, h, 0], h, D.niceStep(h, 6), { unit: 'm', fmt: (x) => n(x, 0), tick: [-gap * 0.12, 0, 0] });
  if (!s.air) {
    k.cyl(gap * 1.15, gap * 1.15, h + r * 3, '#cfe0ff', [gap * 0.5, (h + r * 3) / 2, 0], { opacity: 0.18, rough: 0.05 });
    k.label(pick({ en: 'Vacuum tube', vi: 'Ống chân không' }), [gap * 0.5, h + r * 4, 0], { color: COLOR.purple });
  }
  const xs = [0, gap];
  const balls = s.balls.map((b: { m: number }, i: number) => {
    const m = k.sphere(r * (0.85 + 0.15 * Math.cbrt(b.m / 5)), COLORS[i], [xs[i], h + r, 0], { metal: 0.3, rough: 0.3 });
    k.label(`${i ? 'B' : 'A'} · ${n(b.m, 1)} kg`, [xs[i], h + r * 4.2, 0], { color: COLORS[i] });
    return m;
  });
  const marks: ReturnType<typeof k.sphere>[][] = [[], []];
  const tl = [0, 1].map((i) => k.label('', [xs[i], -r, r * 3], { color: COLORS[i] }));
  return {
    camera: { pos: [h * 0.75 + 4, h * 0.55 + 2, h * 1.05 + 6], target: [gap / 2, h / 2, 0] },
    update(s, p) {
      s.balls.forEach((b: { y: number; landed: boolean; tLand: number; marks: number[] }, i: number) => {
        balls[i].position.y = Math.max(b.y, 0) + r;
        while (marks[i].length < b.marks.length) marks[i].push(k.sphere(r, COLORS[i], [xs[i], b.marks[marks[i].length] + r, 0], { opacity: 0.22 }));
        marks[i].forEach((m) => (m.visible = !!p.strobe));
        tl[i].setText(b.landed ? `t = ${n(b.tLand, 2)} s` : '');
        tl[i].visible = b.landed;
      });
    },
    hud(ctx, W, H, s) {
      const tEnd = Math.max(...s.balls.map((b: { landed: boolean; tLand: number }) => (b.landed ? b.tLand : 0)), Math.sqrt((2 * s.h) / s.g) * (s.air ? 1.3 : 1.05), 0.5);
      hudPlot(ctx, W, H, { xMax: tEnd, yMax: Math.max(Math.sqrt(2 * s.g * s.h) * 1.1, 1), xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Speed – time', vi: 'Tốc độ – thời gian' }), series: s.vt.map((pts: number[][], i: number) => ({ pts, color: COLORS[i], width: 2.6 })) });
    },
  };
};

/* ---------- Chuyển động ném ---------- */
export const projectile: View3D = (k, s, p) => {
  const X = s.frame.X, Y = s.frame.Y, r = X * 0.014, h0 = s.h0;
  k.ground(X * 1.5, X * 0.8, COLOR.ground, { grid: D.niceStep(X, 8), x: X * 0.45 });
  if (h0 > 0) k.box(X * 0.06, h0, X * 0.06, '#b9a58a', [0, h0 / 2, 0]);
  k.ruler([0, 0.01, X * 0.06], [X, 0.01, X * 0.06], X, D.niceStep(X, 6), { unit: 'm', fmt: (x) => n(x, 0), tick: [0, 0, X * 0.015] });
  const cannon = k.cyl(r * 0.9, r * 1.1, r * 6, COLOR.dark, [0, h0 + r, 0], { metal: 0.6 });
  cannon.rotation.z = -(Math.PI / 2 - s.angle * deg); cannon.position.x = Math.cos(s.angle * deg) * r * 3; cannon.position.y = h0 + Math.sin(s.angle * deg) * r * 3;
  getGhosts().forEach((g: { trail: number[][]; angle: number }) => {
    if (g.trail === s.trail) return;
    k.line(g.trail.map(([x, y]) => [x, y, 0] as Vec), '#9aa3b5', { opacity: 0.7 });
    const [lx] = g.trail[g.trail.length - 1];
    k.label(`${g.angle}°`, [lx, r * 3, 0], { color: '#7a8299', size: 11 });
  });
  const ball = k.sphere(r, COLOR.orange, [0, h0, 0], { rough: 0.4 });
  const trail = k.tube([[0, h0, 0], [0.001, h0, 0]], COLOR.orange, r * 0.25);
  const ax = k.arrow(COLOR.blue, r * 0.25), ay = k.arrow(COLOR.green, r * 0.25), av = k.arrow(COLOR.pink, r * 0.3);
  const res = k.label('', [0, 0, 0], { color: COLOR.orange });
  const vk = (X * 0.18) / (p.v0 as number);
  return {
    camera: { pos: [X * 0.5, Y * 0.5 + X * 0.1, X * 0.85], target: [X * 0.5, Y * 0.3, 0] },
    update(s, p) {
      ball.position.set(s.x, s.y + r, 0);
      if (s.trail.length > 1) trail.setPoints([...s.trail.map(([x, y]: number[]) => [x, y + r * 0.3, 0] as Vec), [s.x, s.y + r * 0.3, 0]]);
      const o = V(s.x, s.y + r, 0), show = !!p.vec && !s.landed;
      ax.obj.visible = ay.obj.visible = av.obj.visible = show;
      if (show) { ax.set(o, [s.vx * vk, 0, 0]); ay.set(o, [0, s.vy * vk, 0]); av.set(o, [s.vx * vk, s.vy * vk, 0]); }
      res.position.set(s.x, s.y + r * 5, 0);
      res.setText(s.landed ? `L = ${n(s.R, 1)} m · H = ${n(s.H, 1)} m` : `x = ${n(s.x, 1)} m, y = ${n(s.y, 1)} m`);
    },
  };
};
