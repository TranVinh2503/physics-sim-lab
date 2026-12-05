/* Cảnh 3D: biến dạng vật rắn, áp suất chất lỏng (lớp 10), khí lí tưởng (lớp 12). */
import * as THREE from 'three';
import { n, pick } from '@bpl/shared/engine/core';
import { getPoints, SPRING } from '@bpl/shared/sims/spring';
import { COLOR, V, hudPlot, type View3D, type Vec } from './kit';

const G = 9.8;

/* ---------- Định luật Hooke: lò xo treo trên giá ---------- */
export const spring: View3D = (k, _s, p) => {
  const S = 3, top = 3.4, { L0, LIMIT } = SPRING; // phóng to 3 lần cho dễ nhìn
  k.ground(8, 6, COLOR.ground);
  k.box(1.6, 0.12, 1, COLOR.dark, [0, 0.06, 0], { metal: 0.4 });
  k.cyl(0.05, 0.05, top + 0.2, COLOR.metal, [-0.6, (top + 0.2) / 2, 0], { metal: 0.8, rough: 0.3 });
  k.box(0.9, 0.08, 0.12, COLOR.metal, [-0.2, top + 0.04, 0], { metal: 0.8, rough: 0.3 });
  const spr = k.spring('#8f9bb3', 18, 0.1, 0.014);
  const m = p.m as number, side = 0.16 + 0.08 * Math.cbrt(Math.max(m, 0.05));
  const mass = k.box(side, side, side, COLOR.orange, [0, 0, 0], { metal: 0.3 });
  mass.visible = m > 0;
  // thước đo độ dãn (cm), gốc ở đầu dưới lò xo khi chưa treo vật
  const y0 = top - L0 * S;
  k.box(0.04, LIMIT * 1.3 * S + 0.1, 0.25, '#fffbe8', [0.45, y0 - (LIMIT * 1.3 * S) / 2, 0]);
  k.ruler([0.43, y0, 0.13], [0.43, y0 - LIMIT * S, 0.13], LIMIT * 100, 10, { unit: 'cm', tick: [0.1, 0, 0] });
  k.line([[0.15, y0, 0.13], [0.43, y0, 0.13]], COLOR.grey, { dashed: true });
  const ptr = k.box(0.35, 0.015, 0.02, COLOR.red, [0.25, y0, 0.13]);
  const fA = k.arrow(COLOR.blue, 0.03), wA = k.arrow(COLOR.red, 0.03);
  const lab = k.label('', [0, 0, 0]);
  return {
    camera: { pos: [1.6, 2.6, 4.2], target: [0, 2.2, 0] },
    update(s, p) {
      const L = (L0 + s.x) * S, end = top - L;
      spr.setEnds([0, top, 0], [0, end, 0]);
      mass.position.set(0, end - side / 2, 0);
      ptr.position.y = end;
      const m = p.m as number, Fe = s.broken ? m * G : (p.k as number) * s.x;
      fA.set([-side / 2 - 0.08, end - side / 2, 0], [0, Fe * 0.04, 0]);
      wA.set([side / 2 + 0.08, end - side / 2, 0], [0, -m * G * 0.04, 0]);
      lab.position.set(0, end - side - 0.35, 0);
      lab.setText(s.broken ? pick({ en: 'Beyond the elastic limit!', vi: 'Vượt giới hạn đàn hồi!' }) : `Δl = ${n(s.x * 100, 1)} cm`);
      lab.setColor(s.broken ? COLOR.red : COLOR.dark);
    },
    hud(ctx, W, H, s, p) {
      const kk = p.k as number;
      hudPlot(ctx, W, H, {
        xMax: LIMIT * 100, yMax: Math.max(kk * LIMIT, 10), xLabel: 'Δl (cm)', yLabel: 'F (N)', title: pick({ en: 'Force – extension', vi: 'Lực – độ dãn' }),
        series: [{ pts: [[0, 0], [LIMIT * 100, kk * LIMIT]], color: 'rgba(47,91,234,.25)', width: 1.5 }, { pts: [[0, 0], ...getPoints().map(([d, f]: number[]) => [d * 100, f])], color: COLOR.blue, width: 2 }],
        marker: s.broken || p.m === 0 ? null : [s.eq * 100, (p.m as number) * G],
      });
    },
  };
};

/* ---------- Áp suất chất lỏng: cảm biến trong bể kính ---------- */
const LIQ: Record<string, { rho: number; color: string; vi: string; en: string }> = {
  water: { rho: 1000, color: '#4fa3e6', vi: 'Nước ngọt', en: 'Fresh water' },
  sea: { rho: 1030, color: '#2a86aa', vi: 'Nước biển', en: 'Sea water' },
  oil: { rho: 920, color: '#e6be3c', vi: 'Dầu ăn', en: 'Cooking oil' },
  honey: { rho: 1420, color: '#c87814', vi: 'Mật ong', en: 'Honey' },
};
export const pressure: View3D = (k, _s, p) => {
  const D = 5, W = 3.2, L = LIQ[p.liq as string] || LIQ.water, h = p.h as number;
  k.ground(14, 10, COLOR.ground);
  k.box(W + 0.3, 0.2, W + 0.3, COLOR.dark, [0, 0.1, 0]);
  k.box(W, D, W, L.color, [0, 0.2 + D / 2, 0], { opacity: 0.45, rough: 0.1 });
  k.box(W + 0.08, D + 0.6, W + 0.08, '#dbe9f5', [0, 0.2 + (D + 0.6) / 2, 0], { opacity: 0.18, rough: 0.05 });
  const surf = 0.2 + D;
  k.label(pick(L), [-W / 2, surf + 0.9, W / 2], { color: L.color });
  k.ruler([W / 2 + 0.1, surf, W / 2 + 0.1], [W / 2 + 0.1, surf - D, W / 2 + 0.1], D, 1, { unit: 'm', tick: [0.2, 0, 0], fmt: (x) => String(x) });
  // không khí ép xuống
  if (p.atm) for (let i = -1; i <= 1; i++) k.arrow('#7aa3d6', 0.04).set([i, surf + 1.2, 0], [0, -0.7, 0]);
  const y = surf - h;
  k.cyl(0.015, 0.015, h + 1, '#333a4a', [0, y + (h + 1) / 2, 0]);
  const probe = k.sphere(0.2, COLOR.red, [0, y, 0], { metal: 0.5, rough: 0.3 });
  void probe;
  // áp suất theo mọi hướng
  const pa = p.atm ? 101325 : 0, P = pa + L.rho * G * h, len = 0.25 + (P / (101325 + 1420 * G * D)) * 0.6;
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => {
    const dir = V(...(d as Vec));
    k.arrow(COLOR.blue, 0.03).set(V(0, y, 0).addScaledVector(dir, 0.2 + len), dir.clone().multiplyScalar(-len));
  });
  k.line([[-W / 2, y, W / 2 + 0.01], [W / 2, y, W / 2 + 0.01]], COLOR.grey, { dashed: true });
  k.label(`h = ${n(h, 1)} m · p = ${n(P / 1000, 1)} kPa`, [0, y + 1, 0], { size: 14 });
  return { camera: { pos: [5.5, 6, 8], target: [0, 2.6, 0] } };
};

/* ---------- Khí lí tưởng: hạt trong xilanh có pít-tông ---------- */
export const gas: View3D = (k, s) => {
  // Chuyển động của hạt được tính trong toạ độ px của bản 2D; cảnh 3D đặt sẵn kích thước khi chưa có.
  if (!s.dims) s.dims = { wMax: 300, h: 200 };
  const d = s.dims, SC = 4 / d.h, H = d.h * SC, D = 2.4;
  k.ground(14, 10, COLOR.ground);
  const glass = k.box(1, H, D, '#cfe2f5', [0, 0, 0], { opacity: 0.2, rough: 0.05 });
  const base = k.box(d.wMax * SC + 1, 0.15, D + 0.4, COLOR.dark, [(d.wMax * SC) / 2, 0.075, 0]);
  void base;
  const piston = k.box(0.25, H + 0.05, D + 0.05, COLOR.metal, [0, 0, 0], { metal: 0.7, rough: 0.3 });
  const rod = k.cyl(0.07, 0.07, 3, COLOR.metal, [0, 0, 0], { metal: 0.8, rough: 0.25 });
  rod.rotation.z = Math.PI / 2;
  const flame = k.cyl(0.5, 0.15, 0.4, '#ff8a3d', [0, -0.1, 0], { emissive: '#ff6a00' });
  flame.visible = false;
  const N = s.parts.length, r = 0.05;
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), k.mat(COLOR.blue, { rough: 0.3 }), N);
  k.add(inst);
  // chiều sâu ngẫu nhiên của từng hạt, giữ nguyên giữa các lần dựng lại cảnh
  const zs: number[] = s.z3d ?? (s.z3d = s.parts.map(() => (Math.random() - 0.5) * (D - 0.2)));
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), cHot = new THREE.Color(COLOR.red);
  const lab = k.label('', [0, 0, 0], { size: 14 });
  return {
    camera: { pos: [(d.wMax * SC) / 2 + 1, 4.5, 8], target: [(d.wMax * SC) / 2, 1.8, 0] },
    update(s, p) {
      const w = (d.wMax * s.Vshow) / 10 * SC;
      glass.scale.x = w; glass.position.set(w / 2, 0.15 + H / 2, 0);
      piston.position.set(w + 0.125, 0.15 + H / 2, 0);
      rod.position.set(w + 1.6, 0.15 + H / 2, 0);
      flame.visible = (p.T as number) > 300; flame.position.x = w / 2;
      flame.scale.setScalar(0.6 + ((p.T as number) - 300) / 300);
      const hot = Math.min(1, Math.max(0, ((p.T as number) - 100) / 500));
      col.set(COLOR.blue).lerp(cHot, hot); // lạnh: xanh → nóng: đỏ
      (inst.material as THREE.MeshStandardMaterial).color.copy(col);
      s.parts.forEach((q: { x?: number; y?: number; u: number; w: number }, i: number) => {
        const x = q.x ?? q.u * d.wMax, y = q.y ?? q.w * d.h;
        m4.makeTranslation(Math.min(x * SC, w - r), 0.15 + H - y * SC, zs[i]);
        inst.setMatrixAt(i, m4);
      });
      inst.instanceMatrix.needsUpdate = true;
      lab.position.set(w / 2, 0.15 + H + 0.6, 0);
      lab.setText(`p ≈ ${s.pMeas === null ? '…' : n(s.pMeas, 1)} kPa · V = ${n(p.V as number, 1)} L · T = ${p.T} K`);
    },
  };
};
