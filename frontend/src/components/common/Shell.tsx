import Link from 'next/link';
import Image from 'next/image';
import { getMe } from '@/lib/api';
import { LangSwitch } from './Lang';
import { B } from './Bi';

export async function Header() {
  const s = (await getMe()).session;
  return (
    <header className="top">
      <Link className="brand" href="/">
        <Image className="school-logo" src="/logo-mong-duong.png" alt="Logo Trường THPT Mông Dương" width={38} height={50} priority />
        <span className="brand-text">
          <span className="bi brand-title"><span className="l-en" lang="en">Natural Science Simulations</span><span className="l-vi" lang="vi">Khoa học tự nhiên mô phỏng</span></span>
          <span className="bi brand-school"><span className="l-en" lang="en">Mong Duong High School · Quang Ninh</span><span className="l-vi" lang="vi">Trường THPT Mông Dương · Quảng Ninh</span></span>
        </span>
      </Link>
      <nav>
        <Link href="/simulations"><B en="Physics" vi="Vật lí" /></Link>
        <Link href="/sinh-hoc"><B en="Biology" vi="Sinh học" /></Link>
        <Link href="/glossary"><B en="Glossary" vi="Từ vựng" /></Link>
        {s?.kind === 'student' && <Link href="/study" className="nav-study"><B en="My study" vi="Bài thực nghiệm" /></Link>}
        {s?.kind === 'staff' && s.role !== 'REVIEWER' && <Link href="/teacher"><B en="Teacher" vi="Giáo viên" /></Link>}
        {s?.kind === 'staff' && <Link href="/review"><B en="Review" vi="Thẩm định" /></Link>}
      </nav>
      <LangSwitch />
      <div className="who">
        {s ? (
          <form action="/api/auth/logout" method="post">
            <span className="who-name">{s.kind === 'student' ? `🎓 ${s.code}` : `👤 ${s.name}`}</span>
            <button className="linkbtn" type="submit"><B en="Sign out" vi="Thoát" /></button>
          </form>
        ) : (
          <Link className="btn small" href="/login"><B en="Sign in" vi="Đăng nhập" /></Link>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="foot-inner">
        <div className="foot-school">
          <Image src="/logo-mong-duong.png" alt="" width={58} height={77} />
          <div><b>TRƯỜNG THPT MÔNG DƯƠNG</b><span>Sở Giáo dục và Đào tạo tỉnh Quảng Ninh</span></div>
        </div>
        <div className="foot-col">
          <h4><B en="Contact" vi="Liên hệ" /></h4>
          <p>📍 Tổ 7, khu 2, phường Mông Dương, tỉnh Quảng Ninh</p>
          <p>☎ <a href="tel:02033868194">0203 3868 194</a></p>
          <p>✉ <a href="mailto:c3mongduong.quangninh@moet.edu.vn">c3mongduong.quangninh@moet.edu.vn</a></p>
          <p>🌐 <a href="https://c3mongduong.edu.vn" target="_blank" rel="noopener">c3mongduong.edu.vn</a></p>
        </div>
        <div className="foot-col">
          <h4><B en="About" vi="Giới thiệu" /></h4>
          <p><B inline={false} en="Interactive bilingual simulations for natural science – Physics and Biology (Ket noi tri thuc textbooks): a science project of Mong Duong High School." vi="Hệ thống mô phỏng Khoa học tự nhiên (Vật lí, Sinh học) song ngữ, bám sách Kết nối tri thức – sản phẩm đề tài khoa học kĩ thuật của nhà trường." /></p>
          <p><Link href="/verify"><B en="Accuracy checks of the simulations →" vi="Bảng kiểm chứng độ chính xác mô phỏng →" /></Link></p>
        </div>
      </div>
      <div className="foot-bottom">© 2026 Trường THPT Mông Dương – Quảng Ninh</div>
    </footer>
  );
}
