/* Phiên đăng nhập: JWT ký HS256 lưu trong cookie httpOnly.
   Giáo viên đăng nhập bằng email + mật khẩu; học sinh chỉ cần mã do giáo viên cấp (không lưu họ tên). */
import type { Response } from 'express';
import { SignJWT, jwtVerify } from 'jose';
import { config } from '../config';

export type Role = 'ADMIN' | 'TEACHER' | 'REVIEWER';
export type Session =
  | { kind: 'student'; id: string; code: string; classroomId: string }
  | { kind: 'staff'; id: string; role: Role; name: string };

export const COOKIE = 'bpl_session';

export async function startSession(res: Response, s: Session, days: number) {
  const token = await new SignJWT(s as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(config.authSecret);
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: config.secureCookie, path: '/', maxAge: days * 86400_000 });
}

export const endSession = (res: Response) => res.clearCookie(COOKIE, { path: '/' });

export async function readSession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    return (await jwtVerify(token, config.authSecret)).payload as unknown as Session;
  } catch {
    return null;
  }
}
