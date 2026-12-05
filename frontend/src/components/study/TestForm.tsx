'use client';
import { useMemo, useState } from 'react';
import { postJSON } from '@/lib/browser';

type It = { id: string; section: 'physics' | 'english'; q: string; options: string[] };

export default function TestForm({ phase, items }: { phase: string; items: It[] }) {
  const startedAt = useMemo(() => new Date().toISOString(), []);
  const [ans, setAns] = useState<Record<string, number>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const left = items.length - Object.keys(ans).length;
  const submit = async () => {
    if (left > 0 && !confirm(`Em còn ${left} câu chưa trả lời. Vẫn nộp bài?`)) return;
    setBusy(true);
    const r = await postJSON(`/api/tests/${phase}`, { answers: ans, startedAt });
    if (r.ok) window.location.href = '/study';
    else { setErr(r.data.error || 'Không nộp được bài'); setBusy(false); }
  };
  let shownEnglish = false;
  return (
    <div>
      <h2 className="sec-h">Phần 1. Vật lí</h2>
      {items.map((it, i) => {
        const header = it.section === 'english' && !shownEnglish ? ((shownEnglish = true), <h2 className="sec-h" key={'h' + it.id}>Phần 2. Tiếng Anh Vật lí (Physics English)</h2>) : null;
        return (
          <div key={it.id}>
            {header}
            <div className="q">
              <div className="q-text"><span className="q-num">{i + 1}</span><span lang={it.section === 'english' ? 'en' : 'vi'}>{it.q}</span></div>
              <div className="q-opts">
                {it.options.map((o, oi) => (
                  <button key={oi} type="button" className={ans[it.id] === oi ? 'picked' : ''} onClick={() => setAns((a) => ({ ...a, [it.id]: oi }))}>
                    <b>{'ABCD'[oi]}.</b> {o}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div className="submit-bar">
        <span>{left ? `Còn ${left} câu chưa trả lời` : 'Đã trả lời hết các câu'}</span>
        <button className="btn primary" disabled={busy} onClick={submit}>Nộp bài</button>
      </div>
      {err && <p className="form-err">{err}</p>}
    </div>
  );
}
