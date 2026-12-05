'use client';
/* Trình xem một mô phỏng: canvas + điều khiển + số liệu + thuyết minh song ngữ + các tab học tập.
   Vòng lặp vật lí chạy bằng requestAnimationFrame với bước con ≤ 1/240 s (giống bộ kiểm chứng). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { simById, sameSubject } from '@bpl/shared/sims';
import type { Control, Params, Sim } from '@bpl/shared/sims/types';
import { num, type Bi as BiT } from '@bpl/shared/engine/core';
import { Bi, B } from '@/components/common/Bi';
import { useLang } from '@/components/common/Lang';
import { canSpeak, postJSON, progress, speak, track } from '@/lib/browser';
import { PoePanel } from './PoePanel';
import { ProblemPanel } from './ProblemPanel';
import { ExercisePanel } from './ExercisePanel';
import { LessonSteps } from './LessonSteps';
import { exercises } from '@bpl/shared/content/exercises';
import { problems, type Given } from '@bpl/shared/content/problems';
import { Tex } from '@/components/common/Tex';
import { views3d } from '@/sims3d';
import { hasWebGL, Kit, Stage, type CameraSpec, type Scene3D } from '@/sims3d/kit';

const UI = {
  run: { en: 'Run', vi: 'Chạy' }, pause: { en: 'Pause', vi: 'Tạm dừng' }, reset: { en: 'Reset', vi: 'Làm lại' },
  tabs: { poe: { en: 'Challenge', vi: 'Thử thách' }, controls: { en: 'Controls', vi: 'Điều chỉnh' }, ideas: { en: 'Key ideas', vi: 'Kiến thức' }, vocab: { en: 'Vocabulary', vi: 'Từ vựng' }, quiz: { en: 'Quiz', vi: 'Câu hỏi' } } as Record<string, BiT>,
  correct: { en: 'Correct!', vi: 'Chính xác!' }, wrong: { en: 'Not quite.', vi: 'Chưa đúng.' },
};

export function SpeakBtn({ text, onSpeak }: { text: string; onSpeak?: () => void }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canSpeak()), []);
  if (!ok) return null;
  return <button type="button" className="say" title="Listen / Nghe" aria-label="Listen / Nghe" onClick={() => { speak(text); onSpeak?.(); }}>🔊</button>;
}

export function WordCard({ w, simId, children }: { w: Sim['vocab'][number]; simId?: string; children?: React.ReactNode }) {
  return (
    <article className="word">
      <div className="w-head"><b lang="en">{w.en}</b><SpeakBtn text={w.en} onSpeak={() => track('vocab_speak', simId, { word: w.en })} /><span className="ipa">{w.ipa}</span></div>
      <div className="w-vi" lang="vi">{w.vi}</div>
      <div className="w-ex"><span lang="en">“{w.ex.en}”</span><SpeakBtn text={w.ex.en} onSpeak={() => track('sentence_speak', simId, { word: w.en })} /><div className="w-ex-vi" lang="vi">{w.ex.vi}</div></div>
      {children}
    </article>
  );
}

function Quiz({ sim, student }: { sim: Sim; student: boolean }) {
  const [ans, setAns] = useState<(number | null)[]>(() => sim.quiz.map(() => null));
  const [round, setRound] = useState(0);
  const done = ans.every((a) => a !== null);
  const score = ans.filter((a, i) => a === sim.quiz[i].answer).length;
  useEffect(() => {
    if (!done) return;
    progress.save(sim.id, score, sim.quiz.length);
    track('quiz_submit', sim.id, { score, total: sim.quiz.length });
    if (student) postJSON('/api/quiz', { simId: sim.id, score, total: sim.quiz.length, answers: ans });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  return (
    <div key={round}>
      {sim.quiz.map((q, qi) => {
        const a = ans[qi];
        return (
          <div className="q" key={qi}>
            <div className="q-text"><span className="q-num">{qi + 1}</span><Bi t={q.q} /><SpeakBtn text={q.q.en} /></div>
            <div className="q-opts">
              {q.options.map((o, oi) => (
                <button key={oi} type="button" disabled={a !== null}
                  className={a !== null && oi === q.answer ? 'right' : a === oi ? 'wrong' : ''}
                  onClick={() => setAns((x) => x.map((v, i) => (i === qi ? oi : v)))}><Bi t={o} inline /></button>
              ))}
            </div>
            {a !== null && (
              <div className={'q-fb ' + (a === q.answer ? 'ok' : 'no')}>
                <b><Bi t={a === q.answer ? UI.correct : UI.wrong} inline /></b> {q.explain && <Bi t={q.explain} />}
              </div>
            )}
          </div>
        );
      })}
      {done && (
        <div className="q-sum">
          <span>{score === sim.quiz.length ? '🎉' : '📘'} <Bi t={{ en: `You got ${score} / ${sim.quiz.length} correct.`, vi: `Bạn trả lời đúng ${score} / ${sim.quiz.length} câu.` }} inline /></span>
          <button type="button" className="btn" onClick={() => { setAns(sim.quiz.map(() => null)); setRound((r) => r + 1); }}><Bi t={{ en: 'Try again', vi: 'Làm lại' }} inline /></button>
        </div>
      )}
    </div>
  );
}

/** Nhãn của thanh điều chỉnh: kí hiệu vật lí (TeX) + tên đại lượng nếu bài toán có khai báo. */
function CtlLabel({ c, g }: { c: Control; g?: Given }) {
  return g ? <span className="ctl-name"><span className="ctl-sym"><Tex t={g.sym} /></span><Bi t={g.name} /></span> : <span><Bi t={c.label} /></span>;
}

function ControlView({ c, g, value, onChange, onCommit }: { c: Control; g?: Given; value: Params[string]; onChange: (v: Params[string]) => void; onCommit: (v: Params[string]) => void }) {
  const { lang } = useLang();
  const L = lang === 'vi' ? 'vi' : 'en';
  if (c.type === 'slider') {
    const dec = (String(c.step).split('.')[1] || '').length;
    return (
      <div className="ctl">
        <label htmlFor={'c-' + c.key}><CtlLabel c={c} g={g} /><output>{num(value as number, dec, L)}{c.unit ? ' ' + c.unit : ''}</output></label>
        <input type="range" id={'c-' + c.key} min={c.min} max={c.max} step={c.step} value={value as number}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          onPointerUp={(e) => onCommit(parseFloat((e.target as HTMLInputElement).value))}
          onKeyUp={(e) => onCommit(parseFloat((e.target as HTMLInputElement).value))} />
      </div>
    );
  }
  if (c.type === 'choice')
    return (
      <div className="ctl"><div className="ctl-label"><CtlLabel c={c} g={g} /></div>
        <div className="seg">{c.options.map((o, i) => (
          <button key={i} type="button" aria-pressed={o.value === value} onClick={() => { onChange(o.value); onCommit(o.value); }}><Bi t={o.label} inline /></button>
        ))}</div>
      </div>
    );
  return (
    <label className="ctl check"><input type="checkbox" checked={!!value} onChange={(e) => { onChange(e.target.checked); onCommit(e.target.checked); }} /><span><Bi t={c.label} /></span></label>
  );
}

const RAIL_ICON: Record<string, string> = { poe: '🎯', controls: '🎛', ideas: '💡', vocab: '🔤', quiz: '❓' };

export default function SimViewer({ id, student, poeDone, poeFirst }: { id: string; student: boolean; poeDone: boolean; poeFirst: boolean }) {
  const sim = simById[id];
  const pr = problems[id];
  /** Đại lượng đã cho gắn với một thanh điều chỉnh (gộp nếu một thanh đổi nhiều đại lượng, ví dụ cặp bề mặt → μn, μt). */
  const givenFor = (key: string): Given | undefined => {
    const gs = pr?.given.filter((x) => x.key === key) || [];
    if (gs.length < 2) return gs[0];
    return { ...gs[0], sym: gs.map((x) => x.sym).join(',\\ '), name: { vi: gs.map((x) => x.name.vi).join(', '), en: gs.map((x) => x.name.en).join(', ') } };
  };
  const { lang } = useLang();
  const L = lang === 'vi' ? 'vi' : 'en';
  const defaults = useMemo(() => { const p: Params = {}; sim.controls.forEach((c) => (p[c.key] = c.value)); return p; }, [sim]);

  const paramsRef = useRef<Params>({ ...defaults });
  const stateRef = useRef<ReturnType<Sim['init']>>(null);
  if (stateRef.current === null) stateRef.current = sim.init(paramsRef.current);
  const runningRef = useRef(!sim.static && sim.autoplay !== false);
  const speedRef = useRef(1);
  const runsRef = useRef(0);
  const [params, setParamsUI] = useState<Params>({ ...defaults });
  const [running, setRunning] = useState(runningRef.current);
  const [, setTick] = useState(0);
  const tabs = [...(sim.poe ? ['poe'] : []), 'controls', 'ideas', 'vocab', 'quiz'];
  const [tab, setTab] = useState(sim.poe && poeFirst ? 'poe' : 'controls');
  /* bảng bên phải (Điều chỉnh / Kiến thức / …) thu gọn được; nhớ lựa chọn trên máy */
  /* ?shot=1: chế độ chụp ảnh thẻ (scripts/make-thumbs.mjs) — ẩn bảng đồ thị cho ảnh gọn */
  const [shot, setShot] = useState(false);
  const shotRef = useRef(false);
  useEffect(() => { if (new URLSearchParams(location.search).has('shot')) { shotRef.current = true; setShot(true); } }, []);
  const [sideOpen, setSideOpen] = useState(true);
  useEffect(() => { if (localStorage.getItem('bpl_side') === '0') setSideOpen(false); }, []);
  const toggleSide = (open: boolean) => { setSideOpen(open); localStorage.setItem('bpl_side', open ? '1' : '0'); track('side_toggle', sim.id, { open }); };
  const openTab = (t: string) => { setTab(t); if (!sideOpen) toggleSide(true); track('tab_view', sim.id, { tab: t }); };
  const stageRef = useRef<HTMLDivElement>(null), canvasRef = useRef<HTMLCanvasElement>(null), wrapRef = useRef<HTMLDivElement>(null);
  const host3dRef = useRef<HTMLDivElement>(null), hudRef = useRef<HTMLCanvasElement>(null);
  const has3d = !!views3d[sim.id];
  const [mode, setMode] = useState<'2d' | '3d'>('2d');
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const langRef = useRef(lang);
  langRef.current = lang;
  const resetViewRef = useRef<() => void>(() => {});
  const commitTimer = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const setRun = useCallback((r: boolean) => { runningRef.current = r; setRunning(r); }, []);
  const byKey = useMemo(() => Object.fromEntries(sim.controls.map((c) => [c.key, c])), [sim]);

  const setParam = useCallback((key: string, val: Params[string]) => {
    if (paramsRef.current[key] === val) return;
    paramsRef.current = { ...paramsRef.current, [key]: val };
    setParamsUI(paramsRef.current);
    if (byKey[key]?.reset) {
      stateRef.current = sim.init(paramsRef.current);
      if (sim.autoplay === false) setRun(false);
    }
  }, [byKey, sim, setRun]);

  const commit = useCallback((key: string, val: Params[string]) => {
    clearTimeout(commitTimer.current[key]);
    commitTimer.current[key] = setTimeout(() => track('param_change', sim.id, { key, value: val }), 400);
  }, [sim.id]);

  const applyPreset = useCallback((preset: Params) => {
    paramsRef.current = { ...paramsRef.current, ...preset };
    setParamsUI(paramsRef.current);
    stateRef.current = sim.init(paramsRef.current);
    setRun(!sim.static && sim.autoplay !== false);
    runsRef.current = 0;
  }, [sim, setRun]);

  const togglePlay = useCallback(() => {
    if (sim.static) return;
    if (!runningRef.current) {
      if (sim.done && sim.done(stateRef.current)) stateRef.current = sim.init(paramsRef.current);
      runsRef.current++;
      track('sim_run', sim.id, { params: paramsRef.current });
    }
    setRun(!runningRef.current);
  }, [sim, setRun]);

  /** Bài tập: đặt số liệu của đề lên mô phỏng rồi cuộn lên hình. */
  const tryPreset = (preset: Params) => {
    applyPreset(preset);
    setTab('controls');
    wrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* chế độ chụp ảnh thẻ: script gọi window.__shotStart() để chạy lại từ đầu (kể cả bài phải bấm Ném/Thả) */
  useEffect(() => {
    if (!shot) return;
    const w = window as unknown as { __shotStart?: () => void };
    w.__shotStart = () => { stateRef.current = sim.init(paramsRef.current); setRun(!sim.static); };
    return () => { delete w.__shotStart; };
  }, [shot, sim, setRun]);

  const reset = useCallback(() => {
    stateRef.current = sim.init(paramsRef.current);
    setRun(!sim.static && sim.autoplay !== false);
    track('sim_reset', sim.id);
  }, [sim, setRun]);

  /* mở bài + đếm thời gian học (nhịp 30 s khi tab đang hiển thị) */
  useEffect(() => {
    track('sim_open', sim.id);
    const hb = setInterval(() => { if (document.visibilityState === 'visible') track('heartbeat', sim.id, { s: 30 }); }, 30000);
    return () => clearInterval(hb);
  }, [sim.id]);

  /* chọn chế độ hiển thị: mặc định 3D nếu máy hỗ trợ WebGL; nhớ lựa chọn của người dùng */
  useEffect(() => {
    const saved = localStorage.getItem('bpl_view');
    setMode(has3d && saved !== '2d' && hasWebGL() ? '3d' : '2d');
  }, [has3d]);
  const switchMode = (m: '2d' | '3d') => {
    setMode(m);
    localStorage.setItem('bpl_view', m);
    track('view_mode', sim.id, { mode: m });
  };

  /* cảnh 3D: dựng lại khi thông số, trạng thái (chạy lại) hoặc ngôn ngữ đổi; giữ góc nhìn của người dùng nếu camera gợi ý không đổi */
  useEffect(() => {
    const view = views3d[sim.id];
    if (mode !== '3d' || !view) return;
    const host = host3dRef.current!, hud = hudRef.current!, hctx = hud.getContext('2d')!;
    let stage: Stage;
    try { stage = new Stage(host); } catch { setMode('2d'); return; }
    let kit: Kit | null = null, sc: Scene3D | null = null;
    let bs: unknown = null, bp: unknown = null, bl: unknown = null, camKey = '', lastF = 0;
    let W = 800, H = 500, dpr = 1, raf = 0, last = performance.now();
    const resize = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(320, Math.round(r.width)); H = Math.max(220, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      stage.resize(W, H);
      hud.width = W * dpr; hud.height = H * dpr; hud.style.width = W + 'px'; hud.style.height = H + 'px';
    };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    const build = () => {
      kit?.dispose();
      kit = new Kit(stage.scene);
      bs = stateRef.current; bp = paramsRef.current; bl = langRef.current;
      sc = view(kit, stateRef.current, paramsRef.current);
      /* chụp ảnh thẻ: góc riêng của cảnh, hoặc lại gần hơn 20 % */
      const zoom = (c: CameraSpec): CameraSpec => ({ ...c, pos: c.pos.map((x, i) => c.target[i] + (x - c.target[i]) * 0.8) as CameraSpec['pos'] });
      const cam = shotRef.current ? sc.thumb ?? zoom(sc.camera) : sc.camera;
      const key = JSON.stringify(cam);
      if (key !== camKey) { camKey = key; stage.look(cam); lastF = 0; }
      stage.setSky(sc.sky);
    };
    resetViewRef.current = () => { if (sc) { stage.look(sc.camera); lastF = 0; } };
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = stateRef.current, p = paramsRef.current;
      if (s !== bs || p !== bp || langRef.current !== bl) build();
      if (sc!.follow) {
        const f = sc!.follow(s), d = f - lastF;
        if (d) { stage.camera.position.x += d; stage.controls.target.x += d; lastF = f; }
      }
      sc!.update?.(s, p, dt);
      stage.render();
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hctx.clearRect(0, 0, W, H);
      sc!.hud?.(hctx, W, H, s, p);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      kit?.dispose(); stage.dispose();
      hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, hud.width, hud.height);
      resetViewRef.current = () => {};
    };
  }, [mode, sim]);

  /* canvas + vòng lặp */
  useEffect(() => {
    const stage = stageRef.current!, canvas = canvasRef.current!, ctx = canvas.getContext('2d')!;
    let W = 800, H = 500, dpr = 1, raf = 0, last = performance.now(), lastUI = 0;
    const resize = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(320, Math.round(r.width)); H = Math.max(220, Math.round(r.height));
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    };
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    const frame = (now: number) => {
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (runningRef.current && !sim.static) {
        dt *= speedRef.current;
        const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
        for (let i = 0; i < n; i++) sim.step(stateRef.current, h, paramsRef.current);
        if (sim.done && sim.done(stateRef.current)) setRun(false);
      } else if (sim.static) sim.step(stateRef.current, 1 / 60, paramsRef.current);
      if (modeRef.current === '2d') {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sim.draw(ctx, W, H, stateRef.current, paramsRef.current);
      }
      if (now - lastUI > 150) { lastUI = now; setTick((t) => t + 1); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // kéo trên hình
    let dragging = false;
    const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const apply = (e: PointerEvent, start: boolean) => {
      if (!sim.drag) return false;
      const [x, y] = pos(e);
      const upd = sim.drag(x, y, W, H, paramsRef.current, start);
      if (!upd) return false;
      Object.entries(upd).forEach(([k, v]) => setParam(k, v));
      return true;
    };
    const down = (e: PointerEvent) => { if (apply(e, true)) { dragging = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grabbing'); } };
    const move = (e: PointerEvent) => { if (dragging) apply(e, false); };
    const up = () => { if (dragging) track('drag', sim.id); dragging = false; canvas.classList.remove('grabbing'); };
    if (sim.drag) {
      canvas.style.touchAction = 'none'; canvas.classList.add('draggable');
      canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    }
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches('input, select, textarea')) return;
      if (e.code === 'Space' && !sim.static) { e.preventDefault(); togglePlay(); }
      if (e.key === 'r' || e.key === 'R') reset();
    };
    document.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('keydown', key); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); };
  }, [sim, setParam, setRun, togglePlay, reset]);

  const s = stateRef.current, p = paramsRef.current;
  const nar = sim.describe(s, p);
  const fs = () => { const el = wrapRef.current!; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); };

  return (
    <div className={'sim-layout' + (sideOpen ? '' : ' side-closed')}>
      <LessonSteps onVocab={() => { openTab('vocab'); if (!sideOpen) toggleSide(true); window.scrollTo({ top: (wrapRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 130, behavior: 'smooth' }); }} />
      <section className="sim-main">
        <div className="stage-wrap" ref={wrapRef} id="buoc-thi-nghiem">
          <div className={'stage mode-' + mode + (shot ? ' shot' : '')} ref={stageRef}>
            <canvas ref={canvasRef} className="c2d" />
            {has3d && <div className="stage3d" ref={host3dRef} />}
            {has3d && <canvas ref={hudRef} className="hud3d" />}
          </div>
          <div className="toolbar">
            {!sim.static && (
              <>
                <button type="button" className={'btn ' + (running ? '' : 'primary')} onClick={togglePlay}>
                  {running ? <>⏸ <Bi t={UI.pause} inline /></> : <>▶ <Bi t={sim.runLabel || UI.run} inline /></>}
                </button>
                <button type="button" className="btn" onClick={reset}>↺ <Bi t={UI.reset} inline /></button>
                <label className="speed"><Bi t={{ en: 'Speed', vi: 'Tốc độ' }} inline />
                  <select defaultValue="1" onChange={(e) => (speedRef.current = parseFloat(e.target.value))}>
                    <option value="0.25">×0.25</option><option value="0.5">×0.5</option><option value="1">×1</option><option value="2">×2</option>
                  </select>
                </label>
              </>
            )}
            <span className="grow" />
            {mode === '3d' && (
              <>
                <span className="hint3d"><Bi t={{ en: 'Drag to rotate · scroll to zoom', vi: 'Kéo để xoay · cuộn để phóng to' }} inline /></span>
                <button type="button" className="btn ghost" title="Reset view / Góc nhìn ban đầu" onClick={() => resetViewRef.current()}>🎯</button>
              </>
            )}
            {has3d && (
              <div className="seg viewmode" role="group" aria-label="2D / 3D">
                <button type="button" aria-pressed={mode === '3d'} onClick={() => switchMode('3d')}>3D</button>
                <button type="button" aria-pressed={mode === '2d'} onClick={() => switchMode('2d')}>2D</button>
              </div>
            )}
            <button type="button" className="btn ghost" title="Full screen / Toàn màn hình" onClick={fs}>⛶</button>
          </div>
        </div>
        <div className="narration-box">
          <div className="nar-title">🗣 <Bi t={{ en: "What's happening?", vi: 'Điều gì đang xảy ra?' }} inline /></div>
          <div className="narration" aria-live="polite"><div className="nar-text"><Bi t={nar} /></div><SpeakBtn text={nar.en} onSpeak={() => track('narration_speak', sim.id)} /></div>
        </div>
        {pr ? <div id="buoc-cong-thuc"><ProblemPanel pr={pr} p={p} s={s} /></div> : (
          <div className="readouts">
            {sim.readouts(s, p).map((r, i) => (
              <div className="ro" key={i}><div className="ro-label"><Bi t={r.label} /></div>
                <div className="ro-val"><b>{typeof r.value === 'number' ? num(r.value, r.d ?? 2, L) : r.value}</b> <span>{r.unit}</span></div></div>
            ))}
          </div>
        )}
        <p className="kbd-hint"><Bi t={{ en: '<kbd>Space</kbd> run / pause · <kbd>R</kbd> reset', vi: '<kbd>Phím cách</kbd> chạy / dừng · <kbd>R</kbd> làm lại' }} inline /></p>
        {exercises[sim.id]?.length > 0 && <div id="buoc-bai-tap"><ExercisePanel list={exercises[sim.id]} simId={sim.id} onTry={tryPreset} /></div>}
        <details className="others-wrap">
          <summary><Bi t={sim.subject === 'biology' ? { en: `More Biology ${sim.grade} simulations`, vi: `Mô phỏng Sinh học ${sim.grade} khác` } : sim.grade === 9 ? { en: 'More simulations', vi: 'Mô phỏng khác' } : { en: `More Grade ${sim.grade} simulations`, vi: `Mô phỏng khác của lớp ${sim.grade}` }} inline /></summary>
          <div className="others">{sameSubject(sim).filter((x) => x.id !== sim.id && (sim.grade === 9 ? x.grade === 10 : x.grade === sim.grade)).map((x) => <Link key={x.id} href={`/sim/${x.id}`} className="other"><Bi t={x.title} inline /></Link>)}</div>
        </details>
      </section>

      <aside className="sim-side">
        {!sideOpen && (
          <div className="side-rail">
            <button type="button" className="rail-open" title="Mở bảng / Open panel" onClick={() => toggleSide(true)}>«</button>
            {tabs.map((t) => (
              <button key={t} type="button" className={'rail-btn' + (t === 'poe' ? ' tab-poe' : '')} title={UI.tabs[t].vi + ' / ' + UI.tabs[t].en} onClick={() => openTab(t)}>
                <span aria-hidden>{RAIL_ICON[t]}</span><small><Bi t={UI.tabs[t]} inline /></small>
              </button>
            ))}
          </div>
        )}
        <div className="side-head" hidden={!sideOpen}>
          <div className="tabs" role="tablist" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
            {tabs.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={t === 'poe' ? 'tab-poe' : ''}
                onClick={() => openTab(t)}><Bi t={UI.tabs[t]} inline /></button>
            ))}
          </div>
          <button type="button" className="side-close" title="Thu gọn bảng / Collapse panel" aria-label="Collapse panel" onClick={() => toggleSide(false)}>»</button>
        </div>
        <div className="pane" hidden={!sideOpen || tab !== 'controls'}>
          {pr && <p className="ctl-head"><B en="Change the given quantities and watch the result in step 3 below the picture." vi="Thay đổi các đại lượng đã cho, rồi xem kết quả ở mục 3 bên dưới hình." /></p>}
          {sim.controls.map((c) => (
            <ControlView key={c.key} c={c} g={givenFor(c.key)} value={params[c.key]} onChange={(v) => setParam(c.key, v)} onCommit={(v) => commit(c.key, v)} />
          ))}
          {sim.hint && <p className="hint">💡 <Bi t={sim.hint} /></p>}
        </div>
        <div className="pane" hidden={!sideOpen || tab !== 'ideas'}><ul className="ideas">{sim.ideas.map((i, k) => <li key={k}><Bi t={i} /></li>)}</ul></div>
        <div className="pane" hidden={!sideOpen || tab !== 'vocab'}><div className="words">{sim.vocab.map((w) => <WordCard key={w.en} w={w} simId={sim.id} />)}</div></div>
        <div className="pane" hidden={!sideOpen || tab !== 'quiz'}><Quiz sim={sim} student={student} /></div>
        {sim.poe && (
          <div className="pane" hidden={!sideOpen || tab !== 'poe'}>
            <PoePanel sim={sim} student={student} alreadyDone={poeDone} applyPreset={applyPreset} runs={() => runsRef.current}
              showControls={() => setTab('controls')} />
          </div>
        )}
      </aside>

    </div>
  );
}
