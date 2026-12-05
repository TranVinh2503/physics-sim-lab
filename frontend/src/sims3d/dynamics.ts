/* Cảnh 3D: lực và chuyển động (chương III lớp 10). */
import * as THREE from 'three';
import { draw as D, n, pick, deg } from '@bpl/shared/engine/core';
import { COLOR, V, hudPlot, type Kit, type View3D, type Vec } from './kit';

const G = 9.8;
/** Sàn dài có vạch mét, màu theo bề mặt. Trả về hàm đặt nhãn. */
function floor(k: Kit, x0: number, x1: number, color: string, step = 5) {
  k.ground(x1 - x0 + 30, 16, COLOR.ground, { x: (x0 + x1) / 2 });
  k.box(x1 - x0, 0.08, 3.2, color, [(x0 + x1) / 2, 0.04, 0]);
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
    k.box(0.05, 0.02, 3.2, '#ffffff', [x, 0.09, 0], { opacity: 0.6 });
    k.label(`${x} m`, [x, 0.1, 2.2], { size: 11, color: '#5b6478', bg: false });
  }
}

/* ---------- Tổng hợp lực: ba sợi dây kéo một vòng trên mặt bàn ---------- */
export const forces: View3D = (k, _s, p) => {
  const S = 0.32, F1 = p.F1 as number, F2 = p.F2 as number, a = (p.alpha as number) * deg;
  const rx = F1 + F2 * Math.cos(a), ry = F2 * Math.sin(a), F = Math.hypot(rx, ry);
  const P = (x: number, y: number): Vec => [x * S, 0.35, -y * S];
  k.box(9, 0.3, 7, COLOR.wood, [0, 0, -0.6]);
  k.ground(16, 14, COLOR.ground, { y: -0.15 });
  const ring = k.mesh3(new THREE.TorusGeometry(0.2, 0.045, 16, 48), '#c9ced6', [0, 0.35, 0], { metal: 0.95, rough: 0.2 });
  ring.rotation.x = Math.PI / 2;
  const arrows: [number, number, string, string][] = [[F1, 0, COLOR.blue, `F₁ = ${n(F1, 1)} N`], [F2 * Math.cos(a), F2 * Math.sin(a), COLOR.orange, `F₂ = ${n(F2, 1)} N`], [rx, ry, COLOR.green, `F = ${n(F, 2)} N`]];
  if (p.bal) arrows.push([-rx, -ry, COLOR.red, `F₃ = ${n(F, 1)} N`]);
  arrows.forEach(([x, y, c, t], i) => {
    k.arrow(c, i === 2 ? 0.09 : 0.075).set(P(0, 0), [x * S, 0, -y * S]);
    k.label(t, V(...P(x, y)).add(V(0, 0.45, 0)), { color: c });
  });
  if (p.para) { k.line([P(F1, 0), P(rx, ry)], '#8a93a6', { dashed: true }); k.line([P(F2 * Math.cos(a), F2 * Math.sin(a)), P(rx, ry)], '#8a93a6', { dashed: true }); }
  const arc: Vec[] = []; for (let t = 0; t <= a + 1e-9; t += a / 24 || 1) arc.push(P(1.4 * Math.cos(t), 1.4 * Math.sin(t)));
  if (a > 0) { k.line(arc, COLOR.dark); k.label(`α = ${p.alpha}°`, V(...P(2.1 * Math.cos(a / 2), 2.1 * Math.sin(a / 2))), { size: 12 }); }
  if (p.bal) k.label(pick({ en: 'Net force = 0 → equilibrium', vi: 'Hợp lực = 0 → vật cân bằng' }), [0, 2.4, -3.5], { color: COLOR.red });
  return { camera: { pos: [0.5, 7.5, 6.5], target: [0.5, 0, -1] } };
};

/* ---------- Quán tính: đẩy khối gỗ rồi buông tay ---------- */
const SURF: Record<string, string> = { '0.5': '#e9d3a1', '0.2': '#d9b98c', '0.03': '#d8f0fb', '0': '#e8e4ff' };
export const inertia: View3D = (k, _s, p) => {
  floor(k, -2, 80, SURF[String(p.mu)] || '#d9b98c');
  const blk = k.crate(1, 0.7, 0.9, [0, 0.45, 0]);
  const push = k.arrow(COLOR.blue, 0.08), fr = k.arrow(COLOR.red, 0.07);
  const hand = k.sphere(0.2, '#f2c9a0', [-0.8, 0.5, 0]);
  const lab = k.label('', [0, 1.6, 0]);
  return {
    camera: { pos: [2, 4.5, 9], target: [2.5, 0.5, 0] },
    follow: (s: { x: number }) => s.x,
    update(s, p) {
      blk.position.x = s.x;
      hand.visible = s.pushing; hand.position.x = s.x - 0.75;
      push.set([s.x - 1.9, 0.5, 0], [s.pushing ? Math.min(p.F as number, 40) * 0.06 : 0, 0, 0]);
      fr.set([s.x, 0.18, 0.55], [s.v > 0 || s.pushing ? -(p.mu as number) * (p.m as number) * G * 0.06 : 0, 0, 0]);
      lab.position.set(s.x, 1.5, 0);
      lab.setText(`v = ${n(s.v, 2)} m/s · x = ${n(s.x, 2)} m`);
    },
    hud(ctx, W, H, s) {
      hudPlot(ctx, W, H, { xMax: Math.max(4, Math.ceil(s.t)), yMax: Math.max(s.vmax * 1.2, 0.5), xLabel: 't (s)', yLabel: 'v (m/s)', series: [{ pts: s.vt, color: COLOR.blue, width: 2.6 }] });
    },
  };
};

/* ---------- Định luật II Newton: đẩy xe trên sàn ---------- */
export const newton2: View3D = (k) => {
  floor(k, -2, 200, '#d9b98c', 10);
  const cart = k.trolley('#2f5bea');
  const Fa = k.arrow(COLOR.blue, 0.08), fr = k.arrow(COLOR.red, 0.07), acc = k.arrow(COLOR.pink, 0.06);
  const lab = k.label('', [0, 2.1, 0], { parent: cart });
  return {
    camera: { pos: [1.5, 4, 8], target: [2, 0.6, 0] },
    follow: (s: { x: number }) => s.x,
    update(s, p) {
      const F = p.F as number, fmax = (p.mu as number) * (p.m as number) * G;
      const f = s.v > 1e-6 || F > fmax ? fmax : F;
      cart.position.x = s.x;
      Fa.set([s.x - 0.8 - F * 0.04, 0.75, 0], [F * 0.04, 0, 0]);
      fr.set([s.x, 0.2, 0.7], [-f * 0.04, 0, 0]);
      acc.set([s.x, 1.5, 0], [s.a * 0.5, 0, 0]);
      lab.setText(`a = ${n(s.a, 2)} m/s² · v = ${n(s.v, 2)} m/s`);
    },
    hud(ctx, W, H, s) {
      const t0 = s.hist[0][0], vMax = Math.max(1, ...s.hist.map((q: number[]) => q[1])) * 1.15;
      hudPlot(ctx, W, H, { xMax: Math.max(5, s.t - t0), yMax: vMax, xLabel: 't (s)', yLabel: 'v (m/s)', series: [{ pts: s.hist.map(([t, v]: number[]) => [t - t0, v]), color: COLOR.blue, width: 2.6 }] });
    },
  };
};

/* ---------- Định luật III Newton: hai người trượt băng đẩy nhau ---------- */
const skater = (k: Kit, color: string, m: number, reach: number) => {
  const g = k.group(), sc = 0.75 + 0.35 * (m / 100);
  const body = k.person(color, reach);
  body.position.y = 0.08; body.scale.setScalar(sc); g.add(body);
  for (const z of [-0.11 * sc, 0.11 * sc]) k.box(0.42 * sc, 0.025, 0.03, '#c9ced6', [0.04, 0.03, z], { metal: 0.9, rough: 0.2 }, g); // lưỡi giày trượt
  return g;
};
export const newton3: View3D = (k, _s, p) => {
  k.ground(40, 14, '#dcefff', { grid: 1 });
  const A = skater(k, COLOR.blue, p.m1 as number, 1), B = skater(k, COLOR.red, p.m2 as number, -1);
  const fa = k.arrow(COLOR.blue, 0.07), fb = k.arrow(COLOR.red, 0.07);
  const la = k.label('', [-0.9, 2.4, 0], { color: COLOR.blue, parent: A }), lb = k.label('', [0.9, 2.4, 0], { color: COLOR.red, parent: B });
  const S = 2; // phóng to khoảng cách để dễ nhìn
  return {
    camera: { pos: [0.5, 3, 8.5], target: [0, 1.1, 0] },
    thumb: { pos: [0.6, 2.2, 5.2], target: [0, 1.05, 0] },
    update(s, p) {
      A.position.x = s.x1 * S; B.position.x = s.x2 * S;
      const on = s.t < 0.4, L = (p.F as number) * 0.006;
      fa.set([s.x1 * S, 1.1, 0], [on ? -L : 0, 0, 0]); fb.set([s.x2 * S, 1.1, 0], [on ? L : 0, 0, 0]);
      la.setText(`${n(p.m1 as number, 0)} kg · v = ${n(Math.abs(s.v1), 2)} m/s`);
      lb.setText(`${n(p.m2 as number, 0)} kg · v = ${n(Math.abs(s.v2), 2)} m/s`);
    },
  };
};

/* ---------- Lực căng dây: đèn treo bằng hai dây ---------- */
export const tension: View3D = (k, _s, p) => {
  const a = (p.alpha as number) * deg, L = 2.2, T = ((p.m as number) * (p.g as number)) / (2 * Math.cos(a));
  const y0 = 4, hx = L * Math.sin(a), lamp = V(0, y0 - L * Math.cos(a), 0);
  k.ground(10, 8, COLOR.ground);
  k.box(Math.max(2 * hx + 1.2, 2), 0.25, 0.6, COLOR.wood, [0, y0 + 0.12, 0]);
  k.box(0.2, y0, 0.2, COLOR.wood, [-Math.max(hx + 0.5, 1), y0 / 2, 0]); k.box(0.2, y0, 0.2, COLOR.wood, [Math.max(hx + 0.5, 1), y0 / 2, 0]);
  [-1, 1].forEach((sg) => k.tube([[sg * hx, y0, 0], [lamp.x, lamp.y + 0.2, 0]], '#5b4636', 0.02));
  /* đèn treo: chụp kim loại mở phía dưới + bóng đèn phát sáng */
  k.mesh3(new THREE.CylinderGeometry(0.08, 0.42, 0.36, 40, 1, true), '#2f4f6f', [lamp.x, lamp.y + 0.08, 0], { metal: 0.6, rough: 0.35 }).material.side = THREE.DoubleSide;
  k.cyl(0.05, 0.05, 0.12, '#c9a04a', [lamp.x, lamp.y + 0.24, 0], { metal: 0.9, rough: 0.3 });
  k.sphere(0.15, '#fff4cc', [lamp.x, lamp.y - 0.06, 0], { emissive: '#ffd860' });
  const sc = Math.min(0.08, 1.8 / Math.max(T, (p.m as number) * (p.g as number)));
  [-1, 1].forEach((sg) => {
    const dir = V(sg * hx, y0 - lamp.y - 0.2, 0).normalize();
    k.arrow(COLOR.blue, 0.05).set(lamp.clone().add(V(0, 0.2, 0.3)), dir.multiplyScalar(T * sc));
  });
  k.arrow(COLOR.red, 0.06).set(lamp.clone().add(V(0, -0.3, 0.3)), [0, -(p.m as number) * (p.g as number) * sc, 0]);
  k.label(`T = ${n(T, 1)} N`, [hx / 2 + 0.6, (y0 + lamp.y) / 2, 0.3], { color: COLOR.blue });
  k.label(`P = ${n((p.m as number) * (p.g as number), 1)} N`, [0.8, lamp.y - 0.9, 0.3], { color: COLOR.red });
  k.label(`α = ${p.alpha}°`, [0.35, y0 - 0.5, 0], { size: 12 });
  k.line([[0, y0, 0], [0, lamp.y, 0]], COLOR.grey, { dashed: true });
  return { camera: { pos: [1.2, 3.2, 7.5], target: [0, 2.6, 0] } };
};

/* ---------- Lực ma sát: kéo khối gỗ bằng lực kế ---------- */
const PAIRS: Record<string, string> = { wood: '#d9b98c', rubber: '#b9b9b9', steel: '#d8f0fb' };
export const friction: View3D = (k, _s, p) => {
  floor(k, -2, 120, PAIRS[p.pair as string] || '#d9b98c', 10);
  const flat = p.face !== 'side', dims: Vec = flat ? [1.2, 0.4, 0.8] : [0.6, 0.8, 0.4];
  const blk = k.crate(...dims, [0, dims[1] / 2 + 0.08, 0]);
  const Fa = k.arrow(COLOR.blue, 0.07), fr = k.arrow(COLOR.red, 0.07);
  const rope = k.line([[0, 0, 0], [1, 0, 0]], '#5b4636');
  const meter = k.cyl(0.08, 0.08, 0.7, '#f1c40f', [0, 0.3, 0]); meter.rotation.z = Math.PI / 2;
  const lab = k.label('', [0, 1.6, 0]);
  return {
    camera: { pos: [1.5, 3.2, 6.5], target: [1.5, 0.4, 0] },
    follow: (s: { x: number }) => s.x,
    update(s, p) {
      const x = s.x, y = dims[1] / 2 + 0.08, F = p.F as number;
      blk.position.x = x;
      rope.setPoints([[x + dims[0] / 2, y, 0], [x + dims[0] / 2 + 0.8, y, 0]]);
      meter.position.set(x + dims[0] / 2 + 1.15, y, 0);
      Fa.set([x + dims[0] / 2 + 1.5, y, 0], [F * 0.03, 0, 0]);
      fr.set([x, 0.12, dims[2] / 2 + 0.15], [-s.fr * 0.03, 0, 0]);
      lab.position.set(x, dims[1] + 0.9, 0);
      lab.setText(s.moving ? `${pick({ en: 'Sliding', vi: 'Đang trượt' })} · F_ms = ${n(s.fr, 1)} N` : `${pick({ en: 'At rest', vi: 'Đứng yên' })} · F_ms nghỉ = ${n(s.fr, 1)} N`);
    },
  };
};

/* ---------- Lực cản: người nhảy dù ---------- */
export const drag: View3D = (k) => {
  /* người nhảy dù: đồ bay cam, mũ bảo hiểm, ba lô dù */
  const diver = k.group([0, 0, 0]);
  const man = k.person('#e67e22', 0, '#e67e22');
  man.position.y = -0.95; diver.add(man);
  k.sphere(0.19, '#f5f5f5', [0, 0.75, 0], { rough: 0.3 }, diver); // mũ bảo hiểm
  k.rbox(0.18, 0.42, 0.36, '#2c3550', [-0.25, 0.25, 0], { rough: 0.7 }, diver, 0.05); // ba lô dù
  /* dù: vòm nhiều múi màu xen kẽ */
  const chute = k.group([0, 2.6, 0]);
  for (let i = 0; i < 10; i++) {
    const seg = k.mesh3(new THREE.SphereGeometry(1.6, 8, 12, (i / 10) * Math.PI * 2, Math.PI * 2 / 10, 0, Math.PI / 2.3), i % 2 ? '#f5f5f5' : COLOR.red, [0, 0, 0], { rough: 0.6 }, chute);
    seg.scale.set(1, 0.5, 1); (seg.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  }
  const lines: THREE.Object3D[] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; lines.push(k.line([[1.45 * Math.cos(a), 2.25, 1.45 * Math.sin(a)], [0, 0.45, 0]], '#4b5263', { opacity: 0.8 })); }
  const clouds = Array.from({ length: 14 }, (_, i) => {
    const c = k.group([((i * 53) % 24) - 12, 0, -6 - ((i * 7) % 10)]);
    [0, 0.9, -0.9].forEach((dx, j) => k.sphere(1.1 - j * 0.2, '#ffffff', [dx, j * 0.2, 0], { opacity: 0.92 }, c));
    return c;
  });
  const wArrow = k.arrow(COLOR.red, 0.08), dArrow = k.arrow(COLOR.blue, 0.08);
  const lab = k.label('', [2.2, 0.8, 0]);
  return {
    camera: { pos: [3, 1.5, 9], target: [0, 0.5, 0] },
    sky: '#a9d3f5',
    update(s, p) {
      chute.visible = s.open; lines.forEach((l) => (l.visible = s.open));
      diver.rotation.z = s.open ? 0 : -Math.PI / 2; // rơi tự do: nằm sấp; mở dù: đứng thẳng
      const span = 40;
      clouds.forEach((c, i) => { c.position.y = ((((i * 9) + s.y * 0.6) % span) + span) % span - span / 2; });
      const mg = (p.m as number) * G, kk = s.open ? 18 : 0.25, Fd = kk * s.v * s.v, sc = 2.2 / ((p.m as number) * G);
      wArrow.set([0.4, -0.3, 0.6], [0, -mg * sc, 0]); dArrow.set([0.4, 0.3, 0.6], [0, Math.min(Fd, mg * 3) * sc, 0]);
      lab.setText(`v = ${n(s.v, 1)} m/s · ${pick({ en: 'fallen', vi: 'đã rơi' })} ${n(s.y, 0)} m`);
    },
    hud(ctx, W, H, s) {
      hudPlot(ctx, W, H, { xMax: 60, yMax: 70, xLabel: 't (s)', yLabel: 'v (m/s)', series: [{ pts: s.vt, color: COLOR.blue, width: 2.6 }], marker: [s.t, s.v] });
    },
  };
};

/* ---------- Mômen lực: bập bênh ---------- */
export const torque: View3D = (k, _s, p) => {
  const d1 = p.d1 as number, d2 = p.d2 as number, half = Math.max(d1, d2, 2) + 0.4;
  k.ground(half * 2 + 6, 6, COLOR.ground, { grid: 0.5 });
  const piv = k.cyl(0, 0.5, 1, COLOR.dark, [0, 0.5, 0]); piv.scale.z = 0.5;
  const beam = k.group([0, 1.05, 0]);
  k.box(half * 2, 0.1, 0.5, COLOR.wood, [0, 0, 0], undefined, beam);
  for (let x = -Math.floor(half * 2) / 2; x <= half; x += 0.5) k.box(0.02, 0.012, 0.5, '#7a5a3a', [x, 0.056, 0], undefined, beam);
  const mass = (m: number, x: number, c: string) => { const s = 0.18 + 0.05 * Math.cbrt(m); k.box(s, s, s, c, [x, 0.05 + s / 2, 0], { metal: 0.4 }, beam); k.label(`${m} kg`, [x, s + 0.45, 0], { color: c, parent: beam }); };
  mass(p.m1 as number, -d1, COLOR.blue); mass(p.m2 as number, d2, COLOR.red);
  const M1 = (p.m1 as number) * G * d1, M2 = (p.m2 as number) * G * d2;
  k.label(`M₁ = ${n(M1, 1)} N·m`, [-half / 2, 2.6, 0], { color: COLOR.blue });
  k.label(`M₂ = ${n(M2, 1)} N·m`, [half / 2, 2.6, 0], { color: COLOR.red });
  const a1 = k.arrow(COLOR.blue, 0.05), a2 = k.arrow(COLOR.red, 0.05);
  return {
    camera: { pos: [0, 3, half * 2 + 3], target: [0, 1, 0] },
    update(s) {
      beam.rotation.z = -s.tilt;
      beam.updateMatrixWorld(true);
      const P1 = V(-d1, 0.1, 0.35).applyMatrix4(beam.matrixWorld), P2 = V(d2, 0.1, 0.35).applyMatrix4(beam.matrixWorld);
      a1.set(P1, [0, -(p.m1 as number) * 0.09, 0]); a2.set(P2, [0, -(p.m2 as number) * 0.09, 0]);
    },
  };
};
