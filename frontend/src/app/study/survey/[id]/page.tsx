import { notFound, redirect } from 'next/navigation';
import { load, type Jsonify } from '@/lib/api';
import type { StudyState } from '@backend/services/study';
import { SURVEYS } from '@bpl/shared/content/surveys';
import SurveyForm from '@/components/study/SurveyForm';
export const metadata = { title: 'Khảo sát' };

export default async function SurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id, sv = SURVEYS[id];
  if (!sv) notFound();
  const { student: st, classroom: c, done: d } = await load<Jsonify<StudyState>>('/study/state');
  if (!st.consent) redirect('/study');
  const open = id === 'attitude-pre' ? c.openPre : c.openPost;
  const done = d.surveys.includes(id);
  if (!open || done) redirect(id === 'attitude-post' && done ? '/study/survey/experience' : '/study');
  return (
    <main className="wrap narrow">
      <div className="hero small"><h1>{sv.title}</h1><p>{sv.intro}</p></div>
      <SurveyForm survey={sv} next={id === 'attitude-post' ? '/study/survey/experience' : '/study'} />
    </main>
  );
}
