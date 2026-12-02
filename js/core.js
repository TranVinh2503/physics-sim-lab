/* Lõi dùng chung: danh mục mô phỏng, chế độ ngôn ngữ, đọc tiếng Anh, lưu tiến độ, tiện ích vẽ. */
(function () {
  const BPL = (window.BPL = { sims: [], byId: {} });

  BPL.register = (sim) => {
    BPL.sims.push(sim);
    BPL.byId[sim.id] = sim;
  };

  BPL.topics = {
    mech: { en: 'Mechanics', vi: 'Cơ học' },
    wave: { en: 'Oscillations & waves', vi: 'Dao động & sóng' },
    elec: { en: 'Electricity', vi: 'Điện học' },
    optics: { en: 'Optics', vi: 'Quang học' },
    thermal: { en: 'Thermal physics', vi: 'Nhiệt học' },
  };

  /* ---------- Lưu trữ an toàn (chạy được cả khi mở file trực tiếp) ---------- */
  const store = {
    get(k, d) {
      try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ }
    },
  };
  BPL.store = store;

  /* ---------- Ngôn ngữ: 'vi' | 'en' | 'both' ---------- */
  BPL.lang = store.get('bpl.lang', 'both');
  document.documentElement.dataset.lang = BPL.lang;

  BPL.setLang = (mode) => {
    BPL.lang = mode;
    document.documentElement.dataset.lang = mode;
    store.set('bpl.lang', mode);
    document.dispatchEvent(new CustomEvent('bpl:lang'));
  };

  /* Chữ vẽ trên canvas: chỉ một ngôn ngữ. Chế độ song ngữ dùng tiếng Anh để luyện. */
  BPL.pick = (o) => (BPL.lang === 'vi' ? o.vi : o.en);

  BPL.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Khối song ngữ: CSS ẩn/hiện theo html[data-lang]. Nội dung do dự án tự soạn nên cho phép HTML (sub, sup). */
  BPL.bi = (o, cls = '') =>
    o.en === o.vi
      ? `<span class="bi ${cls}"><span>${o.en}</span></span>` // giống nhau ở hai thứ tiếng (số, công thức): chỉ hiện một lần
      : `<span class="bi ${cls}"><span class="l-en" lang="en">${o.en}</span><span class="l-vi" lang="vi">${o.vi}</span></span>`;

  /* Số: tiếng Anh dùng dấu chấm, tiếng Việt dùng dấu phẩy thập phân. */
  BPL.num = (x, d = 2, lang = 'en') => {
    if (!isFinite(x)) return '—';
    if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
    const s = x.toFixed(d);
    return lang === 'vi' ? s.replace('.', ',') : s;
  };

  /* ---------- Đọc tiếng Anh bằng giọng của trình duyệt ---------- */
  let voices = [];
  const loadVoices = () => { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices(); };
  loadVoices();
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = loadVoices;

  BPL.canSpeak = 'speechSynthesis' in window;
  BPL.speak = (text, lang = 'en-US') => {
    if (!BPL.canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, ''));
    u.lang = lang;
    u.rate = 0.9;
    const v = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang && v.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  };
  BPL.speakBtn = (text, title = 'Listen') =>
    BPL.canSpeak
      ? `<button type="button" class="say" data-say="${BPL.esc(String(text).replace(/<[^>]+>/g, ''))}" title="${title}" aria-label="${title}">🔊</button>`
      : '';
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]');
    if (b) { e.preventDefault(); BPL.speak(b.dataset.say); }
  });

  /* ---------- Nút chọn ngôn ngữ ---------- */
  BPL.langSwitch = (el) => {
    const modes = [
      ['vi', 'VI', 'Tiếng Việt'],
      ['both', 'VI + EN', 'Song ngữ / Bilingual'],
      ['en', 'EN', 'English'],
    ];
    el.classList.add('lang-switch');
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Ngôn ngữ / Language');
    el.innerHTML = modes
      .map(([m, txt, t]) => `<button type="button" data-mode="${m}" title="${t}">${txt}</button>`)
      .join('');
    const sync = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === BPL.lang));
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) BPL.setLang(b.dataset.mode);
    });
    document.addEventListener('bpl:lang', sync);
    sync();
  };

  /* ---------- Tiến độ làm câu hỏi ---------- */
  BPL.progress = {
    get: (id) => store.get('bpl.quiz.' + id, null),
    save(id, score, total) {
      const old = store.get('bpl.quiz.' + id, null);
      if (!old || score > old.score) store.set('bpl.quiz.' + id, { score, total });
    },
  };

  /* ---------- Tiện ích vẽ ---------- */
  const D = (BPL.draw = {});
  D.font = (size = 13, weight = 500) => `${weight} ${size}px "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif`;

  D.arrow = (ctx, x1, y1, x2, y2, color, width = 3) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const head = Math.min(12, len * 0.45), a = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - head * 0.7 * Math.cos(a), y2 - head * 0.7 * Math.sin(a));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.42), y2 - head * Math.sin(a - 0.42));
    ctx.lineTo(x2 - head * Math.cos(a + 0.42), y2 - head * Math.sin(a + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  D.text = (ctx, txt, x, y, opt = {}) => {
    ctx.save();
    ctx.font = D.font(opt.size || 13, opt.weight || 500);
    ctx.textAlign = opt.align || 'left';
    ctx.textBaseline = opt.base || 'middle';
    if (opt.bg) {
      const w = ctx.measureText(txt).width, h = (opt.size || 13) + 8;
      let bx = x - 4;
      if (ctx.textAlign === 'center') bx = x - w / 2 - 4;
      if (ctx.textAlign === 'right') bx = x - w - 4;
      ctx.fillStyle = opt.bg;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, y - h / 2, w + 8, h, 5) : ctx.rect(bx, y - h / 2, w + 8, h);
      ctx.fill();
    }
    ctx.fillStyle = opt.color || '#1d2433';
    ctx.fillText(txt, x, y);
    ctx.restore();
  };

  D.dashed = (ctx, x1, y1, x2, y2, color = '#9aa3b5', width = 1.5, dash = [6, 5]) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  /* Bước chia trục đẹp: 1, 2, 5 × 10^n */
  D.niceStep = (range, target = 6) => {
    const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  };

  D.bg = (ctx, W, H, color = '#fbfcff') => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  };

  BPL.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  BPL.deg = Math.PI / 180;
})();
