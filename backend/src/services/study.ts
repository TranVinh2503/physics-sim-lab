/* Học sinh: trạng thái các bước thực nghiệm và đề kiểm tra (không kèm đáp án). */
import type { Classroom, Phase, Student } from '@prisma/client';
import { FORMS, PHASES, shuffleFor } from '@bpl/shared/content/assessment';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';

type StudentWithClass = Student & { classroom: Classroom };

/** Những gì học sinh đã nộp + cài đặt lớp (bước nào đang mở). */
export async function studyState(st: StudentWithClass) {
  const [tests, surveys, poe] = await Promise.all([
    db.testAttempt.findMany({ where: { studentId: st.id }, select: { phase: true } }),
    db.surveyResponse.findMany({ where: { studentId: st.id }, select: { surveyId: true } }),
    db.poeResponse.findMany({ where: { studentId: st.id }, select: { simId: true } }),
  ]);
  const { teacherId: _t, ...classroom } = st.classroom; // eslint-disable-line @typescript-eslint/no-unused-vars
  return {
    student: { id: st.id, code: st.code, consent: st.consent },
    classroom,
    done: { tests: tests.map((t) => t.phase), surveys: surveys.map((s) => s.surveyId), poe: poe.map((p) => p.simId) },
  };
}
export type StudyState = Awaited<ReturnType<typeof studyState>>;

export const parsePhase = (s: string) => {
  const p = s.toUpperCase() as Phase;
  if (!['PRE', 'POST', 'DELAYED'].includes(p)) throw new HttpError(404, 'Giai đoạn không hợp lệ');
  return p;
};
export const isOpen = (c: Classroom, p: Phase) => (p === 'PRE' ? c.openPre : p === 'POST' ? c.openPost : c.openDelayed);
export const formOf = (c: Classroom, p: Phase) => (p === 'PRE' ? c.formPre : p === 'POST' ? c.formPost : c.formDelayed);

/** Đề kiểm tra cho học sinh: xáo trộn theo mã, BỎ đáp án trước khi gửi xuống trình duyệt. */
export async function testPaper(st: StudentWithClass, phase: Phase) {
  if (!st.consent) throw new HttpError(403, 'Em chưa xác nhận tham gia.');
  if (!isOpen(st.classroom, phase)) throw new HttpError(403, 'Giáo viên chưa mở bài kiểm tra này.');
  const done = await db.testAttempt.findUnique({ where: { studentId_phase: { studentId: st.id, phase } }, select: { id: true } });
  if (done) throw new HttpError(409, 'Em đã nộp bài này rồi.');
  const items = shuffleFor(st.code + phase, FORMS[formOf(st.classroom, phase)]).map(({ answer: _a, ...rest }) => rest); // eslint-disable-line @typescript-eslint/no-unused-vars
  return { phase, title: PHASES[phase], items };
}
export type TestPaper = Awaited<ReturnType<typeof testPaper>>;
