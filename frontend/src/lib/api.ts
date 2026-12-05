/* Gọi backend từ các trang chạy trên máy chủ Next.js (server component).
   Cookie đăng nhập của người dùng được chuyển tiếp nguyên vẹn sang backend.
   Component phía trình duyệt thì gọi thẳng /api/... (Next.js chuyển tiếp sang backend, xem next.config.ts). */
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import type { PublicUser } from '@backend/services/teacher';
import type { Session, Role } from '@backend/lib/session';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

/** Kiểu dữ liệu sau khi đi qua JSON: Date thành chuỗi. */
export type Jsonify<T> = T extends Date ? string
  : T extends (infer U)[] ? Jsonify<U>[]
  : T extends object ? { [K in keyof T]: Jsonify<T[K]> }
  : T;

/** Backend mã hoá NaN/Infinity thành { $num: "NaN" } (JSON không có NaN); giải mã lại ở đây. */
const revive = (_k: string, v: unknown) =>
  v && typeof v === 'object' && '$num' in v && Object.keys(v).length === 1 ? Number((v as { $num: string }).$num) : v;

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string): Promise<T> {
  const r = await fetch(`${BACKEND_URL}/api${path}`, { headers: { cookie: (await cookies()).toString() }, cache: 'no-store' });
  const text = await r.text();
  const data = text ? JSON.parse(text, revive) : null;
  if (!r.ok) throw new ApiError(r.status, data?.error || r.statusText);
  return data as T;
}

/** Như api() nhưng đổi lỗi thành điều hướng của trang: 401 → đăng nhập, 404 → không tìm thấy, lỗi khác → `otherwise`. */
export async function load<T>(path: string, opts: { login?: string; otherwise?: string } = {}): Promise<T> {
  try {
    return await api<T>(path);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    if (e.status === 401) redirect(opts.login ?? '/login');
    if (e.status === 404) notFound();
    if (opts.otherwise) redirect(opts.otherwise);
    throw e;
  }
}

/* ---------- người đang đăng nhập ---------- */
export type Me = { session: Session | null; user: PublicUser | null };

/** Gọi một lần cho mỗi lượt tải trang (header, layout và trang dùng chung). */
export const getMe = cache(async (): Promise<Me> => {
  try {
    return await api<Me>('/auth/me');
  } catch (e) {
    if (e instanceof ApiError) throw e;
    return { session: null, user: null }; // backend chưa chạy: vẫn xem được mô phỏng
  }
});

/** Trang giáo viên/thẩm định: chưa đăng nhập → trang đăng nhập; sai vai trò → về trang phù hợp. */
export async function requireStaff(roles: Role[] = ['ADMIN', 'TEACHER']) {
  const { user } = await getMe();
  if (!user) redirect('/login?as=teacher');
  if (!roles.includes(user.role)) redirect(user.role === 'REVIEWER' ? '/review' : '/teacher');
  return user;
}
