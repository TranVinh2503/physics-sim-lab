'use client';
import { useEffect, useRef, useState } from 'react';
import { simById } from '@bpl/shared/sims';
import { useLang } from './Lang';
import { progress } from '@/lib/browser';

/** Ảnh thu nhỏ của mô phỏng.
 *  Ưu tiên ảnh chụp sẵn từ cảnh 3D (public/thumbs/<id>.webp, tạo bằng `npm run thumbs -w frontend`);
 *  nếu thiếu ảnh thì chạy mô phỏng 2 giây với thông số mặc định rồi vẽ một khung hình 2D. */
export function Thumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const [useCanvas, setUseCanvas] = useState(false);
  const { lang } = useLang();
  useEffect(() => {
    const pr = progress.get(id);
    if (pr && badge.current) { badge.current.hidden = false; badge.current.textContent = `✓ ${pr.score}/${pr.total}`; }
    if (!useCanvas) return;
    const s = simById[id], cv = ref.current;
    if (!s || !cv) return;
    const ctx = cv.getContext('2d')!;
    const p: Record<string, unknown> = {};
    s.controls.forEach((c) => (p[c.key] = c.value));
    const st = s.init(p);
    if (!s.static) for (let k = 0; k < Math.round((s.thumbT ?? 2) * 120); k++) s.step(st, 1 / 120, p);
    else s.step(st, 1, p);
    s.draw(ctx, cv.width, cv.height, st, p);
  }, [id, lang, useCanvas]);
  return (
    <div className="thumb">
      {useCanvas
        ? <canvas ref={ref} width={480} height={300} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={`/thumbs/${id}.webp`} alt="" width={480} height={300} loading="lazy" decoding="async" onError={() => setUseCanvas(true)} />}
      <span className="badge-done" ref={badge} hidden />
    </div>
  );
}
