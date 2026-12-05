/* Cảnh 3D: dao động, sóng (lớp 11), dòng điện (lớp 11), khúc xạ ánh sáng (KHTN 9 / mở rộng). */
import * as THREE from 'three';
import { n, pick, deg } from '@bpl/shared/engine/core';
import { COLOR, V, type View3D, type Vec } from './kit';

/* ---------- Con lắc đơn ---------- */
export const pendulum: View3D = (k, _s, p) => {
  const L = p.L as number, top = L + 0.6, rb = 0.04 + 0.035 * Math.cbrt(p.m as number);
  const planet = p.g === 1.6 ? '#c9c9c9' : p.g === 24.8 ? '#e3c196' : COLOR.ground;
  k.ground(4, 3, planet);
  k.cyl(0.03, 0.03, top + 0.1, COLOR.dark, [-0.9, (top + 0.1) / 2, -0.3], { metal: 0.5 });
  k.box(1.1, 0.05, 0.05, COLOR.dark, [-0.4, top + 0.1, -0.3], { metal: 0.5 });
  k.box(0.05, 0.05, 0.35, COLOR.dark, [0, top + 0.1, -0.15], { metal: 0.5 });
  k.line([[0, top, 0], [0, top - L - 0.15, 0]], COLOR.grey, { dashed: true });
  const th0 = (p.th0 as number) * deg, arc: Vec[] = [];
  for (let t = -th0; t <= th0 + 1e-6; t += th0 / 30) arc.push([L * Math.sin(t), top - L * Math.cos(t), 0]);
  k.line(arc, COLOR.orange, { dashed: true, opacity: 0.7 });
  const str = k.line([[0, top, 0], [0, 0, 0]], '#4a4a4a');
  const bob = k.sphere(rb, COLOR.blue, [0, 0, 0], { metal: 0.6, rough: 0.25 });
  const lab = k.label('', [0, 0, 0]);
  return {
    camera: { pos: [0.4, top - L * 0.4, L * 1.6 + 1.3], target: [0, top - L * 0.6, 0] },
    update(s) {
      const P = V(L * Math.sin(s.th), top - L * Math.cos(s.th), 0);
      bob.position.copy(P); str.setPoints([V(0, top, 0), P]);
      lab.position.copy(P).add(V(0, -rb - 0.12, 0));
      lab.setText(`θ = ${n(s.th / deg, 1)}° · T ${pick({ en: 'measured', vi: 'đo' })} = ${s.Tm === null ? '…' : n(s.Tm, 2) + ' s'}`);
    },
  };
};

/* ---------- Sóng ngang trên dây (dãy hạt) ---------- */
export const waves: View3D = (k, _s, p) => {
  const LEN = 6, MARK = 2.5, NB = 61, f = p.f as number, v = p.v as number;
  const AS = 0.08; // 1 cm biên độ → 0,08 đơn vị cảnh (phóng to cho dễ thấy)
  k.ground(10, 4, '#e3efe9', { x: LEN / 2 });
  k.box(0.3, 0.8, 0.6, COLOR.dark, [-0.2, 0.4, 0], { metal: 0.4 });
  const rope = k.tube([[0, 1, 0], [LEN, 1, 0]], '#7a8299', 0.012);
  const balls = Array.from({ length: NB }, (_, i) => k.sphere(0.045, Math.abs((i * LEN) / (NB - 1) - MARK) < 1e-6 ? COLOR.red : COLOR.teal, [(i * LEN) / (NB - 1), 1, 0], { rough: 0.4 }));
  for (let x = 0; x <= LEN; x++) k.label(`${x} m`, [x, 0.15, 0.4], { size: 10, color: '#5b6478', bg: false });
  const lam = v / f;
  k.label(`λ = v/f = ${n(lam, 2)} m`, [LEN / 2, 1 + 3.6 * AS + 0.4, 0], { size: 13 });
  const markLab = k.label('', [MARK, 0, 0], { color: COLOR.red, size: 12 });
  return {
    camera: { pos: [LEN / 2 - 0.5, 2.2, 5.5], target: [LEN / 2, 1, 0] },
    update(s, p) {
      const h = s.hist as number[][], A = p.A as number, ff = p.f as number, vv = p.v as number;
      const phaseAt = (tau: number) => {
        if (tau < 0 || !h.length) return null;
        if (tau <= h[0][0]) return h[0][1] - 2 * Math.PI * ff * (h[0][0] - tau);
        let lo = 0, hi = h.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (h[m][0] <= tau) lo = m; else hi = m; }
        const [t0, p0] = h[lo], [t1, p1] = h[hi];
        return t1 === t0 ? p0 : p0 + ((p1 - p0) * (tau - t0)) / (t1 - t0);
      };
      const pts: Vec[] = [];
      balls.forEach((b, i) => {
        const x = (i * LEN) / (NB - 1), ph = phaseAt(s.t - x / vv), u = ph === null ? 0 : A * Math.sin(ph);
        b.position.y = 1 + u * AS; pts.push([x, b.position.y, 0]);
      });
      rope.setPoints(pts);
      const mb = balls[Math.round((MARK / LEN) * (NB - 1))];
      markLab.position.set(MARK, mb.position.y + 0.25, 0);
      markLab.setText(pick({ en: 'moves up–down only', vi: 'chỉ dao động lên–xuống' }));
    },
  };
};

/* ---------- Định luật Ohm cho toàn mạch ---------- */
export const ohm: View3D = (k, _s, p) => {
  const E = p.E as number, R = p.R as number, r = p.r as number, closed = !!p.closed;
  const I = closed ? E / (R + r) : 0, U = I * R;
  k.box(7, 0.2, 4.5, COLOR.wood, [0, -0.1, 0]);
  k.ground(14, 10, COLOR.ground, { y: -0.2 });
  // vòng dây: hình chữ nhật trên mặt bàn
  const C: Vec[] = [[-2.5, 0.08, 1.5], [2.5, 0.08, 1.5], [2.5, 0.08, -1.5], [-2.5, 0.08, -1.5], [-2.5, 0.08, 1.5]];
  k.tube(C, '#c46b2b', 0.03, { metal: 0.7, rough: 0.3 });
  // pin (cạnh trái), điện trở (cạnh phải), khoá K (cạnh trên), ampe kế (dưới), vôn kế song song R
  const bat = k.group([-2.5, 0.3, 0]);
  k.cyl(0.28, 0.28, 1.1, '#2b2f3a', [0, 0, 0], { metal: 0.3 }, bat).rotation.x = Math.PI / 2;
  k.cyl(0.29, 0.29, 0.35, '#e6b422', [0, 0, -0.4], { metal: 0.3 }, bat).rotation.x = Math.PI / 2;
  k.label(`E = ${n(E, 1)} V, r = ${n(r, 1)} Ω`, [-2.5, 0.9, 0], { color: COLOR.dark });
  const res = k.box(0.35, 0.35, 1.2, '#d9c08a', [2.5, 0.25, 0]);
  [-0.3, 0, 0.3].forEach((z) => k.box(0.37, 0.37, 0.07, '#b4472f', [2.5, 0.25, z], undefined));
  void res;
  k.label(`R = ${R} Ω`, [2.5, 0.85, 0]);
  const heat = Math.min(1, (I * I * R) / 20);
  if (heat > 0.05) k.sphere(0.5, '#ff7a3d', [2.5, 0.25, 0], { opacity: 0.12 + heat * 0.25, emissive: '#ff5a00' });
  const sw = k.box(0.9, 0.05, 0.08, COLOR.dark, [0, 0.12, -1.5], { metal: 0.6 });
  if (!closed) { sw.rotation.z = 0.5; sw.position.y = 0.32; }
  k.label(closed ? pick({ en: 'Switch K closed', vi: 'Khoá K đóng' }) : pick({ en: 'Switch K open', vi: 'Khoá K mở' }), [0, 0.7, -1.5]);
  const meter = (pos: Vec, txt: string, c: string) => {
    k.cyl(0.38, 0.38, 0.18, '#f6f7fb', pos, { rough: 0.3 });
    k.label(txt, [pos[0], pos[1] + 0.45, pos[2]], { color: c, size: 14 });
  };
  meter([0, 0.12, 1.5], `A: I = ${n(I, 2)} A`, COLOR.red);
  meter([3.5, 0.12, 0], `V: U = ${n(U, 2)} V`, COLOR.blue);
  k.line([[2.5, 0.1, 0.9], [3.5, 0.1, 0.9], [3.5, 0.1, 0.35]], COLOR.blue);
  k.line([[2.5, 0.1, -0.9], [3.5, 0.1, -0.9], [3.5, 0.1, -0.35]], COLOR.blue);
  // cực + của pin quay về phía sau (z < 0): dòng quy ước đi từ + qua cạnh sau → R → cạnh trước → cực −; electron đi ngược lại
  const per = 2 * (5 + 3), NE = 28;
  const pathAt = (d: number): Vec => {
    d = ((d % per) + per) % per;
    if (d < 5) return [-2.5 + d, 0.08, 1.5]; d -= 5;
    if (d < 3) return [2.5, 0.08, 1.5 - d]; d -= 3;
    if (d < 5) return [2.5 - d, 0.08, -1.5]; d -= 5;
    return [-2.5, 0.08, -1.5 + d];
  };
  const es = Array.from({ length: NE }, () => k.sphere(0.06, '#3fa9f5', [0, 0, 0], { emissive: '#3fa9f5' }));
  const conv = p.conv ? [k.arrow(COLOR.red, 0.04), k.arrow(COLOR.red, 0.04)] : [];
  if (closed && I > 0) { conv[0]?.set([-1.2, 0.3, 1.75], [-0.8, 0, 0]); conv[1]?.set([0.6, 0.35, -1.75], [0.8, 0, 0]); }
  if (p.conv && closed && I > 0) k.label(pick({ en: 'conventional current', vi: 'chiều dòng điện quy ước' }), [-1.6, 0.3, 2.05], { color: COLOR.red, size: 11 });
  return {
    camera: { pos: [0.5, 5.5, 6.5], target: [0.3, 0, 0] },
    update(s) {
      // s.off tính theo px (90 px/s mỗi ampe) ở bản 2D; quy đổi ~60 px = 1 đơn vị cảnh
      es.forEach((e, i) => { const P = pathAt(s.off / 60 + (i * per) / NE); e.position.set(P[0], P[1] + 0.03, P[2]); });
    },
  };
};

/* ---------- Khúc xạ ánh sáng: tia laser qua mặt phân cách ---------- */
const MEDIA: Record<string, { color: string; vi: string; en: string }> = {
  '1': { color: '#eef6ff', vi: 'Không khí', en: 'Air' }, '1.33': { color: '#9fcbf2', vi: 'Nước', en: 'Water' },
  '1.5': { color: '#9fdcc6', vi: 'Thủy tinh', en: 'Glass' }, '2.42': { color: '#c9b8f5', vi: 'Kim cương', en: 'Diamond' },
};
export const refraction: View3D = (k, _s, p) => {
  const n1 = p.n1 as number, n2 = p.n2 as number, i = (p.i as number) * deg;
  const sn = (n1 * Math.sin(i)) / n2, tir = sn > 1, r = tir ? NaN : Math.asin(sn);
  let Rf = 1;
  if (!tir) {
    const ci = Math.cos(i), cr = Math.cos(r);
    const rs = (n1 * ci - n2 * cr) / (n1 * ci + n2 * cr), rp = (n1 * cr - n2 * ci) / (n1 * cr + n2 * ci);
    Rf = (rs * rs + rp * rp) / 2;
  }
  const S = 3, m1 = MEDIA[String(n1)] || MEDIA['1'], m2 = MEDIA[String(n2)] || MEDIA['1'];
  if (n1 !== 1) k.box(2 * S, S, 2, m1.color, [0, S / 2, 0], { opacity: 0.35, rough: 0.05 });
  k.box(2 * S, S, 2, m2.color, [0, -S / 2, 0], { opacity: n2 === 1 ? 0.1 : 0.45, rough: 0.05 });
  k.label(`${pick(m1)} n₁ = ${n(n1, 2)}`, [-S + 0.9, S - 0.3, 1], { size: 13 });
  k.label(`${pick(m2)} n₂ = ${n(n2, 2)}`, [-S + 0.9, -S + 0.3, 1], { size: 13 });
  k.line([[0, S, 0], [0, -S, 0]], COLOR.grey, { dashed: true });
  const beam = (from: THREE.Vector3, to: THREE.Vector3, op: number, c = '#ff2d2d') => {
    if (op < 0.02) return;
    const m = k.tube([[from.x, from.y, from.z], [to.x, to.y, to.z]], c, 0.035, { emissive: c, opacity: Math.min(1, 0.25 + op) });
    m.castShadow = false;
  };
  const O = V(0, 0, 0), L = S * 0.95;
  const src = V(-Math.sin(i) * L, Math.cos(i) * L, 0);
  const laser = k.cyl(0.12, 0.12, 0.6, COLOR.dark, [src.x, src.y, 0], { metal: 0.6 });
  laser.quaternion.setFromUnitVectors(V(0, 1, 0), src.clone().normalize());
  beam(src, O, 1);
  if (p.refl || tir) beam(O, V(Math.sin(i) * L, Math.cos(i) * L, 0), tir ? 1 : Rf);
  if (!tir) beam(O, V(Math.sin(r) * L, -Math.cos(r) * L, 0), 1 - Rf);
  const arcPts = (a0: number, a1: number, up: boolean): Vec[] => {
    const pts: Vec[] = []; for (let t = 0; t <= 20; t++) { const a = a0 + ((a1 - a0) * t) / 20; pts.push([Math.sin(a) * 0.8, (up ? 1 : -1) * Math.cos(a) * 0.8, 0]); } return pts;
  };
  if (i > 0.01) { k.line(arcPts(-i, 0, true), COLOR.orange); k.label(`i = ${p.i}°`, [-Math.sin(i / 2) * 1.2, Math.cos(i / 2) * 1.2, 0], { color: COLOR.orange, size: 12 }); }
  if (!tir && r > 0.01) { k.line(arcPts(0, r, false), COLOR.green); k.label(`r = ${n(r / deg, 1)}°`, [Math.sin(r / 2) * 1.2, -Math.cos(r / 2) * 1.2, 0], { color: COLOR.green, size: 12 }); }
  if (tir) k.label(pick({ en: 'Total internal reflection!', vi: 'Phản xạ toàn phần!' }), [S * 0.55, S * 0.75, 0], { color: COLOR.red });
  return { camera: { pos: [1.2, 0.8, 8.5], target: [0, 0, 0] }, sky: '#1c2333' };
};
