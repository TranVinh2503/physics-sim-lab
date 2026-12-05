import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { simById } from '@bpl/shared/sims';
import { lessonsOf } from '@bpl/shared/content/curriculum';
import { problems } from '@bpl/shared/content/problems';
import { Bi, B } from '@/components/common/Bi';
import SimViewer from '@/components/sim/SimViewer';
import { api, getMe, type Jsonify } from '@/lib/api';
import type { StudyState } from '@backend/services/study';


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = simById[(await params).id];
  return s ? { title: `${s.title.vi} (${s.title.en})`, description: s.summary.vi } : {};
}

export default async function SimPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ poe?: string }> }) {
  const { id } = await params;
  const sim = simById[id];
  if (!sim) notFound();
  const sp = await searchParams;
  const st = (await getMe()).session?.kind === 'student';
  const poeDone = st && sim.poe ? (await api<Jsonify<StudyState>>('/study/state')).done.poe.includes(id) : false;
  const lessons = lessonsOf(id);
  const bio = sim.subject === 'biology', base = bio ? '/sinh-hoc' : '/simulations';
  return (
    <main className="wrap sim-page">
      <Link className="back" href={sp.poe ? '/study' : `${base}#lop-${sim.grade}`}>← {sp.poe ? <B en="Back to my tasks" vi="Về bài thực nghiệm" /> : (sim.grade === 9 ? <B en="Science 9 review" vi="Ôn tập KHTN 9" /> : bio ? <B en={`Biology ${sim.grade}`} vi={`Sinh học ${sim.grade}`} /> : <B en={`Grade ${sim.grade} simulations`} vi={`Mô phỏng lớp ${sim.grade}`} />)}</Link>
      <div className="sim-head">
        <div className="tags">
          {lessons.length === 0 && <span className="tag"><B en={`Grade ${sim.grade}`} vi={`Lớp ${sim.grade}`} /></span>}
          {lessons.map((l) => (
            <Link className="tag t-mech" key={`${l.grade}-${l.no}`} href={`${base}#lop-${l.grade}`}>
              {l.grade === 9 ? <B en={`Science 9 · Lesson ${l.no}`} vi={`KHTN 9 · Bài ${l.no}`} /> : <B en={`Grade ${l.grade} · Lesson ${l.no}`} vi={`Lớp ${l.grade} · Bài ${l.no}`} />}
            </Link>
          ))}
        </div>
        <h1><Bi t={sim.title} /></h1>
        {problems[id]
          ? <div className="problem-q" id="buoc-van-de"><span className="pq-label"><B en="Problem" vi="Vấn đề" /></span><div className="pq-text"><Bi t={problems[id].question} /></div></div>
          : <p className="sum"><Bi t={sim.summary} /></p>}
      </div>
      <SimViewer id={id} student={st} poeDone={poeDone} poeFirst={!!sp.poe} />
    </main>
  );
}
