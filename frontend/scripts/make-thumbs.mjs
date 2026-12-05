/* Tạo ảnh thẻ cho trang danh sách: chụp cảnh 3D của từng mô phỏng (đang chạy, nhãn tiếng Việt, ẩn đồ thị).
   Cách dùng (cần trang web đang chạy và có Google Chrome):
     npm run build -w frontend && npm run start -w frontend      # cửa sổ 1
     npm run thumbs -w frontend                                   # cửa sổ 2
   Tuỳ chọn: BASE=http://localhost:3000  CHROME=/đường/dẫn/chrome  IDS=projectile,energy
   Ảnh lưu ở frontend/public/thumbs/<id>.webp (960×600). */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'public', 'thumbs');
const BASE = process.env.BASE || 'http://localhost:3000';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9400 + Math.floor(Math.random() * 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Thời điểm chụp (giây sau khi chạy lại): bóng ở đỉnh quỹ đạo, bi đang rơi, xe vừa chạy… */
const WAIT = { projectile: 1.25, 'free-fall': 0.9, 'uniform-accel': 1.2, 'work-power': 2, collision: 1.2, newton3: 0.35, 'surface-volume': 2.2, osmosis: 3, photosynthesis: 4, respiration: 7, mitosis: 8.2, meiosis: 6.2, 'microbe-growth': 30, virus: 11.5, enzyme: 4, transpiration: 4, breathing: 1.2, heart: 0.7, immune: 8, glucose: 14, nerve: 0.15, tropism: 5, 'motion-graph': 2, drag: 3 };

const list = process.env.IDS ? process.env.IDS.split(',') : ['measurement', 'displacement', 'velocity', 'motion-graph', 'uniform-accel', 'free-fall', 'projectile', 'forces', 'inertia', 'newton2', 'newton3', 'tension', 'friction', 'drag', 'torque', 'work-power', 'energy', 'collision', 'circular', 'spring', 'pressure', 'gas', 'pendulum', 'waves', 'ohm', 'refraction',
  'surface-volume', 'cell-explorer', 'osmosis', 'enzyme', 'photosynthesis', 'respiration', 'mitosis', 'meiosis', 'microbe-growth', 'virus',
  'transpiration', 'breathing', 'heart', 'immune', 'glucose', 'nerve', 'tropism'];

mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'thumbs-'));
const chrome = spawn(CHROME, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
try {
  let targets = [];
  for (let i = 0; i < 60 && !targets.length; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch { await sleep(250); } }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let seq = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++seq; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))?.result?.value;

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: BASE }); await sleep(1500);
  await ev(`localStorage.setItem('bpl_view','3d'); localStorage.setItem('bpl_side','1'); localStorage.setItem('bpl.lang','"vi"')`);
  for (const id of list) {
    await send('Page.navigate', { url: `${BASE}/sim/${id}?shot=1` }); await sleep(2500);
    await ev(`document.querySelector('.stage')?.scrollIntoView({ block: 'center' })`);
    await sleep(600);
    await ev(`window.__shotStart?.()`); // chạy lại từ đầu, rồi chụp ở thời điểm đẹp nhất của bài
    await sleep((WAIT[id] ?? 2.5) * 1000);
    const b = await ev(`(() => { const b = document.querySelector('.stage').getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; })()`);
    const s = await send('Page.captureScreenshot', { format: 'webp', quality: 82, clip: { x: b.x, y: b.y, width: b.w, height: b.h, scale: 960 / b.w } });
    writeFileSync(join(OUT, `${id}.webp`), Buffer.from(s.data, 'base64'));
    console.log('✓', id);
  }
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
