/* /api/admin: quản trị tạo, đặt lại mật khẩu, xoá tài khoản giáo viên / người thẩm định. */
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import type { Role } from '../lib/session';
import { db } from '../lib/db';
import { form } from '../lib/http';
import { requireStaff } from '../middleware/auth';
import { listUsers } from '../services/teacher';

export const adminRoutes = Router();
adminRoutes.use(requireStaff(['ADMIN']));

adminRoutes.get('/users', async (_req, res) => {
  res.json(await listUsers());
});

adminRoutes.post('/users', async (req, res) => {
  const u = res.locals.user;
  const f = form(req.body);
  const back = (q: string) => res.redirect(303, '/teacher/accounts?' + q);
  const del = f.str('delete');
  if (del) {
    if (del === u.id) return back('err=self');
    if (await db.classroom.count({ where: { teacherId: del } })) return back('err=hasclasses');
    await db.user.delete({ where: { id: del } });
    return back('ok=deleted');
  }
  const email = f.str('email').toLowerCase().trim();
  const name = f.str('name').trim().slice(0, 80);
  const password = f.str('password');
  const role = f.str('role', 'TEACHER') as Role;
  const subject = f.str('subject').trim().slice(0, 60) || null;
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 8 || !['ADMIN', 'TEACHER', 'REVIEWER'].includes(role)) return back('err=invalid');
  const passwordHash = await bcrypt.hash(password, 10);
  await db.user.upsert({ where: { email }, create: { email, name, passwordHash, role, subject }, update: { name, passwordHash, role, subject } });
  back('ok=saved');
});
