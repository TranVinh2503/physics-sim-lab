/* Danh mục mô phỏng: tab khối lớp → chương → bài → lưới thẻ mô phỏng (ảnh, nhãn hoạt động, tên, mô tả ngắn). */
import Link from 'next/link';
import { grades, type Grade, type Lesson } from '@bpl/shared/content/curriculum';
import { simById } from '@bpl/shared/sims';
import { Bi, B } from '@/components/common/Bi';
import { Thumb } from '@/components/common/Thumb';
import { views3d } from '@/sims3d';
import { GradeTabs } from './GradeTabs';

/** Nhãn hoạt động trên góc ảnh: theo loại bài. */
const KIND: Record<string, { en: string; vi: string; cls: string }> = {
  theory: { en: 'Explore', vi: 'Khám phá', cls: 'k-explore' },
  practice: { en: 'Practical', vi: 'Thực hành', cls: 'k-practice' },
  exercise: { en: 'Practice', vi: 'Luyện tập', cls: 'k-exercise' },
};

export function SimCard({ id, l }: { id: string; l?: Lesson }) {
  const s = simById[id], k = KIND[l?.kind || 'theory'] || KIND.theory;
  return (
    <Link href={`/sim/${id}`} className={`sim-card topic-${s.topic}`}>
      <div className="sc-media">
        <Thumb id={id} />
        <span className={`sc-kind ${k.cls}`}><B en={k.en} vi={k.vi} /></span>
        {views3d[id] && <span className="sc-3d">3D</span>}
      </div>
      <div className="sc-body">
        {l && <span className="sc-lesson"><B en={`Lesson ${l.no}`} vi={`Bài ${l.no}`} /> · <Bi t={l.title} inline /></span>}
        <h4><Bi t={s.title} inline /></h4>
        <p className="sc-desc"><Bi t={s.summary} /></p>
        <span className="sc-foot">
          {s.poe && <span className="tag t-poe">POE</span>}
          <span className="sc-go"><B en="Open" vi="Mở mô phỏng" /> →</span>
        </span>
      </div>
    </Link>
  );
}

function GradePanel({ g }: { g: Grade }) {
  return (
    <div className="grade-panel">
      <p className="grade-book">📘 <Bi t={g.book} inline />{g.grade !== 10 && <span className="muted"> · <B en="lesson list to be checked by teachers" vi="danh mục bài cần giáo viên đối chiếu SGK" /></span>}</p>
      <nav className="ch-jump" aria-label="Chương">
        {g.chapters.map((ch) => {
          const n = new Set(ch.lessons.flatMap((l) => l.sims)).size;
          return (
            <a key={ch.no} href={`#ch-${g.grade}-${ch.no}`} className={n ? '' : 'empty'}>
              <span className="cj-no">{ch.no}</span><span className="cj-t"><Bi t={ch.title} inline /></span>{n > 0 && <span className="cj-n">{n}</span>}
            </a>
          );
        })}
      </nav>
      {g.chapters.map((ch) => {
        const withSim = ch.lessons.filter((l) => l.sims.length), noSim = ch.lessons.filter((l) => !l.sims.length);
        const n = new Set(withSim.flatMap((l) => l.sims)).size;
        return (
          <details key={ch.no} id={`ch-${g.grade}-${ch.no}`} className={'chapter-sec' + (n ? '' : ' empty')} open={n > 0}>
            <summary>
              <span className="cs-no"><B en={`Chapter ${ch.no}`} vi={`Chương ${ch.no}`} /></span>
              <span className="cs-title"><Bi t={ch.title} inline /></span>
              <span className="cs-meta">{ch.lessons.length} <B en="lessons" vi="bài" /> · {n ? <>{n} <B en="simulations" vi="mô phỏng" /></> : <B en="no simulation yet" vi="chưa có mô phỏng" />}</span>
            </summary>
            {withSim.length > 0 && <div className="sim-grid">{withSim.flatMap((l) => l.sims.map((id) => <SimCard key={l.no + id} id={id} l={l} />))}</div>}
            {noSim.length > 0 && (
              <p className="cs-rest">
                <b><B en="Lessons without a simulation:" vi="Các bài chưa có mô phỏng:" /></b>{' '}
                {noSim.map((l, i) => <span key={l.no}>{i > 0 && ' · '}<B en={`Lesson ${l.no}`} vi={`Bài ${l.no}`} />: <Bi t={l.title} inline /></span>)}
              </p>
            )}
          </details>
        );
      })}
    </div>
  );
}

/** Số mô phỏng khác nhau trong một khối. */
export const simCount = (g: Grade) => new Set(g.chapters.flatMap((c) => c.lessons.flatMap((l) => l.sims))).size;

/** Danh mục theo khối lớp. Mặc định: Vật lí; trang Sinh học truyền bioGrades. */
export function LessonCatalog({ list = grades }: { list?: Grade[] }) {
  return (
    <GradeTabs tabs={list.map((g) => ({
      key: String(g.grade), label: <Bi t={g.label} inline />,
      count: <>{simCount(g)} <B en="simulations" vi="mô phỏng" /></>, content: <GradePanel g={g} />,
    }))} />
  );
}
