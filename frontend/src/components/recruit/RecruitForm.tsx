'use client';
/* Phiếu khảo sát việc học Vật lí + đăng kí tham gia thực nghiệm (link công khai gửi học sinh). */
import { useState } from 'react';
import {
  CONTACT_NOTE, FREQ, JOIN_INTRO, JOIN_OPTIONS, JOIN_SESSIONS, RECRUIT_SECTIONS, checkRecruit,
  type JoinChoice, type RecruitAnswers, type RecruitItem,
} from '@bpl/shared/content/recruit';
import { postJSON } from '@/lib/browser';

function Item({ it, n, value, set }: { it: RecruitItem; n: number; value: string | string[] | undefined; set: (v: string | string[]) => void }) {
  const head = <div className="rq-q"><span className="rq-n">{n}</span>{it.q}{it.required ? <span className="rq-req"> *</span> : null}</div>;
  if (it.type === 'text') {
    return <div className="rq">{head}<textarea rows={3} maxLength={1000} placeholder={it.hint} value={(value as string) || ''} onChange={(e) => set(e.target.value)} /></div>;
  }
  if (it.type === 'multi') {
    const arr = (value as string[]) || [];
    const full = !!it.max && arr.length >= it.max;
    return (
      <div className="rq">{head}
        <div className="rq-opts">{it.options.map((o) => {
          const on = arr.includes(o);
          return (
            <label key={o} className={'rq-opt' + (on ? ' on' : '') + (!on && full ? ' off' : '')}>
              <input type="checkbox" checked={on} disabled={!on && full} onChange={() => set(on ? arr.filter((x) => x !== o) : [...arr, o])} />{o}
            </label>
          );
        })}</div>
        {it.max && <p className="rq-hint">Đã chọn {arr.length}/{it.max}</p>}
      </div>
    );
  }
  const opts = it.type === 'freq' ? FREQ : it.options;
  return (
    <div className="rq">{head}
      <div className={'rq-opts' + (it.type === 'freq' ? ' freq' : '')}>{opts.map((o) => (
        <label key={o} className={'rq-opt' + (value === o ? ' on' : '')}>
          <input type="radio" name={it.id} checked={value === o} onChange={() => set(o)} />{o}
        </label>
      ))}</div>
    </div>
  );
}

export function RecruitForm() {
  const [answers, setAnswers] = useState<RecruitAnswers>({});
  const [join, setJoin] = useState<JoinChoice | ''>('');
  const [contact, setContact] = useState({ fullName: '', className: '', phone: '', email: '', sessions: [] as string[], parentInformed: false });
  const [website, setWebsite] = useState(''); // ô bẫy chống máy tự điền (người thật không thấy)
  const [errors, setErrors] = useState<string[]>([]);
  const [state, setState] = useState<'edit' | 'sending' | 'done'>('edit');
  const wantsContact = join === 'yes' || join === 'maybe';

  const submit = async () => {
    const payload = { answers, join: join as JoinChoice, contact: wantsContact ? contact : undefined };
    const { errors: errs } = checkRecruit(payload);
    setErrors(errs);
    if (errs.length) { document.getElementById('rq-errors')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    setState('sending');
    const r = await postJSON('/api/khao-sat', { ...payload, website });
    if (r.ok) { setState('done'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else { setErrors([r.data.error || 'Gửi phiếu không thành công, em thử lại nhé.']); setState('edit'); }
  };

  if (state === 'done') {
    return (
      <div className="rq-done">
        <div className="rq-done-ic">✓</div>
        <h2>Cảm ơn em đã hoàn thành phiếu!</h2>
        <p>{wantsContact ? 'Giáo viên sẽ liên hệ với em qua số điện thoại đã đăng kí để sắp xếp lịch.' : 'Câu trả lời của em đã được ghi nhận.'}</p>
      </div>
    );
  }

  let n = 0;
  return (
    <div className="rq-form">
      {RECRUIT_SECTIONS.map((s) => (
        <section key={s.title} className="rq-sec">
          <h2>{s.title}</h2>
          {s.intro && <p className="rq-intro">{s.intro}</p>}
          {s.items.map((it) => <Item key={it.id} it={it} n={++n} value={answers[it.id]} set={(v) => setAnswers({ ...answers, [it.id]: v })} />)}
        </section>
      ))}

      <section className="rq-sec rq-join">
        <h2>Phần 5. Đăng kí tham gia học thử</h2>
        <p className="rq-intro">{JOIN_INTRO}</p>
        <div className="rq">
          <div className="rq-q"><span className="rq-n">{++n}</span>Em có muốn tham gia đợt học thử này không?<span className="rq-req"> *</span></div>
          <div className="rq-opts">{JOIN_OPTIONS.map((o) => (
            <label key={o.value} className={'rq-opt' + (join === o.value ? ' on' : '')}>
              <input type="radio" name="join" checked={join === o.value} onChange={() => setJoin(o.value)} />{o.label}
            </label>
          ))}</div>
        </div>
        {wantsContact && (
          <div className="rq-contact">
            <p className="rq-note">🔒 {CONTACT_NOTE}</p>
            <div className="rq-grid">
              <label className="field">Họ và tên *<input value={contact.fullName} onChange={(e) => setContact({ ...contact, fullName: e.target.value })} autoComplete="name" placeholder="Nguyễn Văn An" /></label>
              <label className="field">Lớp *<input value={contact.className} onChange={(e) => setContact({ ...contact, className: e.target.value })} placeholder="10A1" /></label>
              <label className="field">Số điện thoại *<input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="0912 345 678" /></label>
              <label className="field">Email (không bắt buộc)<input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} inputMode="email" autoComplete="email" /></label>
            </div>
            <div className="rq">
              <div className="rq-q">Em có thể tham gia vào buổi nào? (chọn nhiều)</div>
              <div className="rq-opts">{JOIN_SESSIONS.map((o) => {
                const on = contact.sessions.includes(o);
                return <label key={o} className={'rq-opt' + (on ? ' on' : '')}><input type="checkbox" checked={on} onChange={() => setContact({ ...contact, sessions: on ? contact.sessions.filter((x) => x !== o) : [...contact.sessions, o] })} />{o}</label>;
              })}</div>
            </div>
            <label className="rq-check"><input type="checkbox" checked={contact.parentInformed} onChange={(e) => setContact({ ...contact, parentInformed: e.target.checked })} /> Em đã báo (hoặc sẽ báo) cho phụ huynh biết việc tham gia. *</label>
          </div>
        )}
      </section>

      <input className="rq-trap" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden="true" />
      {errors.length > 0 && (
        <div id="rq-errors" className="rq-errors" role="alert">
          <b>Em kiểm tra lại giúp:</b>
          <ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      <button type="button" className="btn primary big rq-submit" disabled={state === 'sending'} onClick={submit}>{state === 'sending' ? 'Đang gửi…' : 'Gửi phiếu'}</button>
    </div>
  );
}
