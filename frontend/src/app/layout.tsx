import type { Metadata, Viewport } from 'next';
import 'katex/dist/katex.min.css';
import '@/styles/globals.css';
import { LangProvider } from '@/components/common/Lang';
import { Header, Footer } from '@/components/common/Shell';
import { getMe } from '@/lib/api';

export const metadata: Metadata = {
  title: { default: 'Vật lí Song ngữ · Trường THPT Mông Dương', template: '%s · Vật lí Song ngữ' },
  description: 'Học Vật lí 10–12 qua mô phỏng 3D tương tác song ngữ Việt – Anh, bám sách Kết nối tri thức.',
  icons: { icon: '/favicon.png' },
};
export const viewport: Viewport = { themeColor: '#2f7bc8' };

// Đặt chế độ ngôn ngữ trước khi vẽ trang để không bị nháy.
const boot = `try{var l=JSON.parse(localStorage.getItem('bpl.lang')||'"both"');document.documentElement.dataset.lang=l||'both'}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = (await getMe()).session;
  return (
    <html lang="vi" data-lang="both" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>
        <LangProvider student={s?.kind === 'student'}>
          <Header />
          {children}
          <Footer />
        </LangProvider>
      </body>
    </html>
  );
}
