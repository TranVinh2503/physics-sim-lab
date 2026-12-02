/* Ba trang: danh mục (index), xem mô phỏng (sim), từ điển (glossary). Chọn theo <body data-page>. */
(function () {
  const { bi, esc, num } = BPL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const L = () => (BPL.lang === 'vi' ? 'vi' : 'en');

  const UI = {
    all: { en: 'All', vi: 'Tất cả' },
    grade: (g) => ({ en: g === 9 ? 'Grade 9 (Science)' : `Grade ${g}`, vi: g === 9 ? 'Lớp 9 (KHTN)' : `Lớp ${g}` }),
    open: { en: 'Open simulation', vi: 'Mở mô phỏng' },
    run: { en: 'Run', vi: 'Chạy' },
    pause: { en: 'Pause', vi: 'Tạm dừng' },
    reset: { en: 'Reset', vi: 'Làm lại' },
    speed: { en: 'Speed', vi: 'Tốc độ' },
    full: { en: 'Full screen', vi: 'Toàn màn hình' },
    now: { en: "What's happening?", vi: 'Điều gì đang xảy ra?' },
    listen: { en: 'Listen', vi: 'Nghe' },
    tabs: {
      controls: { en: 'Controls', vi: 'Điều chỉnh' },
      ideas: { en: 'Key ideas', vi: 'Kiến thức' },
      vocab: { en: 'Vocabulary', vi: 'Từ vựng' },
      quiz: { en: 'Quiz', vi: 'Câu hỏi' },
    },
    correct: { en: 'Correct!', vi: 'Chính xác!' },
    wrong: { en: 'Not quite.', vi: 'Chưa đúng.' },
    score: (a, b) => ({ en: `You got ${a} / ${b} correct.`, vi: `Bạn trả lời đúng ${a} / ${b} câu.` }),
    retry: { en: 'Try again', vi: 'Làm lại' },
    done: (a, b) => ({ en: `Quiz: ${a}/${b}`, vi: `Câu hỏi: ${a}/${b}` }),
    others: { en: 'More simulations', vi: 'Mô phỏng khác' },
    example: { en: 'Example', vi: 'Ví dụ' },
  };

  /* ------------------------------------------------------------ header chung */
  function header() {
    const sw = $('#langSwitch');
    if (sw) BPL.langSwitch(sw);
  }

  /* ------------------------------------------------------------ trang danh mục */
  function catalog() {
    const grid = $('#grid'), chips = $('#filters');
    let topic = 'all';
    const topics = ['all', ...Object.keys(BPL.topics).filter((t) => BPL.sims.some((s) => s.topic === t))];
    chips.innerHTML = topics
      .map((t) => `<button type="button" class="chip" data-t="${t}">${bi(t === 'all' ? UI.all : BPL.topics[t], 'inline')}</button>`)
      .join('');
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      topic = b.dataset.t;
      render();
    });

    function render() {
      $$('.chip', chips).forEach((c) => c.setAttribute('aria-pressed', c.dataset.t === topic));
      const list = BPL.sims.filter((s) => topic === 'all' || s.topic === topic);
      grid.innerHTML = list
        .map((s) => {
          const pr = BPL.progress.get(s.id);
          return `<a class="card topic-${s.topic}" href="sim.html?id=${s.id}">
            <div class="thumb"><canvas data-thumb="${s.id}" width="480" height="300"></canvas>
              ${pr ? `<span class="badge-done">✓ ${pr.score}/${pr.total}</span>` : ''}</div>
            <div class="card-body">
              <div class="tags"><span class="tag">${bi(UI.grade(s.grade), 'inline')}</span><span class="tag t-${s.topic}">${bi(BPL.topics[s.topic], 'inline')}</span></div>
              <h3>${bi(s.title)}</h3>
              <p>${bi(s.summary)}</p>
              <span class="card-cta">${bi(UI.open, 'inline')} →</span>
            </div></a>`;
        })
        .join('');
      thumbs();
    }

    function thumbs() {
      $$('canvas[data-thumb]', grid).forEach((cv) => {
        const s = BPL.byId[cv.dataset.thumb];
        const ctx = cv.getContext('2d');
        const p = {};
        s.controls.forEach((c) => (p[c.key] = c.value));
        const st = s.init(p);
        s.draw(ctx, cv.width, cv.height, st, p);
        if (!s.static) for (let k = 0; k < 240; k++) s.step(st, 1 / 120, p);
        s.draw(ctx, cv.width, cv.height, st, p);
      });
    }

    document.addEventListener('bpl:lang', render);
    render();
    const count = $('#simCount');
    if (count) count.textContent = BPL.sims.length;
    const words = $('#wordCount');
    if (words) words.textContent = BPL.sims.reduce((n, s) => n + s.vocab.length, 0);
    const quizzes = $('#quizCount');
    if (quizzes) quizzes.textContent = BPL.sims.reduce((n, s) => n + s.quiz.length, 0);
  }

  /* ------------------------------------------------------------ trang mô phỏng */
  function viewer() {
    const id = new URLSearchParams(location.search).get('id');
    const sim = BPL.byId[id];
    if (!sim) { location.replace('index.html'); return; }

    const params = {};
    sim.controls.forEach((c) => (params[c.key] = c.value));
    let state = sim.init(params);
    let running = !sim.static && sim.autoplay !== false;
    let speed = 1;

    // tiêu đề
    const setTitle = () => {
      document.title = `${L() === 'vi' ? sim.title.vi : sim.title.en} · ${L() === 'vi' ? 'Vật lí Song ngữ · THPT Mông Dương' : 'Bilingual Physics Lab · Mong Duong High School'}`;
    };
    $('#simTitle').innerHTML = bi(sim.title);
    $('#simTags').innerHTML = `<span class="tag">${bi(UI.grade(sim.grade), 'inline')}</span><span class="tag t-${sim.topic}">${bi(BPL.topics[sim.topic], 'inline')}</span>`;
    $('#simSummary').innerHTML = bi(sim.summary);
    setTitle();

    /* ---- điều khiển ---- */
    const decimals = (c) => (String(c.step).split('.')[1] || '').length;
    const fmtVal = (c, v) => `${num(v, decimals(c), L())}${c.unit ? ' ' + c.unit : ''}`;
    const ctl = $('#controls');
    ctl.innerHTML =
      sim.controls
        .map((c) => {
          if (c.type === 'slider')
            return `<div class="ctl"><label for="c-${c.key}"><span>${bi(c.label)}</span><output id="o-${c.key}"></output></label>
              <input type="range" id="c-${c.key}" data-key="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></div>`;
          if (c.type === 'choice')
            return `<div class="ctl"><div class="ctl-label">${bi(c.label)}</div><div class="seg" data-key="${c.key}">
              ${c.options.map((o, i) => `<button type="button" data-i="${i}">${bi(o.label, 'inline')}</button>`).join('')}</div></div>`;
          return `<label class="ctl check"><input type="checkbox" id="c-${c.key}" data-key="${c.key}" ${c.value ? 'checked' : ''}><span>${bi(c.label)}</span></label>`;
        })
        .join('') + (sim.hint ? `<p class="hint">💡 ${bi(sim.hint)}</p>` : '');

    const syncControl = (c) => {
      if (c.type === 'slider') {
        $('#c-' + c.key).value = params[c.key];
        $('#o-' + c.key).textContent = fmtVal(c, params[c.key]);
      } else if (c.type === 'choice') {
        $$(`.seg[data-key="${c.key}"] button`).forEach((b) => b.setAttribute('aria-pressed', c.options[b.dataset.i].value === params[c.key]));
      } else $('#c-' + c.key).checked = !!params[c.key];
    };
    const byKey = Object.fromEntries(sim.controls.map((c) => [c.key, c]));
    const setParam = (key, val) => {
      if (params[key] === val) return;
      params[key] = val;
      syncControl(byKey[key]);
      if (byKey[key].reset) {
        state = sim.init(params);
        if (sim.autoplay === false) running = false;
        syncPlay();
      }
    };
    sim.controls.forEach(syncControl);
    ctl.addEventListener('input', (e) => {
      const k = e.target.dataset.key;
      if (!k) return;
      setParam(k, e.target.type === 'checkbox' ? e.target.checked : parseFloat(e.target.value));
    });
    ctl.addEventListener('click', (e) => {
      const b = e.target.closest('.seg button');
      if (!b) return;
      const c = byKey[b.parentElement.dataset.key];
      setParam(c.key, c.options[b.dataset.i].value);
    });

    /* ---- canvas ---- */
    const stage = $('#stage'), canvas = $('#canvas'), ctx = canvas.getContext('2d');
    let W = 800, H = 500, dpr = 1;
    const resize = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(320, Math.round(r.width));
      H = Math.max(220, Math.round(r.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
    };
    new ResizeObserver(resize).observe(stage);
    resize();

    // kéo trên hình (khúc xạ, pít-tông)
    if (sim.drag) {
      let dragging = false;
      const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const apply = (e, start) => {
        const [x, y] = pos(e);
        const upd = sim.drag(x, y, W, H, params, start);
        if (!upd) return false;
        Object.entries(upd).forEach(([k, v]) => setParam(k, v));
        return true;
      };
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', (e) => {
        if (apply(e, true)) { dragging = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grabbing'); }
      });
      canvas.addEventListener('pointermove', (e) => { if (dragging) apply(e, false); });
      const end = () => { dragging = false; canvas.classList.remove('grabbing'); };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.classList.add('draggable');
    }

    /* ---- thanh công cụ ---- */
    const playBtn = $('#play'), resetBtn = $('#reset'), speedSel = $('#speed');
    const syncPlay = () => {
      playBtn.innerHTML = running ? `⏸ ${bi(UI.pause, 'inline')}` : `▶ ${bi(sim.runLabel || UI.run, 'inline')}`;
      playBtn.classList.toggle('primary', !running);
    };
    if (sim.static) { playBtn.hidden = true; speedSel.parentElement.hidden = true; resetBtn.hidden = true; }
    playBtn.addEventListener('click', () => {
      if (!running && sim.done && sim.done(state)) state = sim.init(params);
      running = !running;
      syncPlay();
    });
    resetBtn.innerHTML = `↺ ${bi(UI.reset, 'inline')}`;
    resetBtn.addEventListener('click', () => {
      state = sim.init(params);
      running = !sim.static && sim.autoplay !== false;
      syncPlay();
    });
    speedSel.addEventListener('change', () => (speed = parseFloat(speedSel.value)));
    $('#fs').addEventListener('click', () => {
      const el = $('#stageWrap');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (el.requestFullscreen) el.requestFullscreen();
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, select, textarea')) return;
      if (e.code === 'Space' && !sim.static) { e.preventDefault(); playBtn.click(); }
      if (e.key === 'r' || e.key === 'R') resetBtn.click();
    });

    /* ---- số liệu ---- */
    const ro = $('#readouts');
    const buildReadouts = () => {
      ro.innerHTML = sim
        .readouts(state, params)
        .map((r, i) => `<div class="ro"><div class="ro-label">${bi(r.label)}</div><div class="ro-val"><b id="rv${i}"></b> <span>${r.unit}</span></div></div>`)
        .join('');
    };
    const updateReadouts = () => {
      sim.readouts(state, params).forEach((r, i) => {
        const el = document.getElementById('rv' + i);
        if (el) el.textContent = typeof r.value === 'number' ? num(r.value, r.d ?? 2, L()) : r.value;
      });
    };
    buildReadouts();

    /* ---- lời thuyết minh ---- */
    const nar = $('#narration');
    let lastNar = '';
    const updateNarration = (force) => {
      const d = sim.describe(state, params);
      if (!force && d.en === lastNar) return;
      lastNar = d.en;
      nar.innerHTML = `<div class="nar-text">${bi(d)}</div>${BPL.speakBtn(d.en, 'Listen / Nghe')}`;
    };

    /* ---- tab ---- */
    const tabs = ['controls', 'ideas', 'vocab', 'quiz'];
    $('#tabs').innerHTML = tabs.map((t) => `<button type="button" role="tab" data-tab="${t}">${bi(UI.tabs[t], 'inline')}</button>`).join('');
    const showTab = (t) => {
      $$('#tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
      tabs.forEach((k) => ($('#pane-' + k).hidden = k !== t));
    };
    $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
    showTab('controls');

    $('#pane-ideas').innerHTML = `<ul class="ideas">${sim.ideas.map((i) => `<li>${bi(i)}</li>`).join('')}</ul>`;
    $('#pane-vocab').innerHTML = `<div class="words">${sim.vocab.map(wordCard).join('')}</div>`;
    quiz($('#pane-quiz'), sim);

    // mô phỏng khác
    $('#others').innerHTML = `<h2>${bi(UI.others)}</h2><div class="others">${BPL.sims
      .filter((s) => s.id !== sim.id)
      .map((s) => `<a href="sim.html?id=${s.id}" class="other">${bi(s.title)}</a>`)
      .join('')}</div>`;

    document.addEventListener('bpl:lang', () => {
      sim.controls.forEach(syncControl);
      syncPlay();
      setTitle();
      updateReadouts();
      updateNarration(true);
    });

    /* ---- vòng lặp ---- */
    let last = performance.now(), lastUI = 0;
    syncPlay();
    updateNarration(true);
    const frame = (now) => {
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (running && !sim.static) {
        dt *= speed;
        const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
        for (let i = 0; i < n; i++) sim.step(state, h, params);
        if (sim.done && sim.done(state)) { running = false; syncPlay(); }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.draw(ctx, W, H, state, params);
      if (now - lastUI > 150) {
        lastUI = now;
        updateReadouts();
        updateNarration();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ thẻ từ vựng */
  function wordCard(w) {
    return `<article class="word">
      <div class="w-head"><b lang="en">${w.en}</b>${BPL.speakBtn(w.en, 'Listen / Nghe')}<span class="ipa">${esc(w.ipa)}</span></div>
      <div class="w-vi" lang="vi">${w.vi}</div>
      <div class="w-ex"><span lang="en">“${w.ex.en}”</span>${BPL.speakBtn(w.ex.en, 'Listen / Nghe')}<div class="w-ex-vi" lang="vi">${w.ex.vi}</div></div>
    </article>`;
  }

  /* ------------------------------------------------------------ câu hỏi */
  function quiz(root, sim) {
    let answers = [];
    const render = () => {
      answers = sim.quiz.map(() => null);
      root.innerHTML =
        sim.quiz
          .map(
            (q, qi) => `<div class="q" data-q="${qi}">
          <div class="q-text"><span class="q-num">${qi + 1}</span>${bi(q.q)}${BPL.speakBtn(q.q.en, 'Listen / Nghe')}</div>
          <div class="q-opts">${q.options.map((o, oi) => `<button type="button" data-o="${oi}">${bi(o, 'inline')}</button>`).join('')}</div>
          <div class="q-fb" hidden></div></div>`
          )
          .join('') + '<div class="q-sum" hidden></div>';
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.q-opts button');
      if (b) {
        const box = b.closest('.q'), qi = +box.dataset.q, oi = +b.dataset.o, q = sim.quiz[qi];
        if (answers[qi] !== null) return;
        answers[qi] = oi === q.answer;
        $$('.q-opts button', box).forEach((x) => {
          x.disabled = true;
          if (+x.dataset.o === q.answer) x.classList.add('right');
        });
        if (oi !== q.answer) b.classList.add('wrong');
        const fb = $('.q-fb', box);
        fb.hidden = false;
        fb.className = 'q-fb ' + (answers[qi] ? 'ok' : 'no');
        fb.innerHTML = `<b>${bi(answers[qi] ? UI.correct : UI.wrong, 'inline')}</b> ${bi(q.explain)}`;
        if (answers.every((a) => a !== null)) {
          const sc = answers.filter(Boolean).length;
          BPL.progress.save(sim.id, sc, sim.quiz.length);
          const sum = $('.q-sum', root);
          sum.hidden = false;
          sum.innerHTML = `<span>${sc === sim.quiz.length ? '🎉' : '📘'} ${bi(UI.score(sc, sim.quiz.length), 'inline')}</span><button type="button" class="btn" data-retry>${bi(UI.retry, 'inline')}</button>`;
        }
        return;
      }
      if (e.target.closest('[data-retry]')) render();
    });
    render();
  }

  /* ------------------------------------------------------------ trang từ vựng */
  function glossary() {
    const list = $('#glossList'), search = $('#q'), chips = $('#gFilters'), hide = $('#hideVi');
    let topic = 'all';
    const all = [];
    BPL.sims.forEach((s) => s.vocab.forEach((w) => all.push({ ...w, sim: s })));
    const topics = ['all', ...Object.keys(BPL.topics).filter((t) => BPL.sims.some((s) => s.topic === t))];
    chips.innerHTML = topics.map((t) => `<button type="button" class="chip" data-t="${t}">${bi(t === 'all' ? UI.all : BPL.topics[t], 'inline')}</button>`).join('');
    chips.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { topic = b.dataset.t; render(); } });
    search.addEventListener('input', render);
    hide.addEventListener('change', () => list.classList.toggle('test-mode', hide.checked));
    list.addEventListener('click', (e) => {
      const card = e.target.closest('.word');
      if (card && list.classList.contains('test-mode') && !e.target.closest('[data-say]')) card.classList.toggle('revealed');
    });

    function render() {
      $$('.chip', chips).forEach((c) => c.setAttribute('aria-pressed', c.dataset.t === topic));
      const q = search.value.trim().toLowerCase();
      const items = all.filter((w) => (topic === 'all' || w.sim.topic === topic) && (!q || (w.en + ' ' + w.vi).toLowerCase().includes(q)));
      items.sort((a, b) => a.en.localeCompare(b.en));
      list.innerHTML = items.length
        ? items.map((w) => wordCard(w).replace('</article>', `<a class="w-src" href="sim.html?id=${w.sim.id}">${bi(w.sim.title, 'inline')} →</a></article>`)).join('')
        : `<p class="empty">${bi({ en: 'No words found.', vi: 'Không tìm thấy từ nào.' }, 'inline')}</p>`;
      $('#gCount').textContent = items.length;
    }
    document.addEventListener('bpl:lang', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    header();
    const page = document.body.dataset.page;
    if (page === 'catalog') catalog();
    if (page === 'sim') viewer();
    if (page === 'glossary') glossary();
  });
})();
