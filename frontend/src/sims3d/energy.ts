/* Cảnh 3D: năng lượng, công, động lượng, chuyển động tròn (chương IV–V lớp 10). */
import { n, pick, deg } from '@bpl/shared/engine/core';
import { COLOR, V, type View3D, type Vec } from './kit';

const G = 9.8;

/* ---------- Công và công suất: kéo thùng bằng dây xiên ---------- */
export const workPower: View3D = (k, _s, p) => {
  const a = (p.alpha as number) * deg, F = p.F as number;
  k.ground(26, 12, COLOR.ground, { x: 5 });
  k.box(12, 0.06, 2.4, '#d9b98c', [5, 0.03, 0]);
  for (let x = 0; x <= 10; x += 2) { k.box(0.04, 0.02, 2.4, '#ffffff', [x, 0.07, 0], { opacity: 0.7 }); k.label(`${x} m`, [x, 0.1, 1.6], { size: 11, color: '#5b6478', bg: false }); }
  const crate = k.box(0.9, 0.9, 0.9, '#b07a3c', [0, 0.51, 0]);
  const rope = k.line([[0, 0, 0], [1, 1, 0]], '#5b4636');
  const fA = k.arrow(COLOR.blue, 0.06), fx = k.arrow(COLOR.green, 0.05);
  const lab = k.label('', [0, 0, 0]);
  const L = 1.8, sc = 0.012;
  return {
    camera: { pos: [5, 4.5, 10], target: [5, 0.6, 0] },
    update(s, p) {
      const x = s.x, o = V(x + 0.45, 0.7, 0), end = o.clone().add(V(Math.cos(a) * L, Math.sin(a) * L, 0));
      crate.position.x = x;
      rope.setPoints([o, end]);
      fA.set(o.clone().add(V(0, 0, 0.5)), [Math.cos(a) * F * sc, Math.sin(a) * F * sc, 0]);
      fx.set(o.clone().add(V(0, 0, 0.5)), [Math.cos(a) * F * sc, 0, 0]);
      lab.position.set(x, 2.4, 0);
      lab.setText(`A = F·s·cosα = ${n(F * x * Math.cos(a), 0)} J · P = ${n(F * (p.v as number) * Math.cos(a), 0)} W`);
    },
  };
};

/* ---------- Động năng, thế năng, cơ năng: vật trượt trong máng tròn ---------- */
export const energy: View3D = (k, s, p) => {
  const R = 10, r = 0.45, C = V(0, R, 0), mu = p.mu as number;
  k.ground(30, 14, COLOR.ground, { grid: 1 });
  const track = mu ? '#c8a27a' : '#b8c6e0';
  for (let th = -1.56; th < 1.56; th += 0.04) {
    const seg = k.box(R * 0.04 + 0.02, 0.2, 2.2, track, [C.x + (R + 0.1) * Math.sin(th + 0.02), C.y - (R + 0.1) * Math.cos(th + 0.02), 0], { metal: mu ? 0 : 0.4 });
    seg.rotation.z = th + 0.02;
  }
  const h0 = p.h as number;
  k.line([[-12, h0, 1.2], [12, h0, 1.2]], COLOR.grey, { dashed: true });
  k.label(`h = ${n(h0, 1)} m`, [-11, h0 + 0.4, 1.2], { size: 12 });
  const ball = k.sphere(r, COLOR.orange, [0, 0, 0], { rough: 0.35 });
  // cột năng lượng 3D
  const E0 = s.E0, base = V(12.5, 0, 0), H = 6, GAP = 2.1;
  const bars = [[COLOR.blue, pick({ en: 'KE', vi: 'Wđ' })], [COLOR.green, pick({ en: 'PE', vi: 'Wt' })], [COLOR.orange, pick({ en: 'Heat', vi: 'Nhiệt' })]].map(([c, t], i) => {
    k.box(0.9, H, 0.9, '#ffffff', [base.x + i * GAP, H / 2, base.z], { opacity: 0.15 });
    const b = k.box(0.8, 1, 0.8, c, [base.x + i * GAP, 0.5, base.z]);
    k.label(t, [base.x + i * GAP, -0.5, base.z + 0.8], { color: c, size: 12 });
    return { b, v: k.label('', [base.x + i * GAP, H + 0.5, base.z], { color: c, size: 12 }) };
  });
  return {
    camera: { pos: [4, 9, 25], target: [3.5, 4, 0] },
    update(s, p) {
      const c = C.clone().add(V(Math.sin(s.th), -Math.cos(s.th), 0).multiplyScalar(R - r));
      ball.position.copy(c);
      const v = Math.abs(s.om) * R, m = p.m as number, Ek = 0.5 * m * v * v, Ep = m * G * R * (1 - Math.cos(s.th));
      [Ek, Ep, s.heat].forEach((E, i) => {
        const hh = Math.max(0.02, (E / E0) * H);
        bars[i].b.scale.y = hh; bars[i].b.position.y = hh / 2;
        bars[i].v.position.y = hh + 0.5; bars[i].v.setText(`${n(E, 0)} J`);
      });
    },
  };
};

/* ---------- Va chạm: hai xe trên ray ---------- */
export const collision: View3D = (k, _s, p) => {
  k.ground(22, 8, COLOR.ground);
  k.box(16, 0.1, 0.9, '#7a8299', [0, 0.05, 0], { metal: 0.6 });
  [-0.35, 0.35].forEach((z) => k.box(16, 0.06, 0.06, COLOR.metal, [0, 0.13, z], { metal: 0.8, rough: 0.2 }));
  for (let x = -7; x <= 7; x++) k.label(`${x}`, [x, 0.12, 0.85], { size: 10, color: '#5b6478', bg: false });
  const cart = (m: number, c: string) => {
    const g = k.group(), h = 0.18 + 0.08 * m;
    k.box(0.6, h, 0.6, c, [0, 0.2 + h / 2, 0], undefined, g);
    [-0.2, 0.2].forEach((x) => [-0.32, 0.32].forEach((z) => { k.cyl(0.08, 0.08, 0.05, '#1f2433', [x, 0.17, z], undefined, g).rotation.x = Math.PI / 2; }));
    if (p.type === 'stick') k.box(0.04, 0.15, 0.4, '#f1c40f', [0, 0.35, 0], undefined, g);
    k.label(`${m} kg`, [0, h + 0.7, 0], { color: c, parent: g });
    return g;
  };
  const c1 = cart(p.m1 as number, COLOR.blue), c2 = cart(p.m2 as number, COLOR.red);
  const v1 = k.arrow(COLOR.blue, 0.05), v2 = k.arrow(COLOR.red, 0.05);
  const lab = k.label('', [0, 2.3, 0]);
  return {
    camera: { pos: [0, 4, 9], target: [0, 0.3, 0] },
    update(s, p) {
      c1.position.x = s.x1; c2.position.x = s.x2;
      v1.set([s.x1, 1.2, 0], [s.u1 * 0.5, 0, 0]); v2.set([s.x2, 1.4, 0], [s.u2 * 0.5, 0, 0]);
      const P = (p.m1 as number) * s.u1 + (p.m2 as number) * s.u2;
      lab.setText(`${pick({ en: 'Total momentum', vi: 'Tổng động lượng' })} p = ${n(P, 2)} kg·m/s`);
    },
  };
};

/* ---------- Chuyển động tròn: quả bóng quay quanh trục, cắt dây ---------- */
export const circular: View3D = (k, _s, p) => {
  const r = p.r as number, y = 1, rb = 0.07 + 0.04 * Math.cbrt(p.m as number);
  k.ground(30, 30, COLOR.ground, { grid: 0.5 });
  k.cyl(0.06, 0.08, y, COLOR.dark, [0, y / 2, 0], { metal: 0.6 });
  const circle: Vec[] = []; for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.05) circle.push([r * Math.cos(t), 0.01, -r * Math.sin(t)]);
  k.line(circle, COLOR.grey, { dashed: true });
  const ball = k.sphere(rb, COLOR.orange, [r, y, 0], { rough: 0.35 });
  const str = k.line([[0, y, 0], [r, y, 0]], '#5b4636');
  const vA = k.arrow(COLOR.green, 0.04), fA = k.arrow(COLOR.red, 0.04);
  const trail = k.line([[0, 0, 0], [0, 0, 0]], COLOR.orange);
  const lab = k.label('', [0, 0, 0]);
  return {
    camera: { pos: [r * 0.9 + 0.6, r * 1.3 + 1.5, r * 1.8 + 1.2], target: [0, 0.7, 0] },
    update(s, p) {
      const v = p.v as number, sc = 0.15;
      if (!s.free) {
        const P = V(r * Math.cos(s.th), y, -r * Math.sin(s.th));
        ball.position.copy(P); str.visible = true; str.setPoints([V(0, y, 0), P]);
        vA.set(P, [-Math.sin(s.th) * v * sc, 0, -Math.cos(s.th) * v * sc]);
        const Fc = ((p.m as number) * v * v) / r;
        fA.set(P, V(-P.x, 0, -P.z).normalize().multiplyScalar(Math.min(Fc * 0.02, r * 0.9)));
        trail.visible = false;
        lab.setText(`F_ht = mv²/r = ${n(Fc, 1)} N`);
      } else {
        const P = V(s.x, y, -s.y);
        ball.position.copy(P); str.visible = false; fA.obj.visible = false;
        vA.set(P, [s.vx * sc, 0, -s.vy * sc]);
        trail.visible = true; trail.setPoints(s.trail.map(([x, yy]: number[]) => [x, y, -yy] as Vec));
        lab.setText(pick({ en: 'String cut: flies off along the tangent', vi: 'Đứt dây: bay theo phương tiếp tuyến' }));
      }
      lab.position.copy(ball.position).add(V(0, 0.5, 0));
    },
  };
};
