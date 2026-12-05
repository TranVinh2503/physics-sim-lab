import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMe } from '@/lib/api';
import LoginForms from '@/components/auth/LoginForms';
export const metadata: Metadata = { title: 'Đăng nhập' };

export default async function Login({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const s = (await getMe()).session;
  if (s?.kind === 'student') redirect('/study');
  if (s?.kind === 'staff') redirect(s.role === 'REVIEWER' ? '/review' : '/teacher');
  return <main className="wrap narrow"><LoginForms teacher={(await searchParams).as === 'teacher'} /></main>;
}
