'use client';
/* Nhiệm vụ Dự đoán – Quan sát – Giải thích (Predict – Observe – Explain).
   1. Dự đoán: chọn đáp án + mức độ tự tin + lí do (khoá lại, không sửa được).
   2. Quan sát: hệ thống đặt sẵn thông số, học sinh chạy mô phỏng ít nhất một lần.
   3. Giải thích: trả lời lại câu hỏi + viết giải thích + câu hỏi vận dụng tình huống mới.
   Kết quả gửi về máy chủ để phân tích tỉ lệ chuyển từ quan niệm sai sang đúng. */
import { useEffect, useRef, useState } from 'react';
import type { Mcq, Params, Sim } from '@bpl/shared/sims/types';
import { Bi } from '@/components/common/Bi';
import { postJSON, track } from '@/lib/browser';
import { useT } from '@/components/common/Lang';

type Step = 'intro' | 'predict' | 'observe' | 'explain' | 'done';

function Choice({ q, value, onPick, reveal }: { q: Mcq; value: number | null; onPick?: (i: number) => void; reveal?: boolean }) {
  return (
    <div className="q-opts">
      {q.options.map((o, i) => (
        <button key={i} type="button" disabled={!onPick}
          className={(reveal && i === q.answer ? 'right ' : '') + (reveal && value === i && i !== q.answer ? 'wrong ' : '') + (!reveal && value === i ? 'picked' : '')}
          onClick={() => onPick?.(i)}><Bi t={o} inline /></button>
      ))}
    </div>
  );
}

function Confidence({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const labels = ['Đoán bừa', 'Không chắc', 'Hơi chắc', 'Khá chắc', 'Rất chắc'];
  return (
    <div className="conf">
      <div className="ctl-label"><Bi t={{ en: 'How sure are you?', vi: 'Em chắc chắn đến mức nào?' }} /></div>
      <div className="conf-row">{labels.map((l, i) => (
        <button key={i} type="button" aria-pressed={value === i + 1} onClick={() => onChange(i + 1)} title={l}>{i + 1}<small>{l}</small></button>
      ))}</div>
    </div>
  );
}

export function PoePanel({ sim, student, alreadyDone, applyPreset, runs, showControls }: {
  sim: Sim; student: boolean; alreadyDone: boolean; applyPreset: (p: Params) => void; runs: () => number; showControls: () => void;
}) {
  const poe = sim.poe!;
  const t = useT();
  const [step, setStep] = useState<Step>(alreadyDone ? 'done' : 'intro');
  const [pre, setPre] = useState<number | null>(null);
  const [preConf, setPreConf] = useState(0);
  const [reason, setReason] = useState('');
  const [post, setPost] = useState<number | null>(null);
  const [postConf, setPostConf] = useState(0);
  const [expl, setExpl] = useState('');
  const [transfer, setTransfer] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [, force] = useState(0);
  const observeStart = useRef(0);

  // cập nhật số lần chạy trong lúc quan sát
  useEffect(() => {
    if (step !== 'observe') return;
    const id = setInterval(() => force((x) => x + 1), 500);
    return () => clearInterval(id);
  }, [step]);

  const startObserve = () => {
    if (pre === null || !preConf) { setErr('Em hãy chọn đáp án và mức độ tự tin trước. / Choose an answer and your confidence first.'); return; }
    setErr('');
    track('poe_predict', sim.id, { choice: pre, confidence: preConf });
    applyPreset(poe.setup);
    observeStart.current = Date.now();
    setStep('observe');
  };

  const submit = async () => {
    if (post === null || !postConf || transfer === null || expl.trim().length < 10) {
      setErr('Em hãy trả lời lại câu hỏi, chọn mức độ tự tin, viết giải thích (ít nhất 10 kí tự) và trả lời câu vận dụng.');
      return;
    }
    setErr(''); setSaving(true);
    const payload = {
      simId: sim.id, predictChoice: pre, predictConfidence: preConf, predictReason: reason.trim() || null,
      postChoice: post, postConfidence: postConf, explanation: expl.trim(), transferChoice: transfer,
      observeRuns: runs(), observeSeconds: Math.round((Date.now() - observeStart.current) / 1000),
      lang: document.documentElement.dataset.lang,
    };
    track('poe_submit', sim.id, { pre, post, transfer });
    if (student) {
      const r = await postJSON('/api/poe', payload);
      if (!r.ok) { setErr(r.data.error || 'Không lưu được, em thử lại.'); setSaving(false); return; }
    } else try { localStorage.setItem('bpl.poe.' + sim.id, JSON.stringify(payload)); } catch {}
    setSaving(false);
    setStep('done');
  };

  return (
    <div className="poe">
      <ol className="poe-steps">
        {(['predict', 'observe', 'explain'] as const).map((k, i) => {
          const order = ['intro', 'predict', 'observe', 'explain', 'done'];
          const state = order.indexOf(step) > order.indexOf(k) ? 'done' : step === k || (step === 'intro' && k === 'predict') ? 'now' : '';
          return <li key={k} className={state}><span>{i + 1}</span><Bi t={[{ en: 'Predict', vi: 'Dự đoán' }, { en: 'Observe', vi: 'Quan sát' }, { en: 'Explain', vi: 'Giải thích' }][i]} inline /></li>;
        })}
      </ol>

      <div className="poe-situation"><Bi t={poe.situation} /></div>

      {(step === 'intro' || step === 'predict') && (
        <>
          <p className="poe-q"><b><Bi t={poe.predict.q} /></b></p>
          <Choice q={poe.predict} value={pre} onPick={(i) => { setPre(i); setStep('predict'); }} />
          <Confidence value={preConf} onChange={setPreConf} />
          <label className="field"><span><Bi t={{ en: 'Why do you think so? (optional)', vi: 'Vì sao em nghĩ vậy? (không bắt buộc)' }} /></span>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t({ en: 'Because…', vi: 'Vì…' })} />
          </label>
          <button type="button" className="btn primary wide" onClick={startObserve}><Bi t={{ en: 'Lock my prediction → Observe', vi: 'Chốt dự đoán → Quan sát' }} inline /></button>
          <p className="muted small"><Bi t={{ en: 'After locking, you cannot change your prediction.', vi: 'Sau khi chốt, em không sửa được dự đoán.' }} /></p>
        </>
      )}

      {step === 'observe' && (
        <>
          <div className="poe-observe">👀 <Bi t={poe.observe} /></div>
          <p className="muted small"><Bi t={{ en: `The simulation has been set up for you. Runs so far: ${runs()}`, vi: `Mô phỏng đã được đặt sẵn thông số. Số lần em đã chạy: ${runs()}` }} /></p>
          <div className="row">
            <button type="button" className="btn" onClick={showControls}><Bi t={{ en: 'Open controls', vi: 'Mở bảng điều chỉnh' }} inline /></button>
            <button type="button" className="btn primary" disabled={runs() < 1 && !sim.static} onClick={() => { track('poe_observed', sim.id, { runs: runs() }); setStep('explain'); }}>
              <Bi t={{ en: "I've observed → Explain", vi: 'Đã quan sát xong → Giải thích' }} inline />
            </button>
          </div>
          {runs() < 1 && !sim.static && <p className="muted small"><Bi t={{ en: 'Press the Run button under the picture at least once.', vi: 'Em hãy bấm nút chạy dưới hình ít nhất một lần.' }} /></p>}
        </>
      )}

      {step === 'explain' && (
        <>
          <p className="muted small"><Bi t={{ en: 'Your prediction:', vi: 'Dự đoán của em:' }} inline /> <b><Bi t={poe.predict.options[pre!]} inline /></b></p>
          <p className="poe-q"><b><Bi t={{ en: 'After observing, answer again:', vi: 'Sau khi quan sát, em hãy trả lời lại:' }} /></b> <Bi t={poe.predict.q} /></p>
          <Choice q={poe.predict} value={post} onPick={setPost} />
          <Confidence value={postConf} onChange={setPostConf} />
          <label className="field"><span><Bi t={{ en: 'Explain what you saw and why it happens (Vietnamese or English)', vi: 'Giải thích điều em quan sát được và vì sao (tiếng Việt hoặc tiếng Anh)' }} /></span>
            <textarea rows={4} value={expl} onChange={(e) => setExpl(e.target.value)} />
          </label>
          <p className="poe-q"><b><Bi t={{ en: 'New situation:', vi: 'Tình huống mới:' }} /></b> <Bi t={poe.transfer.q} /></p>
          <Choice q={poe.transfer} value={transfer} onPick={setTransfer} />
          <button type="button" className="btn primary wide" disabled={saving} onClick={submit}><Bi t={{ en: 'Submit', vi: 'Nộp bài' }} inline /></button>
        </>
      )}

      {step === 'done' && (
        <div className="poe-done">
          {alreadyDone && pre === null ? (
            <p>✅ <Bi t={{ en: 'You have already completed this challenge.', vi: 'Em đã hoàn thành thử thách này.' }} /></p>
          ) : (
            <>
              <p className="poe-q"><Bi t={poe.predict.q} /></p>
              <Choice q={poe.predict} value={post} reveal />
              <p className="muted small">
                <Bi t={{ en: 'Prediction', vi: 'Dự đoán' }} inline />: {pre === poe.predict.answer ? '✓' : '✗'} · <Bi t={{ en: 'After observing', vi: 'Sau quan sát' }} inline />: {post === poe.predict.answer ? '✓' : '✗'} · <Bi t={{ en: 'New situation', vi: 'Tình huống mới' }} inline />: {transfer === poe.transfer.answer ? '✓' : '✗'}
              </p>
            </>
          )}
          <div className="poe-expl"><b><Bi t={{ en: 'Scientific explanation', vi: 'Giải thích khoa học' }} /></b><Bi t={poe.explanation} /></div>
        </div>
      )}
      {err && <p className="form-err">{err}</p>}
    </div>
  );
}
