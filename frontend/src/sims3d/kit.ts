/* Bộ công cụ 3D dùng chung cho mọi mô phỏng (three.js).
   Phần vật lí vẫn nằm ở shared/sims (init/step, đã kiểm chứng); ở đây chỉ dựng hình và cập nhật vị trí theo trạng thái.
   Quy ước: trục y hướng lên, đơn vị cảnh tuỳ mỗi mô phỏng (thường 1 đơn vị = 1 m). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Params } from '@bpl/shared/sims/types';
import { draw as D } from '@bpl/shared/engine/core';

export type Vec = [number, number, number];
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Góc nhìn gợi ý của một cảnh. */
export type CameraSpec = { pos: Vec; target: Vec; fov?: number };

/** Một cảnh 3D đang hiển thị: cập nhật theo trạng thái mỗi khung hình, vẽ thêm bảng (đồ thị, số liệu) nếu cần. */
export type Scene3D = {
  camera: CameraSpec;
  /** Góc chụp ảnh thẻ (trang danh sách): vật chiếm gần hết khung. Không có thì lại gần 20 %. */
  thumb?: CameraSpec;
  /** Màu nền (trời) riêng của cảnh. */
  sky?: string;
  /** Camera đi theo vật theo phương x (vật chạy xa: quán tính, ma sát…). */
  follow?: (s: any) => number; // eslint-disable-line @typescript-eslint/no-explicit-any
  update?: (s: any, p: Params, dt: number) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  hud?: (ctx: CanvasRenderingContext2D, W: number, H: number, s: any, p: Params) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
};
/** Mỗi mô phỏng khai báo một hàm dựng cảnh. Hàm được gọi lại mỗi khi thông số đổi hoặc mô phỏng chạy lại. */
export type View3D = (k: Kit, s: any, p: Params) => Scene3D; // eslint-disable-line @typescript-eslint/no-explicit-any

export const COLOR = {
  blue: '#2f5bea', red: '#ef4b4b', green: '#1f8a4c', orange: '#e08a1e', pink: '#d63b8f', teal: '#0e8fb5',
  purple: '#6b5fb5', dark: '#3b4256', grey: '#8a93a6', wood: '#c89b6d', metal: '#9aa4b5', ground: '#dfe7d2',
};

/* ------------------------------------------------------------------ */
/* Texture vẽ bằng canvas (không cần tải ảnh): vân gỗ, lưới mặt sàn, nền trời. Tạo một lần, dùng chung. */
const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, repeat = false) {
  let t = texCache.get(key);
  if (t) return t;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  paint(cv.getContext('2d')!);
  t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
/** Vân gỗ theo chiều dài (trục x của khối). */
const woodTex = () => canvasTex('wood', 512, 256, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#d2a679'); grd.addColorStop(0.5, '#c4956a'); grd.addColorStop(1, '#cfa274');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const y0 = rnd() * 256, amp = 2 + rnd() * 5, ph = rnd() * 6;
    g.strokeStyle = `rgba(${90 + rnd() * 40},${50 + rnd() * 25},${20 + rnd() * 15},${0.08 + rnd() * 0.22})`;
    g.lineWidth = 0.5 + rnd() * 1.8;
    g.beginPath();
    for (let x = 0; x <= 512; x += 16) g.lineTo(x, y0 + Math.sin(x / 90 + ph) * amp);
    g.stroke();
  }
}, true);
/** Ô lưới mảnh cho mặt sàn (một ô = một bước lưới). */
const gridTex = (line: string) => canvasTex('grid' + line, 128, 128, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = line; g.lineWidth = 2.5;
  g.strokeRect(0, 0, 128, 128);
}, true);
/** Pha hai màu (t = 0 → a, 1 → b). */
const mix = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

/* ------------------------------------------------------------------ */
/* Bộ dựng hình: mọi vật tạo ra đều nằm trong `root`, bị xoá khi dựng lại. */
export class Kit {
  readonly root = new THREE.Group();
  private mats = new Map<string, THREE.Material>();

  constructor(readonly scene: THREE.Scene) { scene.add(this.root); }

  add<T extends THREE.Object3D>(o: T, parent: THREE.Object3D = this.root): T { parent.add(o); return o; }

  mat(color: string, opt: { opacity?: number; metal?: number; rough?: number; emissive?: string } = {}) {
    const key = `${color}|${opt.opacity ?? 1}|${opt.metal ?? 0}|${opt.rough ?? 0.6}|${opt.emissive ?? ''}`;
    let m = this.mats.get(key);
    if (!m) {
      /* vật màu gỗ → vân gỗ thật; vật màu kim loại → kim loại bóng phản chiếu môi trường */
      const isWood = color === COLOR.wood, isMetal = color === COLOR.metal;
      m = new THREE.MeshStandardMaterial({
        color: isWood ? '#ffffff' : color, map: isWood ? woodTex() : null,
        metalness: opt.metal ?? (isMetal ? 0.85 : 0), roughness: opt.rough ?? (isWood ? 0.55 : isMetal ? 0.28 : 0.5),
        transparent: (opt.opacity ?? 1) < 1, opacity: opt.opacity ?? 1, emissive: opt.emissive ?? '#000000',
        depthWrite: (opt.opacity ?? 1) >= 1,
      });
      this.mats.set(key, m);
    }
    return m;
  }

  private mesh(g: THREE.BufferGeometry, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    const m = new THREE.Mesh(g, this.mat(color, opt));
    m.castShadow = true; m.receiveShadow = true;
    if (pos) m.position.set(...pos);
    return this.add(m, parent);
  }
  box(w: number, h: number, d: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(new THREE.BoxGeometry(w, h, d), color, pos, opt, parent);
  }
  sphere(r: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(new THREE.SphereGeometry(r, 48, 32), color, pos, opt, parent);
  }
  cyl(rTop: number, rBot: number, h: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(new THREE.CylinderGeometry(rTop, rBot, h, 40), color, pos, opt, parent);
  }
  /** Vật từ một hình học bất kì (vòng, chụp đèn, múi dù…), có bóng đổ và vật liệu dùng chung. */
  mesh3(g: THREE.BufferGeometry, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(g, color, pos, opt, parent);
  }
  /** Khối hộp bo tròn cạnh (thân xe, đế giá…): trông như vật thật, không sắc cạnh như khối hộp. */
  rbox(w: number, h: number, d: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D, r = Math.min(w, h, d) * 0.18) {
    return this.mesh(new RoundedBoxGeometry(w, h, d, 3, r), color, pos, opt, parent);
  }
  capsule(r: number, len: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(new THREE.CapsuleGeometry(r, len, 6, 20), color, pos, opt, parent);
  }

  /* ---------- Mẫu vật dựng sẵn, chi tiết như đồ thật ---------- */
  /** Bánh xe: lốp cao su + vành kim loại, trục theo z. */
  wheel(r: number, w: number, pos: Vec, parent: THREE.Object3D) {
    const g = this.group(pos, parent);
    this.cyl(r, r, w, '#22262f', undefined, { rough: 0.85 }, g).rotation.x = Math.PI / 2;
    this.cyl(r * 0.58, r * 0.58, w * 1.06, '#c9ced6', undefined, { metal: 0.9, rough: 0.25 }, g).rotation.x = Math.PI / 2;
    this.cyl(r * 0.16, r * 0.16, w * 1.12, '#6b7280', undefined, { metal: 0.8, rough: 0.3 }, g).rotation.x = Math.PI / 2;
    return g;
  }
  /** Ô tô con dài ~2,4 đơn vị, đầu xe hướng +x. */
  car(color: string) {
    const g = this.group();
    this.rbox(2.4, 0.55, 1.15, color, [0, 0.58, 0], { rough: 0.3, metal: 0.25 }, g, 0.16);
    this.rbox(1.3, 0.56, 1.02, color, [-0.15, 1.08, 0], { rough: 0.3, metal: 0.25 }, g, 0.16);
    this.rbox(1.18, 0.38, 1.05, '#24324a', [-0.15, 1.1, 0], { rough: 0.08, metal: 0.4 }, g, 0.1); // kính
    this.rbox(0.12, 0.16, 1.18, '#2b2f38', [1.2, 0.4, 0], { rough: 0.6 }, g, 0.05); // cản trước
    this.rbox(0.12, 0.16, 1.18, '#2b2f38', [-1.2, 0.4, 0], { rough: 0.6 }, g, 0.05); // cản sau
    for (const z of [-0.38, 0.38]) {
      this.box(0.04, 0.1, 0.22, '#fff6d6', [1.2, 0.66, z], { emissive: '#fff2c0' }, g); // đèn pha
      this.box(0.04, 0.09, 0.2, '#e23b3b', [-1.2, 0.68, z], { emissive: '#b31414' }, g); // đèn hậu
    }
    for (const x of [-0.78, 0.78]) for (const z of [-0.56, 0.56]) this.wheel(0.3, 0.22, [x, 0.3, z], g);
    return g;
  }
  /** Xe lăn thí nghiệm (động lực học), dài ~1,6, cao ~0,8. */
  trolley(color: string) {
    const g = this.group();
    this.rbox(1.6, 0.4, 0.9, color, [0, 0.55, 0], { rough: 0.35, metal: 0.2 }, g, 0.08);
    this.box(1.45, 0.03, 0.78, '#c9ced6', [0, 0.765, 0], { metal: 0.85, rough: 0.3 }, g); // mặt kim loại
    for (const x of [-0.84, 0.84]) {
      const ring = this.mesh(new THREE.TorusGeometry(0.07, 0.018, 10, 24), '#9aa4b5', [x, 0.6, 0], { metal: 0.9, rough: 0.3 }, g);
      ring.rotation.y = Math.PI / 2;
    }
    for (const x of [-0.55, 0.55]) for (const z of [-0.47, 0.47]) this.wheel(0.2, 0.1, [x, 0.21, z], g);
    return g;
  }
  /** Người (cao ~1,85 ở tỉ lệ 1). reach = +1/−1: hai tay đưa ra phía +x / −x (đẩy, kéo); 0: buông xuôi. */
  person(shirt: string, reach = 0, pants = '#2c3550') {
    const g = this.group();
    for (const z of [-0.11, 0.11]) {
      this.capsule(0.085, 0.62, pants, [0, 0.45, z], { rough: 0.8 }, g);
      this.rbox(0.26, 0.09, 0.13, '#30343d', [0.05, 0.05, z], { rough: 0.6 }, g, 0.04); // giày
    }
    this.capsule(0.2, 0.42, shirt, [0, 1.16, 0], { rough: 0.7 }, g);
    for (const z of [-0.27, 0.27]) {
      const arm = this.capsule(0.065, 0.5, shirt, undefined, { rough: 0.7 }, g);
      if (reach) { arm.rotation.z = -reach * Math.PI / 2.2; arm.position.set(reach * 0.32, 1.3, z * 0.85); }
      else { arm.rotation.x = z > 0 ? -0.08 : 0.08; arm.position.set(0, 1.08, z); }
      const hand = this.sphere(0.07, '#f0c8a0', undefined, { rough: 0.6 }, g);
      hand.position.copy(reach ? V(reach * 0.64, 1.32, z * 0.85) : V(0, 0.75, z * 1.02));
    }
    this.capsule(0.06, 0.06, '#f0c8a0', [0, 1.5, 0], undefined, g); // cổ
    this.sphere(0.165, '#f0c8a0', [0, 1.68, 0], { rough: 0.6 }, g);
    const hair = this.mesh(new THREE.SphereGeometry(0.172, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), '#2a211c', [0, 1.69, 0], { rough: 0.9 }, g);
    hair.rotation.z = 0.25;
    return g;
  }
  /** Giá thí nghiệm: đế nặng + trụ inox + khớp kẹp + thanh ngang (về phía +x). Trả về nhóm; đỉnh thanh ngang ở y = h. */
  stand(h: number, arm: number, s = 1, pos: Vec = [0, 0, 0]) {
    const g = this.group(pos);
    this.rbox(0.55 * s, 0.07 * s, 0.38 * s, '#3b4256', [0.12 * s, 0.035 * s, 0], { metal: 0.5, rough: 0.4 }, g, 0.02 * s);
    this.cyl(0.018 * s, 0.018 * s, h + 0.05 * s, '#d3d8df', [0, (h + 0.05 * s) / 2 + 0.06 * s, 0], { metal: 0.95, rough: 0.18 }, g);
    this.rbox(0.07 * s, 0.09 * s, 0.07 * s, '#2f3542', [0, h, 0], { metal: 0.6, rough: 0.35 }, g, 0.012 * s); // khớp kẹp
    this.cyl(0.012 * s, 0.012 * s, 0.07 * s, '#c9ced6', [0, h, 0.06 * s], { metal: 0.9, rough: 0.3 }, g).rotation.x = Math.PI / 2; // vít
    const bar = this.cyl(0.014 * s, 0.014 * s, arm, '#d3d8df', [arm / 2, h, 0], { metal: 0.95, rough: 0.18 }, g);
    bar.rotation.z = Math.PI / 2;
    return g;
  }
  /** Thùng gỗ có nẹp viền. */
  crate(w: number, h: number, d: number, pos?: Vec, parent?: THREE.Object3D) {
    const g = this.group(pos, parent);
    this.box(w, h, d, COLOR.wood, undefined, undefined, g);
    const t = Math.min(w, h, d) * 0.09, edge = '#8a5a34';
    for (const y of [-h / 2 + t / 2, h / 2 - t / 2]) for (const z of [-d / 2 + t / 2 - 0.002, d / 2 - t / 2 + 0.002]) this.box(w + 0.004, t, t, edge, [0, y, z], { rough: 0.7 }, g);
    for (const x of [-w / 2 + t / 2, w / 2 - t / 2]) for (const z of [-d / 2 + t / 2 - 0.002, d / 2 - t / 2 + 0.002]) this.box(t, h + 0.004, t, edge, [x, 0, z], { rough: 0.7 }, g);
    for (const x of [-w / 2 + t / 2 - 0.002, w / 2 - t / 2 + 0.002]) for (const y of [-h / 2 + t / 2, h / 2 - t / 2]) this.box(t, t, d + 0.004, edge, [x, y, 0], { rough: 0.7 }, g);
    return g;
  }

  group(pos?: Vec, parent?: THREE.Object3D) {
    const g = new THREE.Group();
    if (pos) g.position.set(...pos);
    return this.add(g, parent);
  }

  /** Mặt sàn: một mặt phẳng rộng (sương xa làm mờ dần ra chân trời, không có mép cắt) + vùng làm việc w×d có lưới mảnh. */
  ground(w: number, d: number, color = COLOR.ground, opt: { grid?: number; y?: number; x?: number; z?: number } = {}) {
    const y = opt.y ?? 0, x = opt.x ?? 0, z = opt.z ?? 0, R = Math.max(w, d) * 6;
    const far = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshStandardMaterial({ color: mix(color, '#ffffff', 0.15), roughness: 0.95 }));
    far.rotation.x = -Math.PI / 2; far.position.set(x, y - 0.002, z); far.receiveShadow = true;
    this.add(far);
    const top = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    if (opt.grid) {
      const t = gridTex(mix(color, '#56607a', 0.22)).clone();
      t.needsUpdate = true;
      t.repeat.set(w / opt.grid, d / opt.grid);
      top.map = t;
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), top);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
    this.add(m);
    return m;
  }

  /** Mũi tên 3D (vectơ lực, vận tốc…). set(gốc, vectơ) theo đơn vị cảnh; vectơ quá ngắn thì ẩn. */
  arrow(color: string, radius = 0.05) {
    const g = this.group();
    const shaft = this.cyl(radius, radius, 1, color, undefined, { emissive: color }, g);
    const head = this.cyl(0, radius * 2.6, 1, color, undefined, { emissive: color }, g);
    shaft.castShadow = head.castShadow = false;
    const am = shaft.material as THREE.MeshStandardMaterial;
    am.emissiveIntensity = 0.12; am.roughness = 0.35;
    const up = V(0, 1, 0), q = new THREE.Quaternion();
    const api = {
      obj: g,
      set(from: THREE.Vector3 | Vec, vec: THREE.Vector3 | Vec) {
        const o = Array.isArray(from) ? V(...from) : from, v = Array.isArray(vec) ? V(...vec) : vec.clone();
        const len = v.length();
        g.visible = len > radius * 2;
        if (!g.visible) return api;
        const hl = Math.min(radius * 7, len * 0.45);
        g.position.copy(o);
        q.setFromUnitVectors(up, v.clone().normalize());
        g.quaternion.copy(q);
        shaft.scale.set(1, len - hl, 1); shaft.position.set(0, (len - hl) / 2, 0);
        head.scale.set(1, hl, 1); head.position.set(0, len - hl / 2, 0);
        return api;
      },
    };
    return api;
  }

  /** Nhãn chữ (HTML) gắn vào một điểm trong cảnh: luôn nét, luôn quay về phía người xem. */
  label(text: string, pos: Vec | THREE.Vector3 = [0, 0, 0], opt: { color?: string; size?: number; bold?: boolean; bg?: boolean; parent?: THREE.Object3D } = {}) {
    const el = document.createElement('div');
    el.className = 'lbl3d' + (opt.bg === false ? ' nobg' : '');
    el.style.color = opt.color || COLOR.dark;
    if (opt.size) el.style.fontSize = opt.size + 'px';
    if (opt.bold === false) el.style.fontWeight = '500';
    el.textContent = text;
    const o = new CSS2DObject(el);
    if (Array.isArray(pos)) o.position.set(...pos); else o.position.copy(pos);
    this.add(o, opt.parent);
    let last = text;
    return Object.assign(o, {
      setText(t: string) { if (t !== last) { el.textContent = t; last = t; } return o; },
      setColor(c: string) { el.style.color = c; return o; },
    });
  }

  /** Đường gấp khúc (có thể nét đứt). setPoints để cập nhật. */
  line(points: Vec[], color: string, opt: { dashed?: boolean; width?: number; opacity?: number } = {}) {
    const geo = new THREE.BufferGeometry().setFromPoints(points.map((p) => V(...p)));
    const mat = opt.dashed
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: opt.opacity ?? 1 })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity: opt.opacity ?? 1 });
    const l = new THREE.Line(geo, mat);
    if (opt.dashed) l.computeLineDistances();
    this.add(l);
    return Object.assign(l, {
      setPoints(pts: (Vec | THREE.Vector3)[]) {
        l.geometry.dispose();
        l.geometry = new THREE.BufferGeometry().setFromPoints(pts.map((p) => (Array.isArray(p) ? V(...p) : p)));
        if (opt.dashed) l.computeLineDistances();
        return l;
      },
    });
  }

  /** Ống tròn dọc theo một đường (vệt quỹ đạo dày, dây…). */
  tube(points: Vec[], color: string, radius = 0.04, opt?: Parameters<Kit['mat']>[1]) {
    const mk = (pts: Vec[]) => (pts.length < 2 ? new THREE.BufferGeometry() : new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), Math.max(8, pts.length * 2), radius, 8, false));
    const m = this.mesh(mk(points), color, undefined, opt);
    m.castShadow = false;
    return Object.assign(m, { setPoints(pts: Vec[]) { m.geometry.dispose(); m.geometry = mk(pts); return m; } });
  }

  /** Lò xo xoắn giữa hai điểm. */
  spring(color: string, turns = 14, radius = 0.12, wire = 0.018) {
    const m = this.mesh(new THREE.BufferGeometry(), color, undefined, { metal: 0.6, rough: 0.35 });
    return Object.assign(m, {
      setEnds(a: Vec, b: Vec) {
        const A = V(...a), B = V(...b), axis = B.clone().sub(A), len = axis.length() || 1e-3;
        const dir = axis.clone().normalize();
        const side = Math.abs(dir.y) < 0.9 ? V(0, 1, 0).cross(dir).normalize() : V(1, 0, 0).cross(dir).normalize();
        const up = dir.clone().cross(side).normalize();
        const pts: THREE.Vector3[] = [];
        const N = turns * 16;
        for (let i = 0; i <= N; i++) {
          const t = i / N, ang = t * turns * Math.PI * 2, r = i < 6 || i > N - 6 ? 0 : radius;
          pts.push(A.clone().addScaledVector(dir, t * len).addScaledVector(side, Math.cos(ang) * r).addScaledVector(up, Math.sin(ang) * r));
        }
        m.geometry.dispose();
        m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, wire, 6, false);
        return m;
      },
    });
  }

  /** Thước có vạch chia dọc theo một trục, kèm số. */
  ruler(from: Vec, to: Vec, max: number, step: number, opt: { color?: string; unit?: string; fmt?: (x: number) => string; tick?: Vec } = {}) {
    const A = V(...from), B = V(...to), color = opt.color || COLOR.grey;
    this.line([from, to], color);
    const tick = V(...(opt.tick || [0.15, 0, 0]));
    for (let x = 0; x <= max + 1e-9; x += step) {
      const P = A.clone().lerp(B, x / max);
      this.line([[P.x, P.y, P.z], [P.x + tick.x, P.y + tick.y, P.z + tick.z]], color);
      this.label((opt.fmt ? opt.fmt(x) : String(+x.toFixed(2))) + (x === max && opt.unit ? ' ' + opt.unit : ''), P.clone().add(tick.clone().multiplyScalar(2.6)), { color: '#5b6478', size: 11, bg: false });
    }
  }

  /** Giải phóng bộ nhớ đồ hoạ của mọi vật trong root. */
  dispose() {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      if (o instanceof CSS2DObject) o.element.remove();
      const mat = (m as THREE.Mesh).material as THREE.Material | undefined;
      if (mat && !Array.from(this.mats.values()).includes(mat)) mat.dispose?.();
    });
    this.mats.forEach((m) => m.dispose());
    this.root.removeFromParent();
  }
}

/* ------------------------------------------------------------------ */
/* Sân khấu: renderer WebGL + nhãn HTML + camera xoay/zoom + ánh sáng. Một sân khấu cho mỗi trình xem. */
export class Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 2000);
  readonly renderer: THREE.WebGLRenderer;
  readonly labels = new CSS2DRenderer();
  readonly controls: OrbitControls;
  private sun: THREE.DirectionalLight;
  W = 800; H = 500;

  constructor(readonly host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.domElement.className = 'gl3d';
    host.appendChild(this.renderer.domElement);
    this.labels.domElement.className = 'labels3d';
    host.appendChild(this.labels.domElement);

    /* ánh sáng môi trường (phòng thí nghiệm sáng) → kim loại, nhựa, kính có phản chiếu thật */
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.setSky();
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c9d2bf', 0.6));
    this.sun = new THREE.DirectionalLight('#fff7ec', 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    this.controls = new OrbitControls(this.camera, this.labels.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.495; // không chui xuống dưới mặt đất
  }

  /** Đặt camera theo góc nhìn gợi ý; ánh sáng và bóng đổ co giãn theo cỡ cảnh. */
  look(c: CameraSpec) {
    this.camera.fov = c.fov ?? 45;
    this.camera.position.set(...c.pos);
    this.controls.target.set(...c.target);
    const size = V(...c.pos).distanceTo(V(...c.target));
    this.camera.near = size / 200; this.camera.far = size * 40;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = size * 0.15; this.controls.maxDistance = size * 4;
    const t = V(...c.target);
    this.sun.position.set(t.x + size * 0.5, t.y + size * 1.2, t.z + size * 0.8);
    this.sun.target.position.copy(t);
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -size * 1.2; sc.right = sc.top = size * 1.2; sc.near = 0.1; sc.far = size * 4;
    sc.updateProjectionMatrix();
    /* sương xa cùng màu chân trời: mặt sàn mờ dần, cảnh có chiều sâu */
    this.fogSize = size;
    if (this.scene.fog instanceof THREE.Fog) { this.scene.fog.near = size * 2.2; this.scene.fog.far = size * 7; }
    this.controls.update();
  }
  private fogSize = 10;

  /** Màu nền (bầu trời) của cảnh. */
  private skyKey = '';
  setSky(c = '#eef3fb') {
    if (c === this.skyKey) return;
    this.skyKey = c;
    const dark = new THREE.Color(c).getHSL({ h: 0, s: 0, l: 0 }).l < 0.35;
    const top = dark ? c : mix(c, '#7fa6d6', 0.18), horizon = dark ? mix(c, '#3a4560', 0.5) : mix(c, '#ffffff', 0.55);
    const cv = document.createElement('canvas');
    cv.width = 2; cv.height = 256;
    const g = cv.getContext('2d')!, grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, top); grd.addColorStop(0.62, horizon); grd.addColorStop(1, horizon);
    g.fillStyle = grd; g.fillRect(0, 0, 2, 256);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    (this.scene.background as THREE.Texture | null)?.dispose?.();
    this.scene.background = t;
    this.scene.fog = new THREE.Fog(horizon, this.fogSize * 2.2, this.fogSize * 7);
  }

  resize(W: number, H: number) {
    this.W = W; this.H = H;
    this.renderer.setSize(W, H);
    this.labels.setSize(W, H);
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }

  dispose() {
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labels.domElement.remove();
  }
}

/** Trình duyệt có hỗ trợ WebGL không (máy yếu / tắt tăng tốc đồ hoạ thì dùng 2D). */
export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

/* ------------------------------------------------------------------ */
/* Bảng nổi (HUD) vẽ bằng canvas 2D đè lên cảnh 3D: đồ thị, bảng số liệu. */
export function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.strokeStyle = 'rgba(80,90,120,.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, 12); else ctx.rect(x, y, w, h);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}
/** Vị trí bảng đồ thị ở góc phải dưới, co theo cỡ khung. */
export const hudBox = (W: number, H: number, w = 340, h = 200) => {
  const ww = Math.min(w, W * 0.46), hh = Math.min(h, H * 0.48);
  return { x: W - ww - 12, y: H - hh - 12, w: ww, h: hh };
};

/** Đồ thị trong bảng nổi ở góc phải dưới (dùng lại hàm vẽ đồ thị của bản 2D). */
export function hudPlot(ctx: CanvasRenderingContext2D, W: number, H: number, o: Parameters<typeof D.plot>[5], size?: { w?: number; h?: number }) {
  const b = hudBox(W, H, size?.w, size?.h);
  if (b.w < 170 || b.h < 110) return;
  D.plot(ctx, b.x + 44, b.y + 30, b.w - 58, b.h - 62, o);
}
