'use client';
/* Từ vựng theo bài học: tab khối lớp → chương → bài → các từ của mô phỏng dùng trong bài.
   Một từ chỉ in ở bài đầu tiên nó xuất hiện trong khối; các bài sau ghi "ôn lại" kèm số bài. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { simById } from '@bpl/shared/sims';
import { grades, type Grade } from '@bpl/shared/content/curriculum';
import type { Word } from '@bpl/shared/sims/types';
import { Bi, B } from '@/components/common/Bi';
import { WordCard } from '@/components/sim/SimViewer';
import { useT } from '@/components/common/Lang';
import { GradeTabs } from '@/components/catalog/GradeTabs';
import { track } from '@/lib/browser';

type Item = { w: Word; simId: string };
type LessonWords = { no: number; title: Grade['chapters'][number]['lessons'][number]['title']; sims: string[]; items: Item[]; review: number[] };
type ChapterWords = { no: string; title: Grade['chapters'][number]['title']; lessons: LessonWords[] };

/** Gom từ theo bài cho một khối (từ trùng chỉ giữ ở bài đầu tiên). */
function byLesson(g: Grade): ChapterWords[] {
  const firstAt = new Map<string, number>();
  return g.chapters.map((c) => ({
    no: c.no, title: c.title,
    lessons: c.lessons.filter((l) => l.sims.length).map((l) => {
      const items: Item[] = [], review = new Set<number>();
      l.sims.forEach((id) => simById[id].vocab.forEach((w) => {
        const seen = firstAt.get(w.en);
        if (seen === undefined) { firstAt.set(w.en, l.no); items.push({ w, simId: id }); }
        else if (seen !== l.no) review.add(seen);
      }));
      return { no: l.no, title: l.title, sims: l.sims, items, review: [...review].sort((a, b) => a - b) };
    }),
  })).filter((c) => c.lessons.length);
}

export default function Glossary() {
  const t = useT();
  const [q, setQ] = useState('');
  const [test, setTest] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const data = useMemo(() => grades.map((g) => ({ g, chapters: byLesson(g) })), []);
  const needle = q.trim().toLowerCase();
  const match = (w: Word) => !needle || (w.en + ' ' + w.vi).toLowerCase().includes(needle);

  const flip = (e: React.MouseEvent, key: string, w: Word, simId: string) => {
    if (!test || (e.target as HTMLElement).closest('.say, a')) return;
    setOpen((o) => ({ ...o, [key]: !o[key] }));
    track('glossary_flip', simId, { word: w.en });
  };

  let total = 0;
  const tabs = data.map(({ g, chapters }) => {
    const shown = chapters.map((c) => ({ ...c, lessons: c.lessons.map((l) => ({ ...l, items: l.items.filter((i) => match(i.w)) })).filter((l) => l.items.length || (!needle && l.review.length)) })).filter((c) => c.lessons.length);
    const n = shown.reduce((a, c) => a + c.lessons.reduce((b, l) => b + l.items.length, 0), 0);
    total += n;
    return {
      key: String(g.grade), label: <Bi t={g.label} inline />, count: <>{n} <B en="words" vi="từ" /></>,
      content: shown.length ? shown.map((c, ci) => (
        <details key={c.no + (needle ? '-q' : '')} className="chapter-box" open={!!needle || ci === 0}>
          <summary>
            <span className="ch-no"><B en={`Chapter ${c.no}`} vi={`Chương ${c.no}`} /></span>
            <span className="ch-title"><Bi t={c.title} inline /></span>
            <span className="ch-meta">{c.lessons.reduce((a, l) => a + l.items.length, 0)} <B en="words" vi="từ" /></span>
          </summary>
          <div className="gl-lessons">
            {c.lessons.map((l) => (
              <section key={l.no} className="gl-lesson">
                <div className="lesson-head">
                  <span className="lno"><B en={`Lesson ${l.no}`} vi={`Bài ${l.no}`} /></span>
                  <span className="ltitle"><Bi t={l.title} inline /></span>
                  <span className="gl-sims">{l.sims.map((id) => <Link key={id} href={`/sim/${id}`} className="tag t-3d"><Bi t={simById[id].title} inline /> →</Link>)}</span>
                </div>
                {l.items.length > 0 && (
                  <div className={'words glossary' + (test ? ' test-mode' : '')}>
                    {l.items.map(({ w, simId }) => {
                      const key = `${g.grade}-${w.en}`;
                      return <div key={key} className={open[key] ? 'revealed-wrap' : ''} onClick={(e) => flip(e, key, w, simId)}><WordCard w={w} simId={simId} /></div>;
                    })}
                  </div>
                )}
                {!needle && l.review.length > 0 && (
                  <p className="gl-review">↻ {l.items.length ? <B en="Also uses words from" vi="Dùng lại từ vựng của" /> : <B en="Same words as" vi="Ôn lại từ vựng của" />} {l.review.map((n) => <B key={n} en={`Lesson ${n}`} vi={`Bài ${n}`} />).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ', ', x] : [x]), [])}</p>
                )}
              </section>
            ))}
          </div>
        </details>
      )) : <p className="empty"><B en="No words found in this grade." vi="Không có từ nào phù hợp ở khối này." /></p>,
    };
  });

  return (
    <>
      <div className="gloss-tools">
        <input type="search" value={q} placeholder={t({ en: 'Search a word…', vi: 'Tìm từ…' })}
          onChange={(e) => setQ(e.target.value)} onBlur={() => needle && track('glossary_search', undefined, { q: needle })} />
        <label className="toggle"><input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} /><B en="Self-test mode" vi="Chế độ tự kiểm tra" /></label>
        <span className="count"><b>{total}</b> <B en="words" vi="từ" /></span>
      </div>
      <GradeTabs tabs={tabs} />
    </>
  );
}
