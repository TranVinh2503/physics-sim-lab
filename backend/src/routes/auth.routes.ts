/* /api/auth: đăng nhập (học sinh bằng mã, giáo viên bằng email + mật khẩu), đăng xuất, người dùng hiện tại. */
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';
import { normalizeCode } from '../lib/codes';
import { HttpError, validate } from '../lib/http';
import { endSession, startSession } from '../lib/session';
import { publicUser } from '../services/teacher';

export const authRoutes = Router();

authRoutes.post('/student', async (req, res) => {
  const { code } = validate(req.body, z.object({ code: z.string().min(3).max(40) }));
  const st = await db.student.findUnique({ where: { code: normalizeCode(code) } });
  if (!st) throw new HttpError(401, 'Mã học sinh không đúng. Em kiểm tra lại phiếu mã do giáo viên phát.');
  await db.student.update({ where: { id: st.id }, data: { lastSeenAt: new Date() } });
  await startSession(res, { kind: 'student', id: st.id, code: st.code, classroomId: st.classroomId }, 120);
  res.json({ ok: true, next: '/study' });
});

authRoutes.post('/staff', async (req, res) => {
  const { email, password } = validate(req.body, z.object({ email: z.string().email(), password: z.string().min(1) }));
  const u = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) throw new HttpError(401, 'Email hoặc mật khẩu không đúng.');
  await startSession(res, { kind: 'staff', id: u.id, role: u.role, name: u.name }, 14);
  res.json({ ok: true, next: u.role === 'REVIEWER' ? '/review' : '/teacher' });
});

authRoutes.post('/logout', (_req, res) => {
  endSession(res);
  res.redirect(303, '/');
});

/** Người đang đăng nhập (null nếu chưa). Giáo viên: đọc lại từ CSDL để vai trò luôn mới nhất. */
authRoutes.get('/me', async (req, res) => {
  const s = req.auth;
  if (s?.kind !== 'staff') return void res.json({ session: s, user: null });
  const u = await db.user.findUnique({ where: { id: s.id } });
  res.json(u ? { session: { ...s, role: u.role, name: u.name }, user: publicUser(u) } : { session: null, user: null });
});
