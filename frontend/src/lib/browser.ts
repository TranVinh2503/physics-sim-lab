'use client';
/* Tiện ích phía trình duyệt: đọc tiếng Anh, ghi nhật ký học tập (learning analytics), lưu tiến độ cục bộ. */

/* ---------- đọc tiếng Anh bằng giọng của trình duyệt (Web Speech API) ---------- */
export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export function speak(text: string, lang = 'en-US') {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, ''));
  u.lang = lang;
  u.rate = 0.9;
  const voices = speechSynthesis.getVoices();
  const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang?.startsWith(lang.slice(0, 2)));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/* ---------- nhật ký học tập ---------- */
type Ev = { type: string; simId?: string; data?: Record<string, unknown>; lang?: string; at: string };
let queue: Ev[] = [];
let enabled = false;
let timer: ReturnType<typeof setInterval> | null = null;

function flush(useBeacon = false) {
  if (!queue.length) return;
  const body = JSON.stringify({ events: queue.splice(0, 200) });
  if (useBeacon && navigator.sendBeacon) navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
  else fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
}

/** Bật ghi nhật ký (chỉ khi học sinh đã đăng nhập). */
export function enableTracking() {
  if (enabled || typeof window === 'undefined') return;
  enabled = true;
  timer = setInterval(() => flush(), 8000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });
  window.addEventListener('pagehide', () => flush(true));
}
export function disableTracking() { enabled = false; queue = []; if (timer) clearInterval(timer); }

export function track(type: string, simId?: string, data?: Record<string, unknown>) {
  if (!enabled) return;
  queue.push({ type, simId, data, lang: document.documentElement.dataset.lang, at: new Date().toISOString() });
  if (queue.length >= 40) flush();
}

/* ---------- tiến độ câu hỏi (cục bộ, để hiện dấu ✓ cả khi không đăng nhập) ---------- */
export const progress = {
  get(id: string): { score: number; total: number } | null {
    try { return JSON.parse(localStorage.getItem('bpl.quiz.' + id) || 'null'); } catch { return null; }
  },
  save(id: string, score: number, total: number) {
    const old = progress.get(id);
    if (!old || score > old.score) try { localStorage.setItem('bpl.quiz.' + id, JSON.stringify({ score, total })); } catch {}
  },
};

export async function postJSON<T = unknown>(url: string, body: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let data: T & { error?: string };
  try { data = await r.json(); } catch { data = {} as T & { error?: string }; }
  return { ok: r.ok, data };
}
