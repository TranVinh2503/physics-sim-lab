'use client';
import { useState } from 'react';
import { LIKERT, type Survey } from '@bpl/shared/content/surveys';
import { postJSON } from '@/lib/browser';

export default function SurveyForm({ survey, next }: { survey: Survey; next: string }) {
  const [ans, setAns] = useState<Record<string, number | string>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setErr('');
    const r = await postJSON(`/api/surveys/${survey.id}`, { answers: ans });
    if (r.ok) window.location.href = next;
    else { setErr(r.data.error || 'Không gửi được'); setBusy(false); }
  };
  return (
    <div>
      <div className="likert-head"><span /> {LIKERT.map((l, i) => <span key={i}>{i + 1}<small>{l}</small></span>)}</div>
      {survey.likert.map((it, i) => (
        <div className="likert-row" key={it.id}>
          <span className="lk-text">{i + 1}. {it.text}</span>
          {LIKERT.map((l, v) => (
            <label key={v} title={l} className={ans[it.id] === v + 1 ? 'on' : ''}>
              <input type="radio" name={it.id} checked={ans[it.id] === v + 1} onChange={() => setAns((a) => ({ ...a, [it.id]: v + 1 }))} />
              <span>{v + 1}</span>
            </label>
          ))}
        </div>
      ))}
      {survey.open.map((o) => (
        <label className="field" key={o.id}><span>{o.text}</span>
          <textarea rows={3} value={(ans[o.id] as string) || ''} onChange={(e) => setAns((a) => ({ ...a, [o.id]: e.target.value }))} /></label>
      ))}
      <div className="submit-bar"><span>{survey.likert.filter((i) => typeof ans[i.id] === 'number').length}/{survey.likert.length} câu</span>
        <button className="btn primary" disabled={busy} onClick={submit}>Gửi phiếu</button></div>
      {err && <p className="form-err">{err}</p>}
    </div>
  );
}
