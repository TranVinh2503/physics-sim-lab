/* Xuất dữ liệu ẩn danh ra CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt). Chỉ học sinh đã đồng ý. */
import type { User } from '@prisma/client';
import { FORMS } from '@bpl/shared/content/assessment';
import { SURVEYS } from '@bpl/shared/content/surveys';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';
import { classForStaff } from '../middleware/auth';
import { analyzeClass } from './research';

const cell = (v: unknown) => {
  if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return '';
  const s = v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (head: string[], rows: unknown[][]) => '﻿' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');

export async function exportCsv(kind: string, classId: string, u: Pick<User, 'id' | 'role'>): Promise<{ name: string; body: string }> {
  if (kind === 'reviews') {
    const rv = await db.expertReview.findMany({ include: { reviewer: { select: { name: true, subject: true } } }, orderBy: { target: 'asc' } });
    const ids = [...new Set(rv.flatMap((r) => Object.keys(r.scores as object)))].sort((a, b) => +a.slice(1) - +b.slice(1));
    return {
      name: 'reviews',
      body: csv(['reviewer', 'subject', 'target', ...ids, ...ids.map((i) => i + '_note'), 'comment', 'updatedAt'],
        rv.map((r) => [r.reviewer.name, r.reviewer.subject, r.target, ...ids.map((i) => (r.scores as Record<string, number>)[i]), ...ids.map((i) => (r.notes as Record<string, string>)[i]), r.comment, r.updatedAt])),
    };
  }

  const c = await classForStaff(classId, u);
  const name = `${c.name}-${kind}`;
  const where = { student: { classroomId: classId, consent: true } };

  if (kind === 'students') {
    const a = await analyzeClass(classId);
    const lik = SURVEYS['attitude-pre'].likert;
    return {
      name,
      body: csv(
        ['code', 'pre_form', 'pre_phys', 'pre_phys_total', 'pre_eng', 'pre_eng_total', 'post_form', 'post_phys', 'post_eng', 'gain_phys_pct', 'gain_eng_pct', 'poe_done', 'poe_wrong_to_right',
          'minutes', 'sims_opened', 'runs', 'param_changes', 'lang_switches', 'speak', 'min_english_exposure',
          ...lik.map((i) => 'pre_' + i.id), ...lik.map((i) => 'post_' + i.id), 'sus'],
        a.perStudent.map(({ s, e, pre, post, gain, gainEn, poeDone, poeConverted }) => {
          const sp = (id: string) => (s.surveys.find((x) => x.surveyId === id)?.answers || {}) as Record<string, number>;
          const ex = sp('experience');
          const sus = Array.from({ length: 10 }, (_, i) => Number(ex['SUS' + (i + 1)]));
          return [s.code, pre?.form, pre?.physicsScore, pre?.physicsTotal, pre?.englishScore, pre?.englishTotal, post?.form, post?.physicsScore, post?.englishScore, gain, gainEn, poeDone, poeConverted,
            e.minutes || 0, e.simsOpened || 0, e.sim_run || 0, e.param_change || 0, e.lang_switch || 0, e.speak || 0, e.minEnglishExposure || 0,
            ...lik.map((i) => sp('attitude-pre')[i.id]), ...lik.map((i) => sp('attitude-post')[i.id]),
            sus.every((x) => x >= 1) ? sus.reduce((t, v, i) => t + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5 : ''];
        }),
      ),
    };
  }
  if (kind === 'tests') {
    const rows = await db.testAttempt.findMany({ where, include: { student: { select: { code: true } } } });
    const out: unknown[][] = [];
    rows.forEach((t) => FORMS[t.form]?.forEach((it) => {
      const ch = (t.answers as Record<string, number>)[it.id];
      out.push([t.student.code, t.phase, t.form, it.id, it.section, it.topic, it.level, ch, it.answer, ch === it.answer ? 1 : 0, t.startedAt, t.submittedAt]);
    }));
    return { name, body: csv(['code', 'phase', 'form', 'item', 'section', 'topic', 'level', 'chosen', 'key', 'correct', 'startedAt', 'submittedAt'], out) };
  }
  if (kind === 'poe') {
    const rows = await db.poeResponse.findMany({ where, include: { student: { select: { code: true } } }, orderBy: { createdAt: 'asc' } });
    return {
      name,
      body: csv(['code', 'sim', 'predict', 'predict_conf', 'predict_reason', 'correct_before', 'post', 'post_conf', 'correct_after', 'transfer', 'transfer_correct', 'explanation', 'observe_runs', 'observe_seconds', 'lang', 'createdAt'],
        rows.map((r) => [r.student.code, r.simId, r.predictChoice, r.predictConfidence, r.predictReason, +r.correctBefore, r.postChoice, r.postConfidence, +r.correctAfter, r.transferChoice, r.transferCorrect === null ? '' : +r.transferCorrect, r.explanation, r.observeRuns, r.observeSeconds, r.lang, r.createdAt])),
    };
  }
  if (kind === 'surveys') {
    const rows = await db.surveyResponse.findMany({ where, include: { student: { select: { code: true } } } });
    const out: unknown[][] = [];
    rows.forEach((r) => Object.entries(r.answers as Record<string, unknown>).forEach(([k, v]) => {
      const it = SURVEYS[r.surveyId]?.likert.find((i) => i.id === k);
      out.push([r.student.code, r.surveyId, k, it?.construct || 'open', it?.reverse ? 1 : 0, v]);
    }));
    return { name, body: csv(['code', 'survey', 'item', 'construct', 'reverse', 'value'], out) };
  }
  if (kind === 'events') {
    const rows = await db.event.findMany({ where, include: { student: { select: { code: true } } }, orderBy: { at: 'asc' }, take: 200000 });
    return { name, body: csv(['code', 'at', 'type', 'sim', 'lang', 'data'], rows.map((e) => [e.student.code, e.at, e.type, e.simId, e.lang, e.data])) };
  }
  throw new HttpError(400, 'Loại dữ liệu không hợp lệ');
}
