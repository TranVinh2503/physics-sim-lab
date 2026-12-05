/* Giáo viên / quản trị: danh sách lớp, chi tiết lớp kèm tiến độ, tài khoản. */
import type { User } from '@prisma/client';
import { db } from '../lib/db';
import { classForStaff } from '../middleware/auth';

export const listClasses = (u: Pick<User, 'id' | 'role'>) =>
  db.classroom.findMany({
    where: u.role === 'ADMIN' ? {} : { teacherId: u.id },
    include: { _count: { select: { students: true } }, teacher: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
export type ClassList = Awaited<ReturnType<typeof listClasses>>;

/** Lớp + danh sách học sinh kèm tiến độ (bài đã nộp, số thao tác). */
export async function classDetail(id: string, u: Pick<User, 'id' | 'role'>) {
  const classroom = await classForStaff(id, u);
  const students = await db.student.findMany({
    where: { classroomId: id }, orderBy: { code: 'asc' },
    include: { tests: { select: { phase: true } }, surveys: { select: { surveyId: true } }, poe: { select: { simId: true } }, _count: { select: { events: true } } },
  });
  return { classroom, students };
}
export type ClassDetail = Awaited<ReturnType<typeof classDetail>>;

/** Tài khoản (không bao giờ trả mật khẩu). */
export const listUsers = () =>
  db.user.findMany({ select: { id: true, email: true, name: true, role: true, subject: true }, orderBy: [{ role: 'asc' }, { name: 'asc' }] });
export type UserList = Awaited<ReturnType<typeof listUsers>>;

/** Người dùng hiện tại, dạng an toàn để gửi xuống frontend. */
export const publicUser = (u: User) => ({ id: u.id, name: u.name, email: u.email, role: u.role, subject: u.subject });
export type PublicUser = ReturnType<typeof publicUser>;
