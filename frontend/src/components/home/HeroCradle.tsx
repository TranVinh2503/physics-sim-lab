'use client';
/* Cảnh 3D ở đầu trang chủ: con lắc Newton (5 quả cầu thép) — va chạm, bảo toàn động lượng và năng lượng.
   Vật liệu kim loại phản chiếu môi trường, bóng đổ mềm, đế gỗ vân. three.js chỉ tải khi trang chủ mở.
   Máy không có WebGL thì dùng hình SVG (HeroLab). */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { B } from '@/components/common/Bi';
import { HeroLab } from './HeroLab';

const N = 5, R = 0.25, L = 1.6, TOP = 2.45, HALF = 0.62, TH0 = 0.6;

export function HeroCradle() {
  const host = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stop = () => {};
    let cancelled = false;
    (async () => {
      const ok = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
      if (!ok) { setFallback(true); return; }
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
      if (cancelled) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      const target = new THREE.Vector3(0, 1.15, 0);

      /* ánh sáng: một nguồn chính tạo bóng + ánh sáng môi trường từ RoomEnvironment */
      const sun = new THREE.DirectionalLight('#fff6e8', 2.2);
      sun.position.set(3, 6, 4);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.radius = 6;
      sun.shadow.bias = -0.0005;
      Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 15 });
      scene.add(sun, new THREE.HemisphereLight('#eaf3ff', '#d8c8b8', 0.5));

      /* mặt bàn chỉ hiện bóng đổ, hoà vào nền trang */
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.18 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      /* đế gỗ: vân gỗ vẽ bằng canvas */
      const wood = document.createElement('canvas');
      wood.width = 512; wood.height = 128;
      const g = wood.getContext('2d')!;
      g.fillStyle = '#8b5a36'; g.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 70; i++) {
        g.strokeStyle = `rgba(${50 + Math.random() * 40},${25 + Math.random() * 20},10,${0.15 + Math.random() * 0.25})`;
        g.lineWidth = 0.6 + Math.random() * 2;
        g.beginPath();
        const y0 = Math.random() * 128;
        g.moveTo(0, y0);
        for (let x = 0; x <= 512; x += 32) g.lineTo(x, y0 + Math.sin(x / 70 + i) * 4);
        g.stroke();
      }
      const woodTex = new THREE.CanvasTexture(wood);
      woodTex.colorSpace = THREE.SRGBColorSpace;
      const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45, metalness: 0 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.16, 1.7), woodMat);
      base.position.y = 0.08;
      base.castShadow = base.receiveShadow = true;
      scene.add(base);

      /* khung kim loại: 4 trụ + 2 thanh ngang */
      const steel = new THREE.MeshStandardMaterial({ color: '#c8cdd4', metalness: 1, roughness: 0.25 });
      const W = 1.55;
      for (const x of [-W, W]) for (const z of [-HALF, HALF]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, TOP - 0.16, 24), steel);
        post.position.set(x, 0.16 + (TOP - 0.16) / 2, z);
        post.castShadow = true;
        scene.add(post);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 24), steel);
        foot.position.set(x, 0.175, z);
        scene.add(foot);
      }
      for (const z of [-HALF, HALF]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2 * W, 24), steel);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0, TOP, z);
        bar.castShadow = true;
        scene.add(bar);
      }

      /* 5 quả cầu, mỗi quả treo bằng 2 dây hình chữ V; cả cụm quay quanh trục nằm ngang qua điểm treo */
      const chrome = new THREE.MeshStandardMaterial({ color: '#f2f4f7', metalness: 1, roughness: 0.06 });
      const thread = new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.8 });
      const ballGeo = new THREE.SphereGeometry(R, 64, 48);
      const hooks: InstanceType<typeof THREE.Group>[] = [];
      for (let i = 0; i < N; i++) {
        const grp = new THREE.Group();
        grp.position.set((i - (N - 1) / 2) * 2 * R, TOP, 0);
        const ball = new THREE.Mesh(ballGeo, chrome);
        ball.position.y = -L;
        ball.castShadow = true;
        grp.add(ball);
        const eye = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 8, 16), steel);
        eye.position.y = -L + R + 0.02;
        grp.add(eye);
        for (const z of [-HALF, HALF]) {
          const a = new THREE.Vector3(0, 0, z), b = new THREE.Vector3(0, -L + R + 0.04, 0);
          const len = a.distanceTo(b);
          const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 6), thread);
          s.position.copy(a.clone().add(b).multiplyScalar(0.5));
          s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
          grp.add(s);
        }
        scene.add(grp);
        hooks.push(grp);
      }

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      /* chuột: nghiêng nhẹ góc nhìn */
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      el.addEventListener('pointermove', onMove);

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const omega = Math.sqrt(9.8 / L);
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);
      let raf = 0, t = Math.PI / omega, last = performance.now(), cx = 0, cy = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!visible || document.hidden) return;
        if (!reduce) t += dt;
        /* lí tưởng hoá: quả ngoài cùng bên trái thả ra, chạm, truyền động lượng qua các quả giữa, quả bên phải văng lên rồi ngược lại */
        const c = TH0 * Math.cos(omega * t);
        hooks.forEach((h, i) => {
          h.rotation.z = i === 0 && c < 0 ? c : i === N - 1 && c > 0 ? c : 0;
        });
        /* góc nhìn trôi chậm + theo chuột */
        cx += (mx - cx) * 0.04; cy += (my - cy) * 0.04;
        const ang = (reduce ? 0 : Math.sin(now / 9000) * 0.25) + 0.55 + cx * 0.25;
        const dist = 7.9;
        camera.position.set(Math.sin(ang) * dist, 2.3 + cy * 0.5, Math.cos(ang) * dist);
        camera.lookAt(target);
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(frame);

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect(); io.disconnect();
        el.removeEventListener('pointermove', onMove);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          if (m.geometry) m.geometry.dispose();
        });
        [woodTex, envTex].forEach((x) => x.dispose());
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();
    return () => { cancelled = true; stop(); };
  }, []);

  if (fallback) return <HeroLab />;
  return (
    <div className="hero-3d">
      <div className="h3-stage" ref={host} aria-label="Con lắc Newton 3D (Newton's cradle)" role="img" />
      <span className="hl-chip c1">p = mv</span>
      <span className="hl-chip c2">m₁v₁ = m₂v₂′</span>
      <span className="hl-chip c3">W<sub>đ</sub> = ½mv²</span>
      <Link href="/sim/collision" className="h3-caption">
        <b><B en="Newton's cradle" vi="Con lắc Newton" /></b>
        <span><B en="Momentum and energy pass through the balls. Try the collision simulation →" vi="Động lượng và năng lượng truyền qua các quả cầu. Thử mô phỏng va chạm →" /></span>
      </Link>
    </div>
  );
}
