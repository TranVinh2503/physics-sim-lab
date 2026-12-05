import Link from 'next/link';
import { requireStaff } from '@/lib/api';

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const u = await requireStaff();
  return (
    <main className="wrap">
      <nav className="subnav">
        <Link href="/teacher">Lớp thực nghiệm</Link>
        <Link href="/teacher/khao-sat">Khảo sát & đăng kí</Link>
        <Link href="/teacher/reviews">Kết quả thẩm định</Link>
        <Link href="/review">Phiếu thẩm định của tôi</Link>
        <Link href="/verify">Kiểm chứng mô phỏng</Link>
        {u.role === 'ADMIN' && <Link href="/teacher/accounts">Tài khoản</Link>}
      </nav>
      {children}
    </main>
  );
}
