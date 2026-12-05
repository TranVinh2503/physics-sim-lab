import type { Metadata } from 'next';
import { B } from '@/components/common/Bi';
import Glossary from '@/components/glossary/Glossary';
export const metadata: Metadata = { title: 'Từ vựng (Glossary)' };

export default function Page() {
  return (
    <main className="wrap">
      <div className="hero small">
        <h1><B en="Physics glossary" vi="Từ điển Vật lí Anh – Việt" /></h1>
        <p><B inline={false} en="English physics terms arranged by grade, chapter and lesson, with pronunciation and example sentences. Turn on self-test mode to hide the Vietnamese meaning." vi="Thuật ngữ tiếng Anh sắp theo khối lớp, chương và bài học, có phiên âm và câu ví dụ. Bật chế độ tự kiểm tra để ẩn nghĩa tiếng Việt." /></p>
      </div>
      <Glossary />
    </main>
  );
}
