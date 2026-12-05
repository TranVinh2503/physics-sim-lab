/* Middleware xác thực: đọc phiên từ cookie, yêu cầu học sinh hoặc giáo viên với vai trò phù hợp. */
import type { Classroom, Student, User } from '@prisma/client';
import type { RequestHandler } from 'express';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';
import { COOKIE, readSession, type Role, type Session } from '../lib/session';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { auth: Session | null }
    interface Locals { student: Student & { classroom: Classroom }; user: User }
  }
}

export const loadSession: RequestHandler = async (req, _res, next) => {
  req.auth = await readSession(req.cookies?.[COOKIE]);
  next();
};

/** Học sinh đang đăng nhập (kiểm tra mã vẫn còn trong CSDL) → res.locals.student. */
export const requireStudent: RequestHandler = async (req, res, next) => {
  const s = req.auth;
  const st = s?.kind === 'student' ? await db.student.findUnique({ where: { id: s.id }, include: { classroom: true } }) : null;
  if (!st) throw new HttpError(401, 'Chưa đăng nhập');
  res.locals.student = st;
  next();
};

/** Giáo viên / quản trị / người thẩm định có một trong các vai trò → res.locals.user. */
export const requireStaff = (roles: Role[] = ['ADMIN', 'TEACHER']): RequestHandler => async (req, res, next) => {
  const s = req.auth;
  const u = s?.kind === 'staff' ? await db.user.findUnique({ where: { id: s.id } }) : null;
  if (!u) throw new HttpError(401, 'Chưa đăng nhập');
  if (!roles.includes(u.role)) throw new HttpError(403, 'Không có quyền');
  res.locals.user = u;
  next();
};

/** Giáo viên chỉ xem lớp của mình; quản trị xem mọi lớp. */
export async function classForStaff(classId: string, user: Pick<User, 'id' | 'role'>) {
  const c = await db.classroom.findUnique({ where: { id: classId } });
  if (!c || (user.role !== 'ADMIN' && c.teacherId !== user.id)) throw new HttpError(404, 'Không tìm thấy lớp');
  return c;
}
