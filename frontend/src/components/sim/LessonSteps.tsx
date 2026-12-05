'use client';
/* Thanh lộ trình bài học (dính trên đầu khi cuộn): cho học sinh biết đang ở bước nào và nhảy nhanh giữa các phần. */
import { useEffect, useState } from 'react';
import { B } from '@/components/common/Bi';

const STEPS = [
  { id: 'buoc-van-de', en: 'Problem', vi: 'Vấn đề' },
  { id: 'buoc-thi-nghiem', en: 'Experiment', vi: 'Thí nghiệm' },
  { id: 'buoc-cong-thuc', en: 'Formula & result', vi: 'Công thức – Kết quả' },
  { id: 'buoc-bai-tap', en: 'Exercises', vi: 'Bài tập' },
];

export function LessonSteps({ onVocab }: { onVocab: () => void }) {
  const [cur, setCur] = useState(STEPS[0].id);
  useEffect(() => {
    const els = STEPS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setCur(vis[0].target.id);
    }, { rootMargin: '-140px 0px -55% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const idx = STEPS.findIndex((s) => s.id === cur);
  return (
    <nav className="lesson-steps" aria-label="Lộ trình bài học">
      {STEPS.map((s, i) => (
        <button key={s.id} type="button" className={(i === idx ? 'on' : '') + (i < idx ? ' done' : '')} onClick={() => go(s.id)}>
          <span className="ls-n">{i < idx ? '✓' : i + 1}</span><B en={s.en} vi={s.vi} />
        </button>
      ))}
      <button type="button" className="ls-vocab" onClick={onVocab}><span className="ls-n">Aa</span><B en="Vocabulary" vi="Từ vựng" /></button>
    </nav>
  );
}
