import { notFound } from 'next/navigation';
import { load, type Jsonify } from '@/lib/api';
import type { TestPaper } from '@backend/services/study';
import TestForm from '@/components/study/TestForm';

export const metadata = { title: 'Bài kiểm tra' };

export default async function TestPage({ params }: { params: Promise<{ phase: string }> }) {
  const phase = (await params).phase.toLowerCase();
  if (!['pre', 'post', 'delayed'].includes(phase)) notFound();
  // Backend kiểm tra bước đã mở / chưa nộp, và gửi đề ĐÃ BỎ đáp án. Không làm được thì về trang các bước.
  const { title, items } = await load<Jsonify<TestPaper>>(`/tests/${phase}`, { otherwise: '/study' });
  return (
    <main className="wrap narrow">
      <div className="hero small"><h1>{title}</h1><p>Em tự làm bài, không trao đổi. Phần 1 là câu hỏi Vật lí (tiếng Việt), phần 2 là câu hỏi tiếng Anh. Chọn một đáp án cho mỗi câu. Nếu chưa biết, em cứ chọn đáp án em thấy hợp lí nhất.</p></div>
      <TestForm phase={phase} items={items} />
    </main>
  );
}
