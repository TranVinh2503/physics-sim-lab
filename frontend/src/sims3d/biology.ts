/* Cảnh 3D: Sinh học 10 (tế bào, màng, enzyme, quang hợp, hô hấp, phân bào, vi sinh vật, virus).
   Mô hình tính toán dùng chung với bản 2D (shared/sims/bio); ở đây chỉ dựng hình và cập nhật theo trạng thái. */
import * as THREE from 'three';
import { n, pick } from '@bpl/shared/engine/core';
import { COLOR, V, hudPlot, type Kit, type View3D, type Vec } from './kit';
import { soaked, fullTime } from '@bpl/shared/sims/bio/surface-volume';
import { PARTS } from '@bpl/shared/sims/bio/cell-explorer';
import { C_IN } from '@bpl/shared/sims/bio/osmosis';
import { ENZ, relRate } from '@bpl/shared/sims/bio/enzyme';
import { bubbles } from '@bpl/shared/sims/bio/photosynthesis';
import { fYeast } from '@bpl/shared/sims/bio/respiration';
import { cells as bacCells, NMAX } from '@bpl/shared/sims/bio/microbe-growth';
import { phaseAt as mitoAt } from '@bpl/shared/sims/bio/mitosis';
import { phaseAt as meioAt } from '@bpl/shared/sims/bio/meiosis';
import { stageAt } from '@bpl/shared/sims/bio/virus';
import { MOM, DAD, LEN } from '@bpl/shared/sims/bio/chromo';

const LAB = '#eef3ea';
/** Vật liệu riêng (đổi màu / độ trong theo thời gian). */
const own = (m: THREE.Mesh, color: string, opacity = 1, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, ...extra });
  m.material = mat;
  return mat;
};
const glass = (k: Kit, geo: THREE.BufferGeometry, pos: Vec) => {
  const m = k.mesh3(geo, '#dfeef7', pos, { opacity: 0.22, rough: 0.05 });
  m.castShadow = false;
  return m;
};
const rnd = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

/* ---------- Khối thạch và tỉ lệ S/V ---------- */
export const surfaceVolume: View3D = (k, _s, p) => {
  const a = p.a as number;
  k.ground(14, 10, LAB, { grid: 0.5 });
  k.cyl(2.6, 2.6, 0.12, '#cfd8df', [0, 0.06, 0], { rough: 0.3 }); // đĩa petri
  const liquid = k.cyl(2.45, 2.45, 0.5, '#bfe0f2', [0, 0.37, 0], { opacity: 0.45 });
  liquid.castShadow = false;
  const shell = k.box(a, a, a, '#e94f8a', [0, a / 2 + 0.12, 0], { opacity: 0.55 });
  const core = k.box(a, a, a, '#fbf3d6', [0, a / 2 + 0.12, 0]);
  shell.castShadow = true;
  k.label(`a = ${n(a, 1)} cm`, [a / 2 + 0.6, 0.2, a / 2 + 0.2], { bg: false, color: COLOR.dark });
  const lab = k.label('', [0, a + 0.9, 0], { color: '#b23a6c' });
  return {
    camera: { pos: [3.2 + a, 2.8 + a, 5 + a * 1.2], target: [0, a / 2, 0] },
    thumb: { pos: [2.2 + a, 1.8 + a * 0.8, 3.2 + a], target: [0, a / 2, 0] },
    sky: '#eef5f0',
    update(s) {
      const d = Math.min(0.1 * Math.sqrt(s.t), a / 2), c = Math.max(a - 2 * d, 0.0001);
      core.scale.setScalar(c / a); core.visible = c > 0.001;
      lab.setText(`${pick({ en: 'reached', vi: 'đã ngấm' })} ${n(soaked(a, d) * 100, 0)} % · ${n(s.t, 0)}/${n(fullTime(a), 0)} ${pick({ en: 'min', vi: 'phút' })}`);
    },
  };
};

/* ---------- Khám phá tế bào ---------- */
export const cellExplorer: View3D = (k, _s, p) => {
  const cell = p.cell as string, part = p.part === 'none' ? null : (p.part as string);
  k.ground(16, 12, LAB, { grid: 1 });
  const g = k.group([0, 2.2, 0]);
  const col = (key: string) => PARTS[key as keyof typeof PARTS].color;
  const hi = (key: string) => (part === key ? { emissive: col(key) } : {});
  const dimmed = (key: string) => !!part && part !== key;
  const op = (key: string, base = 1) => (dimmed(key) ? Math.min(base, 0.35) : base);
  const tag = (key: string, pos: Vec) => { if (part === key) k.label(pick(PARTS[key as keyof typeof PARTS]), [pos[0], pos[1] + 2.2 + 0.6, pos[2]], { color: col(key) }); };
  if (cell === 'bacteria') {
    const wall = k.capsule(1.05, 2.6, col('wall'), [0, 0, 0], { opacity: op('wall', 0.3), ...hi('wall') }, g); wall.rotation.z = Math.PI / 2;
    const mem = k.capsule(0.95, 2.5, col('membrane'), [0, 0, 0], { opacity: op('membrane', 0.25), ...hi('membrane') }, g); mem.rotation.z = Math.PI / 2;
    const pts: Vec[] = []; for (let i = 0; i < 40; i++) pts.push([Math.sin(i * 0.9) * 0.6, Math.cos(i * 1.3) * 0.35, Math.sin(i * 0.5) * 0.3]);
    k.tube(pts.map(([x, y, z]) => [x, y + 2.2, z] as Vec), col('nucleus'), 0.03, { opacity: op('nucleus'), ...hi('nucleus') });
    const fl: Vec[] = []; for (let i = 0; i <= 30; i++) fl.push([2.3 + i * 0.09, 2.2 + Math.sin(i * 0.6) * 0.15, Math.cos(i * 0.6) * 0.15]);
    k.tube(fl, col('flagellum'), 0.03, { opacity: op('flagellum'), ...hi('flagellum') });
    tag('wall', [0, 0.9, 0]); tag('membrane', [0, 0.8, 0]); tag('nucleus', [0, 0.4, 0]); tag('flagellum', [3, 0.3, 0]);
  } else {
    const plant = cell === 'plant';
    if (plant) {
      k.rbox(4.6, 3.2, 3.2, col('wall'), [0, 0, 0], { opacity: op('wall', 0.28), ...hi('wall') }, g, 0.3);
      k.rbox(4.3, 2.9, 2.9, col('membrane'), [0, 0, 0], { opacity: op('membrane', 0.18), ...hi('membrane') }, g, 0.3);
      k.rbox(2.6, 2.0, 2.0, '#bfe6ef', [0.5, 0, 0], { opacity: op('vacuole', 0.45), ...hi('vacuole') }, g, 0.6);
      [[-1.6, 1, 0.8], [1.5, -1.1, 0.9], [-1.4, -1.0, -0.9], [1.6, 1.1, -0.8], [0.2, 1.2, 1.1]].forEach(([x, y, z], i) => {
        const c = k.sphere(0.32, col('chloro'), [x, y, z], { opacity: op('chloro'), ...hi('chloro') }, g); c.scale.set(1.5, 0.75, 0.9); c.rotation.z = i;
      });
      tag('wall', [0, 1.7, 0]); tag('vacuole', [0.5, 1.1, 0]); tag('chloro', [-1.6, 1.4, 0.8]); tag('membrane', [0, 1.5, 0]);
    } else {
      k.sphere(2.2, col('membrane'), [0, 0, 0], { opacity: op('membrane', 0.2), ...hi('membrane') }, g);
      k.sphere(0.22, '#bfe6ef', [1.2, -0.9, 0.6], { opacity: op('vacuole', 0.8), ...hi('vacuole') }, g);
      tag('membrane', [0, 2.2, 0]); tag('vacuole', [1.2, -0.5, 0.6]);
    }
    const nx = plant ? -1.4 : -0.2;
    k.sphere(0.75, col('nucleus'), [nx, 0.1, 0], { opacity: op('nucleus', 0.85), ...hi('nucleus') }, g);
    k.sphere(0.25, '#5a3fb5', [nx + 0.15, 0.2, 0.4], { opacity: op('nucleus') }, g);
    for (let i = 0; i < 3; i++) { const t = k.mesh3(new THREE.TorusGeometry(1.0 + i * 0.18, 0.05, 8, 40, Math.PI * 1.1), col('er'), [nx, 0.1, 0], { opacity: op('er'), ...hi('er') }, g); t.rotation.set(0.4, 0.3 + i * 0.2, 0.8); }
    for (let i = 0; i < 4; i++) { const d = k.cyl(0.55 - i * 0.06, 0.55 - i * 0.06, 0.06, col('golgi'), [plant ? -0.9 : 1.0, (plant ? -1.0 : 0.9) + i * 0.13, plant ? 0.9 : -0.6], { opacity: op('golgi'), ...hi('golgi') }, g); d.rotation.x = 0.3; }
    [[1.2, 0.6, 0.9], [-0.9, -1.1, 0.7], [0.4, -0.8, -1.2]].forEach(([x, y, z], i) => {
      const m = k.capsule(0.16, 0.45, col('mito'), [plant ? x * 1.3 : x, y, z], { opacity: op('mito'), ...hi('mito') }, g); m.rotation.set(i, i * 0.7, 1.2);
    });
    tag('nucleus', [nx, 0.8, 0]); tag('er', [nx + 1, 0.6, 0]); tag('golgi', [plant ? -0.9 : 1.0, plant ? -0.4 : 1.5, 0]); tag('mito', [1.2, 0.9, 0.9]);
  }
  // ribosome: chấm nhỏ khắp tế bào chất
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399, r = Math.sqrt((i + 0.5) / 70) * (cell === 'bacteria' ? 0.75 : 1.7), y = (rnd(i) - 0.5) * (cell === 'bacteria' ? 1.2 : 2.6);
    k.sphere(0.04, col('ribosome'), [Math.cos(a) * r * (cell === 'bacteria' ? 2.2 : 1), y * 0.5, Math.sin(a) * r * (cell === 'bacteria' ? 0.9 : 1)], { opacity: op('ribosome'), ...hi('ribosome') }, g);
  }
  tag('ribosome', [0.5, 0.6, 0.5]);
  return { camera: { pos: [4, 4.6, 7.5], target: [0, 2.2, 0] }, thumb: { pos: [3, 3.6, 5.6], target: [0, 2.2, 0] }, sky: '#eef5f0' };
};

/* ---------- Thẩm thấu ---------- */
export const osmosis: View3D = (k, _s, p) => {
  const plant = p.cell === 'plant', c = p.c as number;
  k.ground(14, 10, LAB, { grid: 1 });
  glass(k, new THREE.CylinderGeometry(3, 3, 3.2, 48, 1, true), [0, 1.6, 0]);
  const water = k.cyl(2.95, 2.95, 2.6, '#cfe8f7', [0, 1.3, 0], { opacity: 0.25 + 0.2 * Math.min(c, 1) });
  water.castShadow = false;
  const cellG = k.group([0, 1.4, 0]);
  let body: THREE.Mesh, core: THREE.Mesh | null = null;
  if (plant) {
    k.rbox(3, 1.8, 1.4, '#6a9a3a', [0, 0, 0], { opacity: 0.25 }, cellG, 0.15);
    body = k.rbox(2.8, 1.6, 1.2, '#d986b8', [0, 0, 0], { rough: 0.6 }, cellG, 0.35);
    core = k.sphere(0.22, '#a28bd8', [-0.8, 0.2, 0.2], undefined, cellG);
  } else {
    body = k.cyl(1.1, 1.1, 0.42, '#e04848', [0, 0, 0], { rough: 0.5 }, cellG);
    body.rotation.x = Math.PI / 2;
    k.mesh3(new THREE.TorusGeometry(1.0, 0.22, 16, 48), '#e04848', [0, 0, 0], { rough: 0.5 }, cellG);
  }
  const frags = Array.from({ length: 10 }, (_, i) => { const f = k.sphere(0.12, '#e04848', [Math.cos(i) * 1.2, 1.4 + Math.sin(i * 2) * 0.6, Math.sin(i) * 1.2]); f.visible = false; return f; });
  const arrows = [0, 1, 2, 3].map(() => k.arrow('#3a8fd0', 0.05));
  const lab = k.label('', [0, 3.6, 0]);
  return {
    camera: { pos: [0.5, 3.6, 7.6], target: [0, 1.4, 0] },
    thumb: { pos: [0.4, 2.8, 5.2], target: [0, 1.4, 0] },
    sky: '#eef5f0',
    update(s, pp) {
      const v = s.v as number;
      if (plant) { const q = Math.sqrt(v); body.scale.set(q, q, Math.max(q, 0.7)); }
      else { cellG.visible = !s.burst; cellG.scale.setScalar(Math.cbrt(v)); frags.forEach((f) => (f.visible = s.burst)); }
      if (core) core.position.x = -0.8 * Math.sqrt(v);
      const into = s.flow > 0.002, out = s.flow < -0.002;
      arrows.forEach((a, i) => {
        const ang = (i / 4) * Math.PI * 2 + 0.4, R1 = 2.4, R2 = 1.7, P1 = V(Math.cos(ang) * R1, 1.4, Math.sin(ang) * R1 * 0.6), P2 = V(Math.cos(ang) * R2, 1.4, Math.sin(ang) * R2 * 0.6);
        if (into) a.set(P1, P2.clone().sub(P1)); else if (out) a.set(P2, P1.clone().sub(P2)); else a.set(P1, [0, 0, 0]);
      });
      const cc = pp.c as number, ton = Math.abs(cc - C_IN) < 1e-9 ? pick({ en: 'isotonic', vi: 'đẳng trương' }) : cc > C_IN ? pick({ en: 'hypertonic', vi: 'ưu trương' }) : pick({ en: 'hypotonic', vi: 'nhược trương' });
      lab.setText(`${ton} · ${s.burst ? pick({ en: 'burst', vi: 'tế bào vỡ' }) : `V = ${n(v * 100, 0)} %`}${into ? ' · ' + pick({ en: 'water in', vi: 'nước vào' }) : out ? ' · ' + pick({ en: 'water out', vi: 'nước ra' }) : ''}`);
    },
  };
};

/* ---------- Enzyme ---------- */
export const enzyme: View3D = (k, _s, p) => {
  const e = p.e as keyof typeof ENZ;
  k.ground(14, 10, LAB, { grid: 1 });
  // bể ổn nhiệt + ống nghiệm
  const bath = k.rbox(4, 1.6, 2.4, '#9fb4c7', [0, 0.8, 0], { opacity: 0.3 }, undefined, 0.1); bath.castShadow = false;
  const hot = Math.min((p.T as number) / 90, 1);
  k.box(3.8, 1.2, 2.2, `rgb(${Math.round(150 + 100 * hot)},${Math.round(200 - 60 * hot)},${Math.round(240 - 150 * hot)})`, [0, 0.62, 0], { opacity: 0.35 });
  glass(k, new THREE.CylinderGeometry(0.32, 0.32, 3, 32, 1, true), [0, 2, 0]);
  const liquid = k.cyl(0.3, 0.3, 1.8, '#2a2c6e', [0, 1.4, 0]);
  const mat = own(liquid, '#2a2c6e');
  // phân tử enzyme (khối có "khe" trung tâm hoạt động) và cơ chất bay quanh
  const enz = k.group([2.6, 2.4, 0]);
  const body = k.sphere(0.55, '#7b5cd6', [0, 0, 0], { rough: 0.4 }, enz);
  const notch = k.box(0.4, 0.4, 0.7, '#f4f1ff', [0.45, 0.2, 0], undefined, enz); notch.rotation.z = 0.6;
  const subs = Array.from({ length: 6 }, (_, i) => k.sphere(0.13, '#d6a51f', [2.6 + Math.cos(i) * 1.1, 2.4 + Math.sin(i * 1.7) * 0.7, Math.sin(i) * 0.6]));
  k.label(pick(ENZ[e]), [2.6, 3.4, 0], { color: '#5a3fb5' });
  const lab = k.label('', [0, 3.9, 0]);
  return {
    camera: { pos: [1.6, 3.6, 7], target: [1.2, 1.8, 0] },
    thumb: { pos: [1.4, 2.9, 5], target: [1.2, 1.9, 0] },
    sky: '#f3f1ea',
    update(s, pp, dt) {
      const T = pp.T as number, pH = pp.pH as number, left = s.S / s.S0, r = relRate(pp.e, T, pH, pp.S);
      mat.color.set(pp.e === 'pepsin' ? new THREE.Color('#d6deec').lerp(new THREE.Color('#ebebe4'), left) : new THREE.Color('#c9a227').lerp(new THREE.Color('#2a2c6e'), left));
      body.scale.set(1, T > ENZ[pp.e as keyof typeof ENZ].T + 15 ? 0.7 : 1, 1); // biến tính: méo hình
      notch.visible = T <= ENZ[pp.e as keyof typeof ENZ].T + 15;
      subs.forEach((sp, i) => { const a = s.t * (0.6 + 2 * r) + i; sp.position.set(2.6 + Math.cos(a) * (0.9 + 0.3 * Math.sin(a * 2)), 2.4 + Math.sin(a * 1.3) * 0.6, Math.sin(a) * 0.6); sp.visible = left > 0.02; });
      void dt;
      lab.setText(`${n(T, 0)} °C · pH ${n(pH, 1)} · ${pick({ en: 'rate', vi: 'tốc độ' })} ${n(r * 100, 0)} %`);
    },
  };
};

/* ---------- Quang hợp ---------- */
export const photosynthesis: View3D = (k, _s, p) => {
  const I = p.I as number;
  k.ground(14, 10, LAB, { grid: 1 });
  // đèn
  k.cyl(0.08, 0.08, 2.6, '#3b4256', [-3.2, 1.3, 0], { metal: 0.6 });
  const shade = k.cyl(0.2, 0.55, 0.6, '#2f4f6f', [-3, 2.7, 0], { metal: 0.5 }); shade.rotation.z = -1.2;
  k.sphere(0.25, '#fff2c0', [-2.7, 2.6, 0], { emissive: I > 0 ? '#ffd860' : '#000000' });
  if (I > 0) { const beam = k.cyl(0.2, 1.4, 2.4, '#fff2b0', [-1.5, 2.1, 0], { opacity: 0.1 + 0.25 * (I / 100) }); beam.rotation.z = Math.PI / 2 + 0.25; beam.castShadow = false; }
  // cốc nước, ống nghiệm úp, rong
  glass(k, new THREE.CylinderGeometry(1.4, 1.4, 3, 40, 1, true), [0, 1.5, 0]);
  const water = k.cyl(1.37, 1.37, 2.6, '#cfe8f7', [0, 1.3, 0], { opacity: 0.3 }); water.castShadow = false;
  glass(k, new THREE.CylinderGeometry(0.35, 0.35, 2.4, 32, 1, true), [0, 1.6, 0]);
  const gas = k.cyl(0.33, 0.33, 1, '#ffffff', [0, 2.6, 0], { opacity: 0.7 }); gas.castShadow = false;
  for (let i = 0; i < 6; i++) { const lf = k.capsule(0.05, 0.35, '#2e9a4a', [Math.sin(i) * 0.12, 0.4 + i * 0.22, Math.cos(i) * 0.12], { rough: 0.6 }); lf.rotation.z = (i % 2 ? 1 : -1) * 0.8; }
  k.cyl(0.03, 0.03, 1.5, '#2e8a3a', [0, 1.0, 0]);
  const bub = Array.from({ length: 14 }, () => k.sphere(0.05, '#ffffff', [0, 0, 0], { opacity: 0.8 }));
  const lab = k.label('', [0, 3.6, 0], { color: '#1f6f3a' });
  return {
    camera: { pos: [0.6, 3, 6.5], target: [-0.8, 1.6, 0] },
    thumb: { pos: [0.4, 2.6, 4.8], target: [-0.6, 1.7, 0] },
    sky: '#eef5f0',
    update(s, pp) {
      const frac = Math.min(0.5, s.count / 600); gas.scale.y = Math.max(0.02, frac * 2); gas.position.y = 2.8 - (frac * 2.4) / 2;
      bub.forEach((b, i) => { const x = s.list[i]; b.visible = !!x; if (x) b.position.set(-0.08 + x.x * 0.16, 1.7 + x.y * 0.9, 0); });
      lab.setText(`${n(bubbles(pp.I, pp.C, pp.T), 0)} ${pick({ en: 'O₂ bubbles/min', vi: 'bọt O₂/phút' })}`);
    },
    hud(ctx, W, H, _s, pp) {
      const a: number[][] = []; for (let x = 0; x <= 100; x += 2) a.push([x, bubbles(x, pp.C, pp.T)]);
      hudPlot(ctx, W, H, { xMax: 100, yMax: 70, xLabel: pick({ en: 'light (%)', vi: 'ánh sáng (%)' }), yLabel: pick({ en: 'bubbles/min', vi: 'bọt/phút' }), series: [{ pts: a, color: '#2e9a4a', width: 2.4 }], marker: [pp.I as number, bubbles(pp.I, pp.C, pp.T)] });
    },
  };
};

/* ---------- Hô hấp và lên men ---------- */
export const respiration: View3D = (k, _s, p) => {
  k.ground(14, 10, LAB, { grid: 1 });
  glass(k, new THREE.CylinderGeometry(0.35, 1.6, 2.6, 48, 1, true), [0, 1.3, 0]);
  glass(k, new THREE.CylinderGeometry(0.35, 0.35, 0.8, 32, 1, true), [0, 3, 0]);
  const liq = k.cyl(0.95, 1.55, 1.2, '#e9d28c', [0, 0.62, 0], { opacity: 0.75 }); liq.castShadow = false;
  const yeast = Array.from({ length: 30 }, (_, i) => k.sphere(0.07, '#c89b5e', [(rnd(i) - 0.5) * 2, 0.2 + rnd(i + 5) * 0.9, (rnd(i + 9) - 0.5) * 1.6]));
  const balloon = k.sphere(0.6, '#e8566c', [0, 3.9, 0], { rough: 0.25 });
  if (p.o2 === 'aerobic') { k.tube([[1.8, 2.8, 0], [0.9, 2.8, 0], [0.45, 1.6, 0], [0.4, 0.4, 0]], '#9aa4b5', 0.05); k.label(pick({ en: 'air in', vi: 'sục khí' }), [2, 3.1, 0], { bg: false }); }
  const lab = k.label('', [0, 5.6, 0]);
  return {
    camera: { pos: [2.2, 3.4, 6.4], target: [0, 2, 0] },
    thumb: { pos: [1.6, 3, 4.8], target: [0, 2.2, 0] },
    sky: '#f5f1e8',
    update(s, pp) {
      const vol = Math.min(s.co2 / 6, 1), r = 0.25 + 0.9 * Math.cbrt(vol);
      balloon.scale.set(r / 0.6 * 0.85, r / 0.6, r / 0.6 * 0.85); balloon.position.y = 3.4 + r;
      const alive = fYeast(pp.T) > 0;
      yeast.forEach((y, i) => { y.position.y = 0.2 + ((rnd(i + 5) * 0.9 + (alive && s.glu > 0 ? s.t * 0.05 : 0)) % 0.95); });
      lab.setText(alive ? `CO₂ ${n(s.co2, 2)} L · ${pick({ en: 'alcohol', vi: 'rượu' })} ${n(s.eth, 1)} g` : pick({ en: 'Yeast killed by heat', vi: 'Nấm men chết vì nóng' }));
    },
  };
};

/* ---------- Bộ vẽ NST 3D dùng chung cho nguyên phân / giảm phân ---------- */
type Chr = { x: number; y: number; len: number; color: string; kind: 'X' | 'I'; rot: number; tips?: (string | null | undefined)[] };
function chromPool(k: Kit, size: number) {
  const items = Array.from({ length: size }, () => {
    const g = k.group();
    const a = k.capsule(0.07, 1, '#ffffff', [0, 0, 0], undefined, g), b = k.capsule(0.07, 1, '#ffffff', [0, 0, 0], undefined, g);
    const ta = k.sphere(0.08, '#ffffff', [0, 0, 0], undefined, g), tb = k.sphere(0.08, '#ffffff', [0, 0, 0], undefined, g);
    const ma = own(a, '#fff'), mb = own(b, '#fff'), mta = own(ta, '#fff'), mtb = own(tb, '#fff');
    return { g, a, b, ta, tb, ma, mb, mta, mtb };
  });
  return (list: Chr[]) => items.forEach((it, i) => {
    const c = list[i]; it.g.visible = !!c; if (!c) return;
    const L = c.len;
    it.g.position.set(c.x, c.y, 0); it.g.rotation.set(0, 0, c.rot);
    [it.a, it.b].forEach((m, j) => { m.scale.set(1, Math.max(0.05, L - 0.14), 1); m.position.set(c.kind === 'X' ? (j ? 0.08 : -0.08) : 0, 0, 0); m.visible = c.kind === 'X' || j === 0; });
    it.ma.color.set(c.color); it.mb.color.set(c.color);
    [[it.ta, it.mta, 0], [it.tb, it.mtb, 1]].forEach(([s, m, j]) => {
      const tip = c.tips?.[j as number]; const sp = s as THREE.Mesh; sp.visible = !!tip && (c.kind === 'X' || j === 0);
      if (tip) { (m as THREE.MeshStandardMaterial).color.set(tip); sp.position.set(c.kind === 'X' ? (j ? 0.08 : -0.08) : 0, -L / 2 + 0.12, 0); sp.scale.set(1, 1.6, 1); }
    });
  });
}
/** Tâm tế bào trong cảnh phân bào (cùng độ cao với NST). */
const CY = 2.4;
function cellPool(k: Kit, size: number) {
  const cells = Array.from({ length: size }, () => { const m = k.sphere(1, '#fdf1dc', [0, 0, 0], { opacity: 0.22 }); m.castShadow = false; return m; });
  const nuclei = Array.from({ length: size }, () => { const m = k.sphere(1, '#c9b8f0', [0, 0, 0], { opacity: 0.25 }); m.castShadow = false; return m; });
  return (list: { x: number; rx: number; ry: number; nuc?: number }[]) => {
    cells.forEach((m, i) => { const c = list[i]; m.visible = !!c; if (c) { m.position.set(c.x, CY, 0); m.scale.set(c.rx, c.ry, c.ry * 0.7); } });
    nuclei.forEach((m, i) => { const c = list[i]; m.visible = !!c && !!c.nuc; if (c?.nuc) { m.position.set(c.x, CY, 0); m.scale.setScalar(c.nuc); } });
  };
}
function spindle3D(k: Kit) {
  const lines = Array.from({ length: 32 }, () => k.line([[0, 0, 0], [0, 0, 0]], '#8a93a6', { opacity: 0.5 }));
  return (poles: number[][], targets: number[][]) => {
    let j = 0;
    poles.forEach(([px, py]) => targets.forEach(([tx, ty]) => { if (j < lines.length) { lines[j].visible = true; lines[j++].setPoints([V(px, py, 0), V(tx, ty, 0)]); } }));
    for (; j < lines.length; j++) lines[j].visible = false;
  };
}

/* ---------- Nguyên phân ---------- */
export const mitosis: View3D = (k, _s, p) => {
  const n2 = p.n2 as number, np = n2 / 2;
  k.ground(14, 10, LAB, { grid: 1 });
  const setCells = cellPool(k, 2), setChr = chromPool(k, 2 * n2), setSp = spindle3D(k);
  const base: { c: string; len: number; id: number }[] = [];
  for (let i = 0; i < np; i++) { base.push({ c: MOM[i], len: LEN[i] * 0.9, id: 2 * i }); base.push({ c: DAD[i], len: LEN[i] * 0.9, id: 2 * i + 1 }); }
  const lab = k.label('', [0, 4.6, 0]);
  const Y = 2.4, py = (j: number) => Y + (j - (base.length - 1) / 2) * Math.min(2.4 / base.length, 0.45);
  const sc = (c: { id: number }) => [(rnd(c.id + 1) - 0.5) * 1.6, Y + (rnd(c.id + 7) - 0.5) * 1.4, (rnd(c.id + 3) - 0.5) * 2.4];
  const PH = ['Kì trung gian', 'Kì đầu', 'Kì giữa', 'Kì sau', 'Kì cuối'], PHE = ['Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase'];
  return {
    camera: { pos: [0.5, 3.4, 7.2], target: [0, 2.4, 0] },
    thumb: { pos: [0.3, 3, 5.4], target: [0, 2.4, 0] },
    sky: '#f6f2ea',
    update(s) {
      const { i, u } = mitoAt(s.t), list: Chr[] = [];
      let cells = [{ x: 0, rx: 2.4, ry: 1.9, nuc: i === 0 ? 1.0 : i === 1 ? 1.0 * (1 - u) : 0 }];
      if (i === 0) base.forEach((c) => { const [x, y, r] = sc(c); list.push({ x: x * 0.5, y: Y + (y - Y) * 0.5, len: c.len * 0.5, color: c.c, kind: u > 0.5 ? 'X' : 'I', rot: r }); });
      if (i === 1) base.forEach((c) => { const [x, y, r] = sc(c); list.push({ x, y, len: c.len * (0.7 + 0.3 * u), color: c.c, kind: 'X', rot: r }); });
      if (i === 2) { const e = Math.min(1, u * 2); base.forEach((c, j) => { const [x, y, r] = sc(c); list.push({ x: x * (1 - e), y: y + (py(j) - y) * e, len: c.len, color: c.c, kind: 'X', rot: r * (1 - e) + (Math.PI / 2) * e }); }); }
      if (i === 3) { const d = u * 1.5; base.forEach((c, j) => { list.push({ x: -d - 0.3, y: py(j), len: c.len, color: c.c, kind: 'I', rot: Math.PI / 2 }); list.push({ x: d + 0.3, y: py(j), len: c.len, color: c.c, kind: 'I', rot: -Math.PI / 2 }); }); }
      if (i === 4) {
        const split = u > 0.75;
        cells = split ? [{ x: -1.25, rx: 1.2, ry: 1.6, nuc: 0.7 }, { x: 1.25, rx: 1.2, ry: 1.6, nuc: 0.7 }] : [{ x: 0, rx: 2.4, ry: 1.9 * (1 - 0.3 * u), nuc: 0 }];
        [-1, 1].forEach((sg) => base.forEach((c, j) => list.push({ x: sg * (split ? 1.25 : 1.8) + (rnd(c.id + 11) - 0.5) * 0.6, y: Y + (j - (base.length - 1) / 2) * 0.22, len: c.len * (1 - 0.35 * u), color: c.c, kind: 'I', rot: (rnd(c.id + 5) - 0.5) * 1.5 })));
      }
      setCells(cells.map((c) => ({ ...c, x: c.x })));
      setChr(list);
      setSp(i === 2 || i === 3 ? [[-2.1, Y], [2.1, Y]] : [], i === 2 ? base.map((_, j) => [0, py(j)]) : i === 3 ? base.map((_, j) => [0, py(j)]) : []);
      lab.setText(pick({ en: PHE[i], vi: PH[i] }));
    },
  };
};

/* ---------- Giảm phân ---------- */
export const meiosis: View3D = (k, _s, p) => {
  const n2 = p.n2 as number, np = n2 / 2, cross = !!p.cross;
  k.ground(14, 10, LAB, { grid: 1 });
  const setCells = cellPool(k, 4), setChr = chromPool(k, 4 * np + 2 * n2), setSp = spindle3D(k);
  const Y = 2.4, lab = k.label('', [0, 4.6, 0]);
  const PH = ['Kì trung gian', 'Kì đầu I', 'Kì giữa I', 'Kì sau I', 'Kì cuối I', 'Kì giữa II', 'Kì sau II', 'Kì cuối II'];
  const PHE = ['Interphase', 'Prophase I', 'Metaphase I', 'Anaphase I', 'Telophase I', 'Metaphase II', 'Anaphase II', 'Telophase II'];
  const tips = (kk: number, mom: boolean) => (cross ? (mom ? [null, DAD[kk]] : [MOM[kk], null]) : []);
  const pairY = (kk: number) => Y + (kk - (np - 1) / 2) * 0.7;
  return {
    camera: { pos: [0.5, 3.4, 7.6], target: [0, 2.4, 0] },
    thumb: { pos: [0.3, 3, 5.6], target: [0, 2.4, 0] },
    sky: '#f6f2ea',
    update(s) {
      const { i, u } = meioAt(s.t), list: Chr[] = [];
      const side = (kk: number, mom: boolean) => ((s.flip[kk] ? mom : !mom) ? -1 : 1);
      let cells: { x: number; rx: number; ry: number; nuc?: number }[] = [{ x: 0, rx: 2.4, ry: 1.9, nuc: i === 0 ? 1 : 0 }];
      if (i === 0) for (let kk = 0; kk < np; kk++) [true, false].forEach((mom, m) => list.push({ x: (m ? 0.35 : -0.35) + (kk - (np - 1) / 2) * 0.3, y: Y + (kk - (np - 1) / 2) * 0.4, len: LEN[kk] * 0.5, color: mom ? MOM[kk] : DAD[kk], kind: u > 0.5 ? 'X' : 'I', rot: 0.3 }));
      if (i === 1) for (let kk = 0; kk < np; kk++) { const gap = 0.45 - 0.28 * Math.min(1, u * 1.6); [true, false].forEach((mom) => list.push({ x: (mom ? -gap / 2 : gap / 2) + (kk - (np - 1) / 2) * 0.5, y: pairY(kk), len: LEN[kk] * 0.9, color: mom ? MOM[kk] : DAD[kk], kind: 'X', rot: 0.2, tips: u > 0.55 ? tips(kk, mom) : [] })); }
      if (i === 2 || i === 3) { const d = i === 3 ? 0.25 + u * 1.4 : 0.25; for (let kk = 0; kk < np; kk++) [true, false].forEach((mom) => list.push({ x: side(kk, mom) * d, y: pairY(kk), len: LEN[kk] * 0.9, color: mom ? MOM[kk] : DAD[kk], kind: 'X', rot: Math.PI / 2, tips: tips(kk, mom) })); }
      if (i >= 4) {
        const four = i === 7 && u > 0.5;
        cells = four ? [-2.4, -0.8, 0.8, 2.4].map((x) => ({ x, rx: 0.75, ry: 1.1, nuc: 0.45 })) : [{ x: -1.3, rx: 1.2, ry: 1.6 }, { x: 1.3, rx: 1.2, ry: 1.6 }];
        const cs = four ? 4 : 2;
        for (let c = 0; c < cs; c++) {
          const sd = cs === 2 ? (c ? 1 : -1) : c < 2 ? -1 : 1, cx = cells[c].x, sub = c % 2;
          for (let kk = 0; kk < np; kk++) {
            const mom = s.flip[kk] ? sd < 0 : sd > 0, col = mom ? MOM[kk] : DAD[kk], tp = tips(kk, mom), y = Y + (kk - (np - 1) / 2) * 0.45;
            if (i === 4 || i === 5) list.push({ x: cx, y, len: LEN[kk] * 0.8, color: col, kind: 'X', rot: i === 5 ? Math.PI / 2 : 0.3, tips: tp });
            else if (!four) { const d2 = (i === 6 ? u : 1) * 0.6; list.push({ x: cx - d2, y, len: LEN[kk] * 0.8, color: col, kind: 'I', rot: Math.PI / 2, tips: [tp[0]] }); list.push({ x: cx + d2, y, len: LEN[kk] * 0.8, color: col, kind: 'I', rot: -Math.PI / 2, tips: [tp[1]] }); }
            else list.push({ x: cx, y, len: LEN[kk] * 0.6, color: col, kind: 'I', rot: 0.2, tips: [tp[sub]] });
          }
        }
      }
      setCells(cells);
      setChr(list);
      setSp(i === 2 || i === 3 ? [[-2.1, Y], [2.1, Y]] : [], i === 2 || i === 3 ? Array.from({ length: np }, (_, kk) => [0, pairY(kk)]) : []);
      lab.setText(pick({ en: PHE[i], vi: PH[i] }));
    },
  };
};

/* ---------- Sinh trưởng vi khuẩn ---------- */
export const microbeGrowth: View3D = (k, _s, p) => {
  k.ground(14, 10, LAB, { grid: 1 });
  glass(k, new THREE.CylinderGeometry(0.4, 1.8, 2.8, 48, 1, true), [0, 1.4, 0]);
  glass(k, new THREE.CylinderGeometry(0.4, 0.4, 0.9, 32, 1, true), [0, 3.25, 0]);
  k.cyl(0.42, 0.42, 0.35, '#efe6cf', [0, 3.75, 0], { rough: 0.9 }); // nút bông
  const broth = k.cyl(1.05, 1.75, 1.3, '#e8dc9a', [0, 0.67, 0]);
  const mat = own(broth, '#e8dc9a', 0.5);
  const rods = Array.from({ length: 90 }, (_, i) => { const r = k.capsule(0.05, 0.16, '#b5895a', [(rnd(i) - 0.5) * 2.4, 0.15 + rnd(i + 3) * 1.1, (rnd(i + 7) - 0.5) * 2.4]); r.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); r.visible = false; return r; });
  const lab = k.label('', [0, 4.5, 0]);
  return {
    camera: { pos: [-1.5, 3.4, 6.8], target: [1.5, 1.6, 0] },
    thumb: { pos: [0.6, 2.6, 4.6], target: [0, 1.4, 0] },
    sky: '#f2f5ee',
    update(s, pp) {
      const N = bacCells(s.t, pp.N0, pp.g, NMAX[pp.food as keyof typeof NMAX]), turb = Math.max(0, (Math.log10(N) - 2) / 7);
      mat.opacity = 0.45 + 0.45 * turb; mat.color.set(new THREE.Color('#efe6b4').lerp(new THREE.Color('#b9a46a'), turb));
      const shown = Math.round(turb * rods.length);
      rods.forEach((r, i) => { const x = r.position.x, z = r.position.z, inside = Math.hypot(x, z) < 1.2 + (1 - r.position.y / 1.3) * 0.4; r.visible = i < shown && inside; });
      lab.setText(`t = ${n(s.t / 60, 1)} h · N ≈ ${N.toExponential(1).replace('e+', '·10^')}`);
    },
    hud(ctx, W, H, s) {
      hudPlot(ctx, W, H, { xMax: 24, yMin: 2, yMax: 10, xLabel: 't (h)', yLabel: 'log N', series: [{ pts: s.hist.map(([t, y]: number[]) => [t / 60, y]), color: '#2e7d4a', width: 2.6 }], marker: [s.t / 60, s.hist.length ? s.hist[s.hist.length - 1][1] : 0] });
    },
  };
};

/* ---------- Virus (phage) ---------- */
function phage3D(k: Kit, scale = 1) {
  const g = k.group();
  const head = k.mesh3(new THREE.IcosahedronGeometry(0.32 * scale, 0), '#6b5fb5', [0, 0.85 * scale, 0], { rough: 0.35, metal: 0.2 }, g);
  k.cyl(0.07 * scale, 0.07 * scale, 0.6 * scale, '#8f86c9', [0, 0.35 * scale, 0], undefined, g);
  k.cyl(0.16 * scale, 0.16 * scale, 0.05 * scale, '#5a4fa0', [0, 0.05 * scale, 0], undefined, g);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const leg = k.cyl(0.015 * scale, 0.015 * scale, 0.4 * scale, '#3f3685', [Math.cos(a) * 0.2 * scale, -0.1 * scale, Math.sin(a) * 0.2 * scale], undefined, g); leg.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); }
  return { g, head };
}
export const virus: View3D = (k) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const host = k.group([0, 1.2, 0]);
  const wall = k.capsule(1.1, 3, '#f3e3c2', [0, 0, 0], { opacity: 0.55, rough: 0.6 }, host); wall.rotation.z = Math.PI / 2;
  const dna: Vec[] = []; for (let i = 0; i < 40; i++) dna.push([Math.sin(i * 0.9) * 0.9, 1.2 + Math.cos(i * 1.3) * 0.35, Math.sin(i * 0.5) * 0.4]);
  const hostDna = k.tube(dna, '#8a6d55', 0.03);
  const attacker = phage3D(k, 1.4);
  const inj = k.tube([[0, 2.3, 0], [0, 2.3, 0]], '#e2533f', 0.035);
  const parts = Array.from({ length: 14 }, (_, i) => k.sphere(0.09, i % 2 ? '#e2533f' : '#9c92d6', [(rnd(i) - 0.5) * 3, 1.2 + (rnd(i + 4) - 0.5) * 1.2, (rnd(i + 8) - 0.5) * 1]));
  const kids = Array.from({ length: 16 }, () => phage3D(k, 0.5));
  const frags = Array.from({ length: 10 }, (_, i) => { const f = k.capsule(0.12, 0.5, '#e6cfa0', [0, 0, 0], { opacity: 0.6 }); f.rotation.set(i, i * 2, 0); return f; });
  const lab = k.label('', [0, 4.2, 0]);
  const ST = ['Hấp phụ', 'Xâm nhập', 'Sinh tổng hợp', 'Lắp ráp', 'Phóng thích'], STE = ['Attachment', 'Penetration', 'Biosynthesis', 'Assembly', 'Release'];
  return {
    camera: { pos: [1.2, 3.6, 7], target: [0, 1.6, 0] },
    thumb: { pos: [0.8, 3.2, 5.2], target: [0, 1.7, 0] },
    sky: '#eef2f8',
    update(s) {
      const { i, u } = stageAt(s.t), burst = i === 4 && u > 0.25;
      host.visible = !burst; hostDna.visible = !burst && i < 2;
      attacker.g.visible = !burst; attacker.g.position.set(0, i === 0 ? 3.6 - u * 1.3 : 2.3, 0);
      (attacker.head.material as THREE.MeshStandardMaterial).opacity = i >= 1 && (i > 1 || u > 0.6) ? 0.35 : 1;
      (attacker.head.material as THREE.MeshStandardMaterial).transparent = true;
      inj.visible = i === 1 || i === 2; if (inj.visible) inj.setPoints([[0, 2.3, 0], [0.1, 2.3 - (i === 1 ? u : 1) * 1.1, 0.05]]);
      parts.forEach((pt, j) => (pt.visible = i === 2 && j < Math.floor(2 + u * 12)));
      kids.forEach((kd, j) => {
        const inside = i === 3 ? j < Math.floor(2 + u * 14) : i === 4 && !burst;
        const out = burst;
        kd.g.visible = inside || out;
        if (inside) kd.g.position.set((rnd(j + 21) - 0.5) * 2.6, 0.85 + (rnd(j + 31) - 0.5) * 0.6, (rnd(j + 41) - 0.5) * 0.8);
        if (out) { const a = rnd(j + 41) * Math.PI * 2, d = 0.6 + u * 3 * (0.5 + rnd(j + 51)); kd.g.position.set(Math.cos(a) * d, 1 + Math.sin(a * 1.3) * d * 0.4 + 0.3, Math.sin(a) * d * 0.6); kd.g.rotation.set(a, a * 2, 0); }
      });
      frags.forEach((f, j) => { f.visible = burst; if (burst) { const a = j * 0.63, d = 1 + u * 1.2; f.position.set(Math.cos(a) * d * 1.2, 1.2 + Math.sin(a) * d * 0.5, Math.sin(a * 2) * 0.5); } });
      lab.setText(`${i + 1}. ${pick({ en: STE[i], vi: ST[i] })}`);
    },
  };
};

/* ======================= SINH HỌC 11 ======================= */

/* ---------- Thoát hơi nước: cành lá + ống đo ---------- */
export const transpiration: View3D = (k, _s, p) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const dry = p.water === 'dry', wind = p.wind as string;
  // ống mao dẫn nằm ngang có thước
  const tube = glass(k, new THREE.CylinderGeometry(0.08, 0.08, 5, 24, 1, true), [0.2, 0.6, 0]); tube.rotation.z = Math.PI / 2;
  const water = k.cyl(0.07, 0.07, 5, '#bfe0f2', [0.2, 0.6, 0], { opacity: 0.6 }); water.rotation.z = Math.PI / 2; water.castShadow = false;
  for (let i = 0; i <= 10; i++) k.box(0.02, i % 5 ? 0.12 : 0.22, 0.02, '#5b6478', [-2.1 + i * 0.46, 0.45, 0.1]);
  const bubble = k.sphere(0.07, '#ffffff', [-2.1, 0.6, 0], { opacity: 0.9 }); bubble.scale.set(1.6, 1, 1);
  // ống nối lên cành
  k.cyl(0.09, 0.09, 1.2, '#dfeef7', [2.7, 1.2, 0], { opacity: 0.3 });
  k.cyl(0.05, 0.05, 2.4, '#3d8a3a', [2.7, 2.9, 0]); // thân
  for (let i = 0; i < 8; i++) {
    const leaf = k.sphere(0.35, dry ? '#9bb36a' : '#3fae5a', [2.7 + (i % 2 ? 0.4 : -0.4), 2.3 + i * 0.25, (i % 3 - 1) * 0.25], { rough: 0.6 });
    leaf.scale.set(1.3, 0.12, 0.6); leaf.rotation.z = (i % 2 ? -1 : 1) * (0.4 + (dry ? 0.7 : 0));
  }
  // quạt khi có gió
  const fan = k.group([5.2, 2.6, 0]);
  const blades = k.group([0, 0, 0], fan);
  if (wind !== 'calm') {
    k.cyl(0.06, 0.06, 2.2, '#3b4256', [0, -1.3, 0], { metal: 0.5 }, fan);
    for (let i = 0; i < 3; i++) { const b = k.box(0.08, 0.7, 0.18, '#9fb4c7', [0, 0.35, 0], undefined, blades); b.parent!.remove(b); const holder = k.group([0, 0, 0], blades); holder.rotation.x = (i / 3) * Math.PI * 2; holder.add(b); }
    blades.rotation.y = Math.PI / 2;
  }
  const lab = k.label('', [1.5, 4.6, 0]);
  return {
    camera: { pos: [1.2, 3.4, 8.5], target: [1.4, 1.8, 0] },
    thumb: { pos: [1.2, 3, 6.4], target: [1.6, 2, 0] },
    sky: '#eef5f0',
    update(s, pp, dt) {
      bubble.position.x = -2.1 + Math.min(s.x, 100) / 100 * 4.6;
      blades.rotation.x += (wind === 'strong' ? 18 : 9) * (dt || 0.016);
      lab.setText(`${pick({ en: 'transpiration', vi: 'thoát hơi nước' })} ${n(s.x > 0 ? (s.x / Math.max(s.t, 0.01)) * 3 : 0, 1)} mm/${pick({ en: 'min', vi: 'phút' })}`);
      void pp;
    },
  };
};

/* ---------- Hô hấp: phổi, cơ hoành ---------- */
export const breathing: View3D = (k) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const torso = k.capsule(1.5, 2.2, '#f3dccf', [0, 2.6, 0], { opacity: 0.25 }); torso.castShadow = false;
  k.cyl(0.12, 0.12, 1.4, '#d99a9a', [0, 4.4, 0]);
  const lungs = [-1, 1].map((sg) => k.sphere(0.8, '#e88f9c', [sg * 0.65, 2.8, 0], { rough: 0.55 }));
  const dia = k.sphere(1.4, '#a0522d', [0, 1.6, 0], { rough: 0.6 }); dia.scale.set(1, 0.2, 0.8);
  const lab = k.label('', [0, 5.6, 0]);
  return {
    camera: { pos: [2.6, 3.4, 7.2], target: [0, 2.6, 0] },
    thumb: { pos: [2, 3, 5.4], target: [0, 2.7, 0] },
    sky: '#f6efec',
    update(s, p) {
      const kk = ((s.vol ?? 2400) - 2400) / 3000;
      lungs.forEach((l) => l.scale.set(0.75 + 0.35 * kk, 1.25 + 0.4 * kk, 0.8 + 0.3 * kk));
      dia.position.y = 1.6 - 0.5 * kk;
      const inh = Math.sin((2 * Math.PI * (p.f as number) * s.t) / 60) > 0;
      lab.setText(inh ? pick({ en: 'breathing in', vi: 'hít vào' }) : pick({ en: 'breathing out', vi: 'thở ra' }));
    },
    hud(ctx, W, H, s) {
      const t0 = Math.max(0, s.t - 20);
      hudPlot(ctx, W, H, { xMax: 20, yMin: 2000, yMax: 5600, xLabel: 't (s)', yLabel: 'V (mL)', series: [{ pts: s.hist.filter(([t]: number[]) => t >= t0).map(([t, v]: number[]) => [t - t0, v]), color: '#e05a6e', width: 2.4 }] });
    },
  };
};

/* ---------- Tim ---------- */
export const heart: View3D = (k, _s, p) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const g = k.group([0, 2.6, 0]);
  const ra = k.sphere(0.55, '#5b7fd6', [-0.55, 0.75, 0], { rough: 0.45 }, g), la = k.sphere(0.55, '#d9534f', [0.55, 0.75, 0], { rough: 0.45 }, g);
  const rv = k.sphere(0.75, '#4a6cc4', [-0.5, -0.45, 0], { rough: 0.45 }, g), lv = k.sphere(0.85, '#c43c38', [0.5, -0.5, 0], { rough: 0.45 }, g);
  rv.scale.set(1, 1.3, 0.9); lv.scale.set(1, 1.35, 0.95);
  k.tube([[0.5, 3.3, 0], [0.6, 4.4, 0], [1.4, 4.6, 0], [1.9, 4.0, 0]], '#c43c38', 0.18); // động mạch chủ
  k.tube([[-0.5, 3.3, 0.1], [-0.8, 4.3, 0.1], [-1.6, 4.4, 0.1]], '#4a6cc4', 0.15); // động mạch phổi
  k.tube([[-1.6, 3.6, -0.2], [-0.9, 3.4, -0.1]], '#5b7fd6', 0.16); // tĩnh mạch chủ
  const lab = k.label('', [0, 5.2, 0]);
  return {
    camera: { pos: [1.8, 3.6, 6.2], target: [0, 2.8, 0] },
    thumb: { pos: [1.4, 3.3, 4.6], target: [0, 2.9, 0] },
    sky: '#f8eeee',
    update(s) {
      const T = 60 / (p.hr as number), a = 0.1, v = 0.3, tau = s.t % T, sc = T < 0.8 ? Math.max(0.6, 0.5 + (0.5 * T) / 0.8) : 1;
      const atr = tau < a * sc ? Math.sin((tau / (a * sc)) * Math.PI) : 0, ven = tau >= a * sc && tau < (a + v) * sc ? Math.sin(((tau - a * sc) / (v * sc)) * Math.PI) : 0;
      [ra, la].forEach((m) => m.scale.setScalar(1 - 0.2 * atr));
      rv.scale.set(1 - 0.18 * ven, 1.3 * (1 - 0.15 * ven), 0.9 * (1 - 0.18 * ven)); lv.scale.set(1 - 0.18 * ven, 1.35 * (1 - 0.15 * ven), 0.95 * (1 - 0.18 * ven));
      lab.setText(`${atr > 0 ? pick({ en: 'atria contract', vi: 'tâm nhĩ co' }) : ven > 0 ? pick({ en: 'ventricles contract', vi: 'tâm thất co' }) : pick({ en: 'relaxation', vi: 'dãn chung' })} · ${n(((p.hr as number) * (p.sv as number)) / 1000, 1)} L/${pick({ en: 'min', vi: 'phút' })}`);
    },
    hud(ctx, W, H, s) {
      const t0 = Math.max(0, s.t - 3);
      hudPlot(ctx, W, H, { xMax: 3, yMin: -0.4, yMax: 1.1, xLabel: 't (s)', yLabel: 'ECG', series: [{ pts: s.trace.filter(([t]: number[]) => t >= t0).map(([t, y]: number[]) => [t - t0, y]), color: '#c43c38', width: 2 }] });
    },
  };
};

/* ---------- Miễn dịch: mạch máu với mầm bệnh và kháng thể ---------- */
function antibody3D(k: Kit) {
  const g = k.group();
  k.cyl(0.03, 0.03, 0.3, '#2f7bc8', [0, -0.15, 0], undefined, g);
  [-1, 1].forEach((sg) => { const arm = k.cyl(0.03, 0.03, 0.28, '#2f7bc8', [sg * 0.1, 0.1, 0], undefined, g); arm.rotation.z = -sg * 0.7; });
  return g;
}
export const immune: View3D = (k) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const vessel = k.cyl(1.4, 1.4, 7, '#f2b8b8', [0, 1.8, 0], { opacity: 0.18 }); vessel.rotation.z = Math.PI / 2; vessel.castShadow = false;
  for (let i = 0; i < 14; i++) { const rbc = k.cyl(0.22, 0.22, 0.08, '#d94a4a', [-3 + rnd(i) * 6, 1.8 + (rnd(i + 3) - 0.5) * 1.8, (rnd(i + 6) - 0.5) * 1.8]); rbc.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); }
  const germs = Array.from({ length: 40 }, (_, i) => { const m = k.mesh3(new THREE.IcosahedronGeometry(0.12, 0), '#7a3fb0', [-3 + rnd(i + 11) * 6, 1.8 + (rnd(i + 13) - 0.5) * 2, (rnd(i + 17) - 0.5) * 2], { rough: 0.5 }); m.visible = false; return m; });
  const abs = Array.from({ length: 40 }, (_, i) => { const a = antibody3D(k); a.position.set(-3 + rnd(i + 21) * 6, 1.8 + (rnd(i + 23) - 0.5) * 2, (rnd(i + 27) - 0.5) * 2); a.rotation.set(rnd(i) * 6, rnd(i + 2) * 6, 0); a.visible = false; return a; });
  const lab = k.label('', [0, 3.9, 0]);
  return {
    camera: { pos: [0.5, 3.4, 7.4], target: [0, 1.8, 0] },
    thumb: { pos: [0.4, 2.8, 5.4], target: [0, 1.8, 0] },
    sky: '#f5eef3',
    update(s) {
      const now = s.out.find(([d]: number[]) => d >= s.day) || s.out[s.out.length - 1];
      const nA = Math.round(Math.max(0, Math.log10(Math.max(now[1], 0.01)) + 1) / 3 * 40), nP = now[2] > 0 ? Math.round(Math.max(0, Math.log10(now[2]) + 0.5) / 5.5 * 40) : 0;
      abs.forEach((a, i) => { a.visible = i < nA; a.rotation.y += 0.01; });
      germs.forEach((g, i) => { g.visible = i < nP; g.rotation.x += 0.02; });
      lab.setText(`${pick({ en: 'Day', vi: 'Ngày' })} ${Math.round(s.day)}${now[2] > 1e3 ? ' · ' + pick({ en: 'sick', vi: 'đang bị bệnh' }) : ''}`);
    },
    hud(ctx, W, H, s) {
      const lg = (x: number) => Math.log10(Math.max(x, 0.01)), shown = s.out.filter(([d]: number[]) => d <= s.day);
      hudPlot(ctx, W, H, { xMax: s.days, yMin: -2, yMax: 6, xLabel: pick({ en: 'day', vi: 'ngày' }), yLabel: 'log', series: [{ pts: [[0, 3], [s.days, 3]], color: 'rgba(192,48,42,.35)', width: 1 }, { pts: shown.map(([d, A]: number[]) => [d, lg(A)]), color: '#2f7bc8', width: 2.4 }, { pts: shown.filter((r: number[]) => r[2] > 0).map(([d, , P]: number[]) => [d, lg(P)]), color: '#c0302a', width: 2 }] }, { w: 380, h: 220 });
    },
  };
};

/* ---------- Đường huyết: mạch máu với glucose, insulin, glucagon ---------- */
export const glucose: View3D = (k) => {
  k.ground(14, 10, LAB, { grid: 1 });
  const vessel = k.cyl(1.2, 1.2, 6.5, '#f2b8b8', [0, 1.6, 0], { opacity: 0.18 }); vessel.rotation.z = Math.PI / 2; vessel.castShadow = false;
  const liver = k.sphere(1, '#8a4b3a', [-2.2, 3.6, -0.6], { rough: 0.6 }); liver.scale.set(1.6, 0.8, 0.9);
  const pancreas = k.capsule(0.3, 1.4, '#e8b48a', [2.2, 3.4, -0.6], { rough: 0.6 }); pancreas.rotation.z = Math.PI / 2 - 0.3;
  k.label(pick({ en: 'liver', vi: 'gan' }), [-2.2, 4.6, -0.6], { bg: false, color: '#6b3a2a' });
  k.label(pick({ en: 'pancreas', vi: 'tuyến tuỵ' }), [2.2, 4.3, -0.6], { bg: false, color: '#9a6a3a' });
  const mk = (n: number, color: string, r: number, off: number) => Array.from({ length: n }, (_, i) => { const m = k.sphere(r, color, [-3 + rnd(i + off) * 6, 1.6 + (rnd(i + off + 3) - 0.5) * 1.6, (rnd(i + off + 6) - 0.5) * 1.6]); m.visible = false; return m; });
  const glu = mk(60, '#e6b800', 0.07, 0), ins = mk(20, '#2f7bc8', 0.09, 100), gcg = mk(20, '#e98b3a', 0.09, 200);
  const lab = k.label('', [0, 3.4, 1]);
  return {
    camera: { pos: [0.5, 3.8, 7.6], target: [0, 2.2, 0] },
    thumb: { pos: [0.4, 3.2, 5.8], target: [0, 2.3, 0] },
    sky: '#f7f1ea',
    update(s) {
      const cur = s.data.filter(([t]: number[]) => t <= s.t).pop() || s.data[0];
      glu.forEach((m, i) => (m.visible = i < Math.round((cur[1] / 16) * 60)));
      ins.forEach((m, i) => (m.visible = i < Math.round(Math.min(cur[2], 4) / 4 * 20)));
      gcg.forEach((m, i) => (m.visible = i < Math.round(Math.min(cur[3], 2) / 2 * 20)));
      lab.setText(`${n(cur[1], 1)} mmol/L`);
    },
    hud(ctx, W, H, s) {
      const shown = s.data.filter(([t]: number[]) => t <= s.t);
      hudPlot(ctx, W, H, { xMax: 6, yMin: 2, yMax: 16, xLabel: pick({ en: 't (h)', vi: 't (giờ)' }), yLabel: 'mmol/L', series: [{ pts: [[0, 3.9], [6, 3.9]], color: 'rgba(31,138,76,.35)', width: 1 }, { pts: [[0, 7.8], [6, 7.8]], color: 'rgba(31,138,76,.35)', width: 1 }, { pts: shown.map(([t, G]: number[]) => [t / 60, G]), color: '#c0302a', width: 2.6 }] });
    },
  };
};

/* ---------- Xung thần kinh: nơron, sợi trục, bao myelin ---------- */
export const nerve: View3D = (k, _s, p) => {
  const myelin = p.type === 'myelin', L = 8, x0 = -3.6;
  k.ground(14, 10, LAB, { grid: 1 });
  k.sphere(0.6, '#f0d9b0', [x0 - 0.5, 1.6, 0], { rough: 0.6 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 1; k.tube([[x0 - 0.5, 1.6, 0], [x0 - 0.5 + Math.cos(a) * 0.9, 1.6 + Math.sin(a) * 0.9, Math.sin(a * 2) * 0.3], [x0 - 0.5 + Math.cos(a) * 1.4, 1.6 + Math.sin(a) * 1.3, Math.sin(a * 2) * 0.5]], '#e8cfa0', 0.05); }
  const ax = k.cyl(0.08, 0.08, L, '#e8d5ae', [x0 + L / 2, 1.6, 0]); ax.rotation.z = Math.PI / 2;
  if (myelin) for (let x = x0 + 0.3; x < x0 + L - 0.4; x += 0.75) { const m = k.cyl(0.2, 0.2, 0.62, '#f7f1e3', [x + 0.31, 1.6, 0], { rough: 0.4 }); m.rotation.z = Math.PI / 2; }
  const pulse = k.sphere(0.25, '#ff5a3c', [x0, 1.6, 0], { emissive: '#ff5a3c', opacity: 0.85 });
  const lab = k.label('', [0, 3, 0]);
  return {
    camera: { pos: [0.6, 2.8, 6.8], target: [0.2, 1.6, 0] },
    thumb: { pos: [-1.2, 2.4, 4.4], target: [-1.2, 1.6, 0] },
    sky: '#f2f3f8',
    update(s, pp) {
      const ok = (pp.dv as number) >= 15, tTot = (0.1 / (myelin ? 100 : 1)) * 1000, pos = ok ? Math.min(1, s.t / tTot) : 0;
      pulse.visible = ok && s.t <= tTot + 2; pulse.position.x = x0 + pos * L;
      lab.setText(ok ? `${n(pos * 10, 1)} cm · ${n(Math.min(s.t, tTot), 1)} ms` : pick({ en: 'below threshold: no impulse', vi: 'dưới ngưỡng: không có xung' }));
    },
    hud(ctx, W, H, s, pp) {
      const dv = pp.dv as number, pts: number[][] = [];
      const vm = (t: number) => (t < 0 ? -70 : -70 + dv < -55 ? -70 + dv * Math.exp(-t / 1.5) : t < 1 ? -70 + dv + (30 + 70 - dv) * Math.sin((t * Math.PI) / 2) : t < 2.5 ? 30 - 110 * ((t - 1) / 1.5) : -70 - 10 * Math.exp(-(t - 2.5) / 1.2));
      for (let t = 0; t <= Math.min(s.t, 8); t += 0.05) pts.push([t, vm(t)]);
      hudPlot(ctx, W, H, { xMax: 8, yMin: -90, yMax: 40, xLabel: 't (ms)', yLabel: 'mV', series: [{ pts: [[0, -55], [8, -55]], color: 'rgba(233,139,58,.6)', width: 1 }, { pts, color: '#2f7bc8', width: 2.4 }] });
    },
  };
};

/* ---------- Hướng sáng ---------- */
export const tropism: View3D = (k, _s, p) => {
  const light = p.light as string, treat = p.treat as string, dark = light === 'dark';
  k.ground(14, 10, dark ? '#3a4150' : LAB, { grid: 1 });
  k.cyl(0.9, 0.7, 1, '#a0673a', [0, 0.5, 0], { rough: 0.7 });
  k.cyl(0.86, 0.86, 0.06, '#5b3b22', [0, 0.98, 0], { rough: 0.9 });
  if (!dark) {
    const lx = light === 'top' ? 0 : light === 'right' ? 3.2 : -3.2, ly = light === 'top' ? 5.2 : 3.2;
    k.sphere(0.3, '#fff2c0', [lx, ly, 0], { emissive: '#ffd860' });
    const beam = k.cyl(0.25, 1.2, 2.2, '#fff2b0', [lx * 0.55, light === 'top' ? 3.8 : 2.8, 0], { opacity: 0.12 }); beam.castShadow = false;
    beam.rotation.z = light === 'top' ? Math.PI : light === 'right' ? -Math.PI / 2 : Math.PI / 2;
  }
  const stem = k.tube([[0, 1, 0], [0, 2, 0]], dark ? '#d9d28a' : '#5fae4a', 0.09, { rough: 0.6 });
  const cap = k.cyl(0.13, 0.13, 0.3, '#2b2f38', [0, 0, 0]); cap.visible = treat === 'cap';
  const sleeve = k.cyl(0.13, 0.13, 0.8, '#2b2f38', [0, 1.45, 0], { opacity: 0.9 }); sleeve.visible = treat === 'base';
  const aux = Array.from({ length: 10 }, () => k.sphere(0.04, '#e98b3a', [0, 0, 0]));
  const lab = k.label('', [0, 4.3, 0]);
  return {
    camera: { pos: [0.4, 2.6, 6.2], target: [0, 2, 0] },
    thumb: { pos: [0.3, 2.4, 4.6], target: [0, 2, 0] },
    sky: dark ? '#20242e' : '#eef5f0',
    update(s, pp) {
      const len = 1.2 + s.h * 0.12, bendLen = Math.min(len * 0.55, 1.4), straight = len - bendLen, pts: Vec[] = [];
      for (let i = 0; i <= 6; i++) pts.push([0, 1 + (i / 6) * straight, 0]);
      let x = 0, y = 1 + straight, a = 0; const da = (s.ang * Math.PI) / 180 / 16;
      for (let i = 0; i < 16; i++) { a += da; x += Math.sin(a) * (bendLen / 16); y += Math.cos(a) * (bendLen / 16); pts.push([x, y, 0]); }
      stem.setPoints(pts);
      const [tx, ty] = pts[pts.length - 1];
      cap.position.set(tx, ty, 0); cap.rotation.z = -a;
      const shade = pp.treat === 'cut' ? 0 : -(Math.sign(s.ang) || 0);
      aux.forEach((m, i) => { const q = pts[Math.min(pts.length - 1, 7 + i)]; m.visible = pp.treat !== 'cut'; m.position.set(q[0] + (shade || (i % 2 ? 1 : -1)) * 0.1, q[1], 0.08); });
      if (pp.treat === 'cut') { stem.setPoints(pts.slice(0, 7)); }
      lab.setText(`${pick({ en: 'bending', vi: 'góc uốn' })} ${n(Math.abs(s.ang), 0)}° · ${n(s.t, 1)} ${pick({ en: 'h', vi: 'giờ' })}`);
    },
  };
};
