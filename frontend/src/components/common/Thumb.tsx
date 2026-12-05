'use client';
import { useEffect, useRef } from 'react';
import { simById } from '@bpl/shared/sims';
import { useLang } from './Lang';
import { progress } from '@/lib/browser';

/** Ảnh thu nhỏ: chạy mô phỏng 2 giây với thông số mặc định rồi vẽ một khung hình. */
export function Thumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const { lang } = useLang();
  useEffect(() => {
    const s = simById[id], cv = ref.current;
    if (!s || !cv) return;
    const ctx = cv.getContext('2d')!;
    const p: Record<string, unknown> = {};
    s.controls.forEach((c) => (p[c.key] = c.value));
    const st = s.init(p);
    if (!s.static) for (let k = 0; k < Math.round((s.thumbT ?? 2) * 120); k++) s.step(st, 1 / 120, p);
    else s.step(st, 1, p);
    s.draw(ctx, cv.width, cv.height, st, p);
    const pr = progress.get(id);
    if (pr && badge.current) { badge.current.hidden = false; badge.current.textContent = `✓ ${pr.score}/${pr.total}`; }
  }, [id, lang]);
  return (
    <div className="thumb">
      <canvas ref={ref} width={480} height={300} />
      <span className="badge-done" ref={badge} hidden />
    </div>
  );
}
