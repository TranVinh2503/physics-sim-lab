/* Tổng hợp dữ liệu thực nghiệm của một lớp: điểm trước–sau, POE, khảo sát, nhật ký học tập.
   Chỉ tính học sinh đã đồng ý tham gia (consent). */
import { db } from '../lib/db';
import { FORMS, type Item } from '@bpl/shared/content/assessment';
import { SURVEYS, CONSTRUCTS } from '@bpl/shared/content/surveys';
import { simById } from '@bpl/shared/sims';
import { pairedT, wilcoxon, hakeGain, kr20, itemAnalysis, mcnemar, cronbachAlpha, susScore, mean, sd, pearson } from '@bpl/shared/stats';

export type Answers = Record<string, number>;
const pct = (a: number, b: number) => (b ? (a / b) * 100 : NaN);

export async function loadClass(classId: string) {
  return db.student.findMany({
    where: { classroomId: classId, consent: true },
    include: { tests: true, poe: true, surveys: true },
    orderBy: { code: 'asc' },
  });
}

export async function eventStats(studentIds: string[]) {
  if (!studentIds.length) return new Map<string, Record<string, number>>();
  const rows = await db.event.groupBy({ by: ['studentId', 'type'], where: { studentId: { in: studentIds } }, _count: { _all: true } });
  const sims = await db.event.groupBy({ by: ['studentId', 'simId'], where: { studentId: { in: studentIds }, type: 'sim_open', simId: { not: null } }, _count: { _all: true } });
  const langTime = await db.event.groupBy({ by: ['studentId', 'lang'], where: { studentId: { in: studentIds }, type: 'heartbeat' }, _count: { _all: true } });
  const m = new Map<string, Record<string, number>>();
  const get = (id: string) => { if (!m.has(id)) m.set(id, {}); return m.get(id)!; };
  rows.forEach((r) => { get(r.studentId)[r.type] = r._count._all; });
  sims.forEach((r) => { const o = get(r.studentId); o.simsOpened = (o.simsOpened || 0) + 1; });
  langTime.forEach((r) => { const o = get(r.studentId); o['min_' + (r.lang || 'unknown')] = (o['min_' + (r.lang || 'unknown')] || 0) + r._count._all * 0.5; });
  m.forEach((o) => {
    o.minutes = (o.heartbeat || 0) * 0.5;
    o.speak = (o.vocab_speak || 0) + (o.sentence_speak || 0) + (o.narration_speak || 0);
    o.minEnglishExposure = (o.min_en || 0) + (o.min_both || 0);
  });
  return m;
}

function correctVector(form: string, ans: Answers, section?: Item['section']) {
  return (FORMS[form] || []).filter((it) => !section || it.section === section).map((it) => (ans[it.id] === it.answer ? 1 : 0) as 0 | 1);
}

export async function analyzeClass(classId: string) {
  const students = await loadClass(classId);
  const ev = await eventStats(students.map((s) => s.id));

  /* ---------- kiểm tra trước – sau ---------- */
  const test = (s: (typeof students)[number], ph: string) => s.tests.find((t) => t.phase === ph);
  const paired = students.map((s) => ({ s, pre: test(s, 'PRE'), post: test(s, 'POST'), del: test(s, 'DELAYED') })).filter((x) => x.pre && x.post);
  const sec = (key: 'physics' | 'english' | 'total') => {
    const score = (t: NonNullable<(typeof paired)[number]['pre']>) =>
      key === 'physics' ? pct(t.physicsScore, t.physicsTotal) : key === 'english' ? pct(t.englishScore, t.englishTotal) : pct(t.physicsScore + t.englishScore, t.physicsTotal + t.englishTotal);
    const pre = paired.map((x) => score(x.pre!)), post = paired.map((x) => score(x.post!));
    return { pre, post, t: pairedT(pre, post), w: wilcoxon(pre, post), g: hakeGain(pre, post) };
  };
  const physics = sec('physics'), english = sec('english'), total = sec('total');

  // giữ lại kiến thức: sau so với ghi nhớ
  const retainedRows = students.map((s) => ({ post: test(s, 'POST'), del: test(s, 'DELAYED') })).filter((x) => x.post && x.del);
  const retention = {
    physics: pairedT(retainedRows.map((x) => pct(x.post!.physicsScore, x.post!.physicsTotal)), retainedRows.map((x) => pct(x.del!.physicsScore, x.del!.physicsTotal))),
    english: pairedT(retainedRows.map((x) => pct(x.post!.englishScore, x.post!.englishTotal)), retainedRows.map((x) => pct(x.del!.englishScore, x.del!.englishTotal))),
    n: retainedRows.length,
  };

  // phân tích câu hỏi và độ tin cậy theo từng đề, từng giai đoạn
  const reliability = ['PRE', 'POST', 'DELAYED'].map((ph) => {
    const att = students.map((s) => test(s, ph)).filter(Boolean) as NonNullable<ReturnType<typeof test>>[];
    const form = att[0]?.form;
    if (!form) return { phase: ph, form: '—', n: 0, krPhys: NaN, krEng: NaN, items: [] as { it: Item; p: number; D: number }[] };
    const same = att.filter((a) => a.form === form);
    const rows = same.map((a) => correctVector(form, a.answers as Answers));
    const ia = itemAnalysis(rows);
    return {
      phase: ph, form, n: same.length,
      krPhys: kr20(same.map((a) => correctVector(form, a.answers as Answers, 'physics'))),
      krEng: kr20(same.map((a) => correctVector(form, a.answers as Answers, 'english'))),
      items: FORMS[form].map((it, i) => ({ it, p: ia[i]?.p ?? NaN, D: ia[i]?.D ?? NaN })),
    };
  });

  // theo chủ đề (câu Vật lí), so sánh tỉ lệ đúng trước – sau trên các cặp
  const topics = [...new Set(FORMS.A.filter((i) => i.section === 'physics').map((i) => i.topic))];
  const byTopic = topics.map((tp) => {
    const rate = (ph: 'pre' | 'post') => {
      let c = 0, n = 0;
      paired.forEach((x) => { const t = x[ph]!; FORMS[t.form].forEach((it) => { if (it.topic === tp) { n++; if ((t.answers as Answers)[it.id] === it.answer) c++; } }); });
      return pct(c, n);
    };
    return { topic: tp, title: simById[tp]?.title.vi || tp, pre: rate('pre'), post: rate('post') };
  });

  /* ---------- POE ---------- */
  const poeIds = [...new Set(students.flatMap((s) => s.poe.map((p) => p.simId)))];
  const poe = poeIds.map((id) => {
    const r = students.flatMap((s) => s.poe.filter((p) => p.simId === id));
    const ww = r.filter((x) => !x.correctBefore && !x.correctAfter).length, wr = r.filter((x) => !x.correctBefore && x.correctAfter).length;
    const rw = r.filter((x) => x.correctBefore && !x.correctAfter).length, rr = r.filter((x) => x.correctBefore && x.correctAfter).length;
    return {
      simId: id, title: simById[id]?.title.vi || id, n: r.length,
      before: pct(rr + rw, r.length), after: pct(rr + wr, r.length), transfer: pct(r.filter((x) => x.transferCorrect).length, r.length),
      ww, wr, rw, rr, p: mcnemar(rw, wr), conversion: pct(wr, ww + wr),
      confBefore: mean(r.map((x) => x.predictConfidence)), confAfter: mean(r.map((x) => x.postConfidence)),
      runs: mean(r.map((x) => x.observeRuns)), seconds: mean(r.map((x) => x.observeSeconds)),
      explanations: r.map((x) => ({ correctBefore: x.correctBefore, correctAfter: x.correctAfter, text: x.explanation, reason: x.predictReason })),
    };
  });
  const poeAll = (() => {
    const r = students.flatMap((s) => s.poe);
    const wr = r.filter((x) => !x.correctBefore && x.correctAfter).length, rw = r.filter((x) => x.correctBefore && !x.correctAfter).length;
    return { n: r.length, before: pct(r.filter((x) => x.correctBefore).length, r.length), after: pct(r.filter((x) => x.correctAfter).length, r.length), transfer: pct(r.filter((x) => x.transferCorrect).length, r.length), wr, rw, ww: r.filter((x) => !x.correctBefore && !x.correctAfter).length, conversion: pct(wr, r.filter((x) => !x.correctBefore).length), p: mcnemar(rw, wr) };
  })();

  /* ---------- khảo sát ---------- */
  const sv = (s: (typeof students)[number], id: string) => s.surveys.find((x) => x.surveyId === id)?.answers as Record<string, number | string> | undefined;
  const items = SURVEYS['attitude-pre'].likert;
  const score = (a: Record<string, number | string>, id: string) => { const it = items.find((i) => i.id === id)!; const v = Number(a[id]); return it.reverse ? 6 - v : v; };
  const constructs = [...new Set(items.map((i) => i.construct))].map((c) => {
    const ids = items.filter((i) => i.construct === c).map((i) => i.id);
    const both = students.map((s) => ({ a: sv(s, 'attitude-pre'), b: sv(s, 'attitude-post') })).filter((x) => x.a && x.b);
    const pre = both.map((x) => mean(ids.map((id) => score(x.a!, id)))), post = both.map((x) => mean(ids.map((id) => score(x.b!, id))));
    const preRows = students.map((s) => sv(s, 'attitude-pre')).filter(Boolean).map((a) => ids.map((id) => score(a!, id)));
    return { construct: c, label: CONSTRUCTS[c], items: ids.length, t: pairedT(pre, post), alpha: ids.length > 1 ? cronbachAlpha(preRows) : NaN, preMean: mean(pre), postMean: mean(post) };
  });
  const exp = students.map((s) => sv(s, 'experience')).filter(Boolean) as Record<string, number | string>[];
  const sus = exp.map((a) => susScore(Array.from({ length: 10 }, (_, i) => Number(a['SUS' + (i + 1)]))));
  const product = SURVEYS.experience.likert.filter((i) => i.construct === 'product').map((it) => {
    const v = exp.map((a) => Number(a[it.id])).filter((x) => x >= 1);
    return { id: it.id, text: it.text, mean: mean(v), sd: sd(v), agree: pct(v.filter((x) => x >= 4).length, v.length) };
  });
  const openAnswers = SURVEYS.experience.open.map((o) => ({ ...o, answers: exp.map((a) => String(a[o.id] || '').trim()).filter(Boolean) }));

  /* ---------- nhật ký ---------- */
  const perStudent = students.map((s) => {
    const e = ev.get(s.id) || {};
    const pre = test(s, 'PRE'), post = test(s, 'POST');
    const gain = pre && post ? pct(post.physicsScore, post.physicsTotal) - pct(pre.physicsScore, pre.physicsTotal) : NaN;
    const gainEn = pre && post ? pct(post.englishScore, post.englishTotal) - pct(pre.englishScore, pre.englishTotal) : NaN;
    return { s, e, pre, post, gain, gainEn, poeDone: s.poe.length, poeConverted: s.poe.filter((p) => !p.correctBefore && p.correctAfter).length };
  });
  const withGain = perStudent.filter((x) => isFinite(x.gain));
  const corr = {
    runsVsGain: pearson(withGain.map((x) => x.e.sim_run || 0), withGain.map((x) => x.gain)),
    minutesVsGain: pearson(withGain.map((x) => x.e.minutes || 0), withGain.map((x) => x.gain)),
    speakVsEnglishGain: pearson(withGain.map((x) => x.e.speak || 0), withGain.map((x) => x.gainEn)),
    englishExposureVsEnglishGain: pearson(withGain.map((x) => x.e.minEnglishExposure || 0), withGain.map((x) => x.gainEn)),
  };

  return {
    n: students.length, nPaired: paired.length, physics, english, total, retention, reliability, byTopic,
    poe, poeAll, constructs, sus: { n: sus.length, mean: mean(sus), sd: sd(sus), values: sus }, product, openAnswers, perStudent, corr,
  };
}
export type Analysis = Awaited<ReturnType<typeof analyzeClass>>;
