'use client';
/* Hiệu ứng hiện dần khi cuộn tới (thêm class "in"). Tôn trọng prefers-reduced-motion qua CSS. */
import { useEffect, useRef, type ReactNode } from 'react';

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={'reveal ' + className} style={{ ['--d' as string]: `${delay}ms` }}>{children}</Tag>;
}
