/* Bộ công cụ 3D dùng chung cho mọi mô phỏng (three.js).
   Phần vật lí vẫn nằm ở shared/sims (init/step, đã kiểm chứng); ở đây chỉ dựng hình và cập nhật vị trí theo trạng thái.
   Quy ước: trục y hướng lên, đơn vị cảnh tuỳ mỗi mô phỏng (thường 1 đơn vị = 1 m). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import type { Params } from '@bpl/shared/sims/types';
import { draw as D } from '@bpl/shared/engine/core';

export type Vec = [number, number, number];
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Góc nhìn gợi ý của một cảnh. */
export type CameraSpec = { pos: Vec; target: Vec; fov?: number };

/** Một cảnh 3D đang hiển thị: cập nhật theo trạng thái mỗi khung hình, vẽ thêm bảng (đồ thị, số liệu) nếu cần. */
export type Scene3D = {
  camera: CameraSpec;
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
      m = new THREE.MeshStandardMaterial({
        color, metalness: opt.metal ?? 0.05, roughness: opt.rough ?? 0.6,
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
    return this.mesh(new THREE.SphereGeometry(r, 32, 20), color, pos, opt, parent);
  }
  cyl(rTop: number, rBot: number, h: number, color: string, pos?: Vec, opt?: Parameters<Kit['mat']>[1], parent?: THREE.Object3D) {
    return this.mesh(new THREE.CylinderGeometry(rTop, rBot, h, 32), color, pos, opt, parent);
  }
  group(pos?: Vec, parent?: THREE.Object3D) {
    const g = new THREE.Group();
    if (pos) g.position.set(...pos);
    return this.add(g, parent);
  }

  /** Mặt đất (nhận bóng đổ) + lưới mờ. */
  ground(w: number, d: number, color = COLOR.ground, opt: { grid?: number; y?: number; x?: number; z?: number } = {}) {
    const m = this.mesh(new THREE.BoxGeometry(w, 0.02 * Math.max(w, d) / 10, d), color, [opt.x ?? 0, (opt.y ?? 0) - 0.01 * Math.max(w, d) / 10, opt.z ?? 0]);
    m.castShadow = false;
    if (opt.grid) {
      const g = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d) / opt.grid), '#b9c2ad', '#cfd7c4');
      g.position.set(opt.x ?? 0, (opt.y ?? 0) + 0.002 * Math.max(w, d), opt.z ?? 0);
      (g.material as THREE.Material).transparent = true; (g.material as THREE.Material).opacity = 0.55;
      this.add(g);
    }
    return m;
  }

  /** Mũi tên 3D (vectơ lực, vận tốc…). set(gốc, vectơ) theo đơn vị cảnh; vectơ quá ngắn thì ẩn. */
  arrow(color: string, radius = 0.05) {
    const g = this.group();
    const shaft = this.cyl(radius, radius, 1, color, undefined, { emissive: color }, g);
    const head = this.cyl(0, radius * 2.6, 1, color, undefined, { emissive: color }, g);
    shaft.castShadow = head.castShadow = false;
    (shaft.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.25;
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
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.className = 'gl3d';
    host.appendChild(this.renderer.domElement);
    this.labels.domElement.className = 'labels3d';
    host.appendChild(this.labels.domElement);

    this.scene.background = new THREE.Color('#eef3fb');
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c9d2bf', 1.6));
    this.sun = new THREE.DirectionalLight('#ffffff', 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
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
    this.controls.update();
  }

  /** Màu nền (bầu trời) của cảnh. */
  setSky(c = '#eef3fb') { (this.scene.background as THREE.Color).set(c); }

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
