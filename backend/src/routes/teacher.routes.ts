/* /api/teacher: lớp học, mã học sinh, kết quả phân tích, xuất CSV.
   Các thao tác ghi nhận form HTML và chuyển hướng (303) về trang của frontend. */
import { Router } from 'express';
import { FORMS } from '@bpl/shared/content/assessment';
import { simById } from '@bpl/shared/sims';
import { classPrefix, randomTail } from '../lib/codes';
import { db } from '../lib/db';
import { HttpError, form } from '../lib/http';
import { classForStaff, requireStaff } from '../middleware/auth';
import { exportCsv } from '../services/export';
import { analyzeClass } from '../services/research';
import { classDetail, listClasses } from '../services/teacher';

export const teacherRoutes = Router();
teacherRoutes.use(requireStaff());

/* ---------- đọc ---------- */
teacherRoutes.get('/classes', async (_req, res) => {
  res.json(await listClasses(res.locals.user));
});

teacherRoutes.get('/classes/:id', async (req, res) => {
  res.json(await classDetail(String(req.params.id), res.locals.user));
});

teacherRoutes.get('/classes/:id/results', async (req, res) => {
  const classroom = await classForStaff(String(req.params.id), res.locals.user);
  res.json({ classroom, analysis: await analyzeClass(classroom.id) });
});

teacherRoutes.get('/export', async (req, res) => {
  const { name, body } = await exportCsv(String(req.query.kind || 'students'), String(req.query.classId || ''), res.locals.user);
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${encodeURIComponent(name)}.csv"`, 'Cache-Control': 'no-store' });
  res.send(body);
});

/* ---------- ghi ---------- */
teacherRoutes.post('/classes', async (req, res) => {
  const f = form(req.body);
  const name = f.str('name').trim().slice(0, 40);
  const grade = Math.min(12, Math.max(6, parseInt(f.str('grade', '10'), 10) || 10));
  if (!name) throw new HttpError(400, 'Thiếu tên lớp');
  const c = await db.classroom.create({ data: { name, grade, teacherId: res.locals.user.id } });
  res.redirect(303, `/teacher/class/${c.id}`);
});

/** Cập nhật cài đặt thực nghiệm của lớp (mở/đóng từng bước, chọn đề, chọn POE), hoặc xoá lớp. */
teacherRoutes.post('/classes/:id', async (req, res) => {
  const c = await classForStaff(String(req.params.id), res.locals.user);
  const f = form(req.body);
  if (f.str('_action') === 'delete') {
    await db.classroom.delete({ where: { id: c.id } });
    return res.redirect(303, '/teacher');
  }
  const pick = (k: string, d: string) => (FORMS[f.str(k)] ? f.str(k) : d);
  const poeSims = f.all('poeSims').filter((s) => simById[s]?.poe);
  await db.classroom.update({
    where: { id: c.id },
    data: {
      name: f.str('name', c.name).trim().slice(0, 40) || c.name,
      openPre: f.str('openPre') === 'on', openLearn: f.str('openLearn') === 'on',
      openPost: f.str('openPost') === 'on', openDelayed: f.str('openDelayed') === 'on',
      formPre: pick('formPre', c.formPre), formPost: pick('formPost', c.formPost), formDelayed: pick('formDelayed', c.formDelayed),
      poeSims: poeSims.length ? poeSims : c.poeSims,
    },
  });
  res.redirect(303, `/teacher/class/${c.id}?saved=1`);
});

/** Tạo thêm N mã học sinh ẩn danh, hoặc xoá một mã (kèm toàn bộ dữ liệu của mã đó). */
teacherRoutes.post('/classes/:id/students', async (req, res) => {
  const c = await classForStaff(String(req.params.id), res.locals.user);
  const f = form(req.body);
  const del = f.str('delete');
  if (del) {
    await db.student.deleteMany({ where: { id: del, classroomId: c.id } });
    return res.redirect(303, `/teacher/class/${c.id}`);
  }
  const n = Math.min(60, Math.max(1, parseInt(f.str('count', '0'), 10) || 0));
  const prefix = classPrefix(c.name);
  let made = 0, guard = 0;
  while (made < n && guard++ < n * 10) {
    try { await db.student.create({ data: { code: `${prefix}-${randomTail(4)}`, classroomId: c.id } }); made++; } catch { /* trùng mã: thử lại */ }
  }
  res.redirect(303, `/teacher/class/${c.id}?made=${made}`);
});
