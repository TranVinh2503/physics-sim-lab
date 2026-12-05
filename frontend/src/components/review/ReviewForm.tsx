'use client';
import { useState } from 'react';
import { REVIEW_CRITERIA, REVIEW_GROUPS, REVIEW_SCALE } from '@bpl/shared/content/surveys';
import { postJSON } from '@/lib/browser';

export default function ReviewForm({ target, initial }: { target: string; initial: { scores: Record<string, number>; notes: Record<string, string>; comment: string } | null }) {
  const [scores, setScores] = useState<Record<string, number>>(initial?.scores || {});
  const [notes, setNotes] = useState<Record<string, string>>(initial?.notes || {});
  const [comment, setComment] = useState(initial?.comment || '');
  const [msg, setMsg] = useState('');
  const save = async () => {
    const r = await postJSON('/api/reviews', { target, scores, notes, comment });
    setMsg(r.ok ? '✅ Đã lưu phiếu. Cảm ơn thầy/cô!' : '⚠ ' + (r.data.error || 'Không lưu được'));
  };
  return (
    <div className="panel">
      {Object.entries(REVIEW_GROUPS).map(([g, label]) => (
        <fieldset key={g} className="review-group"><legend>{label}</legend>
          {REVIEW_CRITERIA.filter((c) => c.group === g).map((c) => (
            <div key={c.id} className="review-item">
              <div className="ri-text"><b>{c.id}.</b> {c.text}</div>
              <div className="ri-scale">{REVIEW_SCALE.map((l, i) => (
                <button key={i} type="button" title={l} aria-pressed={scores[c.id] === i + 1} onClick={() => setScores((s) => ({ ...s, [c.id]: i + 1 }))}>{i + 1}</button>
              ))}{scores[c.id] && <button type="button" className="linkbtn" onClick={() => setScores(({ [c.id]: _x, ...rest }) => rest)}>bỏ chấm</button>}</div>
              <input className="ri-note" placeholder="Nội dung cần chỉnh sửa (nếu có)" value={notes[c.id] || ''} onChange={(e) => setNotes((n) => ({ ...n, [c.id]: e.target.value }))} />
            </div>
          ))}
        </fieldset>
      ))}
      <label className="field"><span>Nhận xét chung, đề xuất</span><textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <p className="muted small">Thang điểm: {REVIEW_SCALE.join(' · ')}</p>
      <button className="btn primary" onClick={save}>Lưu phiếu thẩm định</button> <span>{msg}</span>
    </div>
  );
}
