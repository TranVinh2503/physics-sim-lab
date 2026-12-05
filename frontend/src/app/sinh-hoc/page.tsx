import type { Metadata } from 'next';
import { B } from '@/components/common/Bi';
import { LessonCatalog } from '@/components/catalog/LessonCatalog';
import { bioGrades } from '@bpl/shared/content/biology';

export const metadata: Metadata = { title: 'Sinh học 10–11 – mô phỏng theo bài (Biology simulations)' };

export default function Page() {
  return (
    <main className="wrap">
      <div className="hero small">
        <h1><B en="Biology simulations by lesson" vi="Mô phỏng Sinh học theo bài học" /></h1>
        <p><B inline={false} en="Biology 10 and 11 (Ket noi tri thuc). Grade 10: cells, membranes, enzymes, photosynthesis, cell division, microbes, viruses. Grade 11: transpiration, breathing, the heart, immunity, homeostasis, nerve impulses, plant responses. Choose your grade, then a lesson." vi="Sinh học 10 và 11 (Kết nối tri thức). Lớp 10: tế bào, trao đổi chất qua màng, enzyme, quang hợp, phân bào, vi sinh vật, virus. Lớp 11: thoát hơi nước, hô hấp, tim, miễn dịch, cân bằng nội môi, xung thần kinh, cảm ứng ở thực vật. Chọn khối lớp rồi chọn bài." /></p>
      </div>
      <LessonCatalog list={bioGrades} />
    </main>
  );
}
