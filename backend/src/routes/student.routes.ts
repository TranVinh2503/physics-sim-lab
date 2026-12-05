/* Học sinh: trạng thái các bước, đồng ý tham gia, nhật ký thao tác, câu hỏi, POE, bài kiểm tra, khảo sát. */
import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { FORMS, grade } from '@bpl/shared/content/assessment';
import { SURVEYS } from '@bpl/shared/content/surveys';
import { simById } from '@bpl/shared/sims';
import { db } from '../lib/db';
import { HttpError, validate } from '../lib/http';
import { requireStudent } from '../middleware/auth';
import { formOf, isOpen, parsePhase, studyState, testPaper } from '../services/study';

export const studentRoutes = Router();

/* ---------- đọc ---------- */
studentRoutes.get('/study/state', requireStudent, async (_req, res) => {
  res.json(await studyState(res.locals.student));
});

studentRoutes.get('/tests/:phase', requireStudent, async (req, res) => {
  res.json(await testPaper(res.locals.student, parsePhase(String(req.params.phase))));
});

/* ---------- ghi ---------- */
studentRoutes.post('/consent', requireStudent, async (req, res) => {
  const { consent } = validate(req.body, z.object({ consent: z.boolean() }));
  await db.student.update({ where: { id: res.locals.student.id }, data: { consent, consentAt: new Date() } });
  res.json({ ok: true });
});

const Ev = z.object({
  type: z.string().max(40), simId: z.string().max(40).optional().nullable(),
  data: z.record(z.unknown()).optional().nullable(), lang: z.string().max(8).optional().nullable(), at: z.string().datetime().optional(),
});

/** Nhận lô sự kiện học tập. Chỉ ghi khi người gửi là học sinh đã đăng nhập (khách bị bỏ qua, không báo lỗi). */
studentRoutes.post('/events', async (req, res) => {
  const s = req.auth;
  if (s?.kind !== 'student') return void res.json({ ok: true, stored: 0 });
  const { events } = validate(req.body, z.object({ events: z.array(Ev).max(200) }));
  const now = Date.now();
  const rows = events.map((e) => {
    const at = e.at ? new Date(e.at) : new Date();
    return {
      studentId: s.id, type: e.type, simId: e.simId ?? null, lang: e.lang ?? null,
      data: (e.data ?? undefined) as Prisma.InputJsonValue | undefined,
      at: Math.abs(at.getTime() - now) < 86400000 ? at : new Date(), // chặn đồng hồ máy sai lệch quá 1 ngày
    };
  });
  if (rows.length) {
    await db.event.createMany({ data: rows });
    await db.student.update({ where: { id: s.id }, data: { lastSeenAt: new Date() } }).catch(() => {});
  }
  res.json({ ok: true, stored: rows.length });
});

studentRoutes.post('/quiz', requireStudent, async (req, res) => {
  const d = validate(req.body, z.object({ simId: z.string(), answers: z.array(z.number().int().nullable()) }));
  const sim = simById[d.simId];
  if (!sim) throw new HttpError(404, 'Không có mô phỏng này');
  const score = sim.quiz.reduce((n, q, i) => n + (d.answers[i] === q.answer ? 1 : 0), 0); // chấm lại ở máy chủ
  await db.quizAttempt.create({ data: { studentId: res.locals.student.id, simId: sim.id, score, total: sim.quiz.length, answers: d.answers } });
  res.json({ ok: true, score });
});

const PoeBody = z.object({
  simId: z.string(), predictChoice: z.number().int().min(0), predictConfidence: z.number().int().min(1).max(5),
  predictReason: z.string().max(2000).nullable().optional(), postChoice: z.number().int().min(0), postConfidence: z.number().int().min(1).max(5),
  explanation: z.string().min(1).max(4000), transferChoice: z.number().int().min(0),
  observeRuns: z.number().int().min(0).max(10000), observeSeconds: z.number().int().min(0).max(86400), lang: z.string().max(8).optional(),
});

studentRoutes.post('/poe', requireStudent, async (req, res) => {
  const d = validate(req.body, PoeBody);
  const studentId = res.locals.student.id;
  const poe = simById[d.simId]?.poe;
  if (!poe) throw new HttpError(404, 'Mô phỏng này không có nhiệm vụ POE');
  const exists = await db.poeResponse.findUnique({ where: { studentId_simId: { studentId, simId: d.simId } } });
  if (exists) throw new HttpError(409, 'Em đã nộp thử thách này rồi.'); // chỉ tính lần làm đầu tiên
  await db.poeResponse.create({
    data: {
      studentId, simId: d.simId, predictChoice: d.predictChoice, predictConfidence: d.predictConfidence, predictReason: d.predictReason ?? null,
      postChoice: d.postChoice, postConfidence: d.postConfidence, explanation: d.explanation, transferChoice: d.transferChoice,
      correctBefore: d.predictChoice === poe.predict.answer, correctAfter: d.postChoice === poe.predict.answer,
      transferCorrect: d.transferChoice === poe.transfer.answer, observeRuns: d.observeRuns, observeSeconds: d.observeSeconds, lang: d.lang ?? null,
    },
  });
  res.json({ ok: true });
});

studentRoutes.post('/tests/:phase', requireStudent, async (req, res) => {
  const phase = parsePhase(String(req.params.phase));
  const st = res.locals.student;
  if (!isOpen(st.classroom, phase)) throw new HttpError(403, 'Giáo viên chưa mở bài kiểm tra này.');
  const form = formOf(st.classroom, phase);
  if (!FORMS[form]) throw new HttpError(500, 'Đề không tồn tại');
  const d = validate(req.body, z.object({ answers: z.record(z.number().int().min(0).max(9)), startedAt: z.string().datetime() }));
  const exists = await db.testAttempt.findUnique({ where: { studentId_phase: { studentId: st.id, phase } } });
  if (exists) throw new HttpError(409, 'Em đã nộp bài này rồi.');
  const g = grade(form, d.answers);
  await db.testAttempt.create({
    data: {
      studentId: st.id, phase, form, answers: d.answers, startedAt: new Date(d.startedAt),
      physicsScore: g.physicsScore, physicsTotal: g.physicsTotal, englishScore: g.englishScore, englishTotal: g.englishTotal,
    },
  });
  res.json({ ok: true }); // không trả điểm/đáp án để tránh lộ đề
});

studentRoutes.post('/surveys/:id', requireStudent, async (req, res) => {
  const id = String(req.params.id), sv = SURVEYS[id];
  if (!sv) throw new HttpError(404, 'Không có phiếu này');
  const st = res.locals.student;
  if (id === 'attitude-pre' && !st.classroom.openPre) throw new HttpError(403, 'Giáo viên chưa mở khảo sát đầu vào.');
  if (id !== 'attitude-pre' && !st.classroom.openPost) throw new HttpError(403, 'Giáo viên chưa mở khảo sát sau.');
  const { answers } = validate(req.body, z.object({ answers: z.record(z.union([z.number().int().min(1).max(5), z.string().max(3000)])) }));
  const missing = sv.likert.filter((it) => typeof answers[it.id] !== 'number');
  if (missing.length) throw new HttpError(400, `Em còn ${missing.length} câu chưa chọn.`);
  await db.surveyResponse.upsert({
    where: { studentId_surveyId: { studentId: st.id, surveyId: id } },
    create: { studentId: st.id, surveyId: id, answers },
    update: { answers },
  });
  res.json({ ok: true });
});
