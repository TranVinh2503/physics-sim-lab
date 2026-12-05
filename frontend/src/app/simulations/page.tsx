import type { Metadata } from 'next';
import { B } from '@/components/common/Bi';
import { LessonCatalog } from '@/components/catalog/LessonCatalog';

export const metadata: Metadata = { title: 'Mô phỏng theo bài (Simulations)' };

export default function Page() {
  return (
    <main className="wrap">
      <div className="hero small">
        <h1><B en="Simulations by grade and lesson" vi="Mô phỏng theo khối lớp và bài học" /></h1>
        <p><B inline={false} en="Pick your grade, open a chapter and choose a lesson. Every simulation runs in 3D (switch to 2D on slow computers)." vi="Chọn khối lớp, mở chương rồi chọn bài. Mọi mô phỏng chạy ở dạng 3D (máy yếu có thể chuyển sang 2D)." /></p>
      </div>
      <LessonCatalog />
    </main>
  );
}
