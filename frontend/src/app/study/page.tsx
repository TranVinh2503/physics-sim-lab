import type { Metadata } from 'next';
import Link from 'next/link';
import { load, type Jsonify } from '@/lib/api';
import type { StudyState } from '@backend/services/study';
import { simById } from '@bpl/shared/sims';
import { Bi, B } from '@/components/common/Bi';
import Consent from '@/components/study/Consent';
export const metadata: Metadata = { title: 'Bài thực nghiệm của em' };

type StepState = 'done' | 'open' | 'locked';
function Step({ n, title, desc, state, href, cta }: { n: number; title: React.ReactNode; desc: React.ReactNode; state: StepState; href?: string; cta?: React.ReactNode }) {
  return (
    <li className={'study-step ' + state}>
      <div className="ss-n">{state === 'done' ? '✓' : n}</div>
      <div className="ss-body"><b>{title}</b><p>{desc}</p></div>
      <div className="ss-act">
        {state === 'done' && <span className="pill ok"><B en="Done" vi="Đã xong" /></span>}
        {state === 'locked' && <span className="pill"><B en="Not open yet" vi="Chưa mở" /></span>}
        {state === 'open' && href && <Link className="btn primary" href={href}>{cta || <B en="Start" vi="Bắt đầu" />} →</Link>}
      </div>
    </li>
  );
}

export default async function Study() {
  const { student: st, classroom: c, done } = await load<Jsonify<StudyState>>('/study/state');
  if (!st.consent) return <main className="wrap narrow"><Consent code={st.code} /></main>;
  const has = (p: string) => done.tests.includes(p as (typeof done.tests)[number]);
  const sv = (id: string) => done.surveys.includes(id);
  const poeDone = new Set(done.poe);
  const allPoe = c.poeSims.every((id) => poeDone.has(id));
  const st3: StepState = c.poeSims.length && allPoe ? 'done' : c.openLearn && (has('PRE') || !c.openPre) ? 'open' : 'locked';
  return (
    <main className="wrap narrow">
      <div className="hero small">
        <h1><B en="My experiment tasks" vi="Bài thực nghiệm của em" /></h1>
        <p><B en={`Student code ${st.code} · class ${c.name}. Do the steps in order; your teacher opens each step during the session.`} vi={`Mã học sinh ${st.code} · lớp ${c.name}. Em làm lần lượt từng bước; giáo viên sẽ mở từng bước trong buổi học.`} inline={false} /></p>
      </div>
      <ol className="study-steps">
        <Step n={1} title={<B en="Starting survey" vi="Khảo sát đầu vào" />} desc={<B en="12 short questions about how you feel about physics (about 3 minutes)." vi="12 câu ngắn về cảm nhận của em với môn Vật lí (khoảng 3 phút)." />}
          state={sv('attitude-pre') ? 'done' : c.openPre ? 'open' : 'locked'} href="/study/survey/attitude-pre" />
        <Step n={2} title={<B en="Pre-test" vi="Bài kiểm tra trước" />} desc={<B en="10 physics + 8 English questions (about 15 minutes). Do it on your own." vi="10 câu Vật lí + 8 câu tiếng Anh (khoảng 15 phút). Em tự làm, không trao đổi." />}
          state={has('PRE') ? 'done' : c.openPre ? 'open' : 'locked'} href="/study/test/pre" />
        <li className={'study-step ' + st3}>
          <div className="ss-n">{st3 === 'done' ? '✓' : 3}</div>
          <div className="ss-body">
            <b><B en="Learn with simulations: Predict – Observe – Explain" vi="Học với mô phỏng: Dự đoán – Quan sát – Giải thích" /></b>
            <p><B en="For each simulation: predict first, then run the simulation, then explain." vi="Với mỗi mô phỏng: dự đoán trước, sau đó chạy mô phỏng, rồi giải thích." /></p>
            <ul className="poe-list">
              {c.poeSims.map((id) => simById[id] && (
                <li key={id}>
                  {poeDone.has(id) ? '✅' : '⬜'} {st3 === 'locked' ? <Bi t={simById[id].title} inline /> : <Link href={`/sim/${id}?poe=1`}><Bi t={simById[id].title} inline /></Link>}
                </li>
              ))}
            </ul>
          </div>
          <div className="ss-act">{st3 === 'locked' && <span className="pill"><B en="Not open yet" vi="Chưa mở" /></span>}{st3 === 'done' && <span className="pill ok"><B en="Done" vi="Đã xong" /></span>}</div>
        </li>
        <Step n={4} title={<B en="Post-test" vi="Bài kiểm tra sau" />} desc={<B en="Similar to the pre-test, with different questions." vi="Tương tự bài kiểm tra trước, câu hỏi khác." />}
          state={has('POST') ? 'done' : c.openPost ? 'open' : 'locked'} href="/study/test/post" />
        <Step n={5} title={<B en="Final survey (2 parts)" vi="Khảo sát cuối (2 phần)" />} desc={<B en="How you feel now, and what you think of the website." vi="Cảm nhận của em sau khi học và đánh giá về trang web." />}
          state={sv('attitude-post') && sv('experience') ? 'done' : c.openPost ? 'open' : 'locked'} href={sv('attitude-post') ? '/study/survey/experience' : '/study/survey/attitude-post'} />
        {(c.openDelayed || has('DELAYED')) && (
          <Step n={6} title={<B en="Memory check (a few days later)" vi="Kiểm tra ghi nhớ (sau vài ngày)" />} desc={<B en="A short test to see what you remember." vi="Bài kiểm tra ngắn xem em còn nhớ được bao nhiêu." />}
            state={has('DELAYED') ? 'done' : 'open'} href="/study/test/delayed" />
        )}
      </ol>
      <p className="muted small"><B inline={false} en="You can use all the other simulations freely at any time." vi="Em có thể tự do dùng tất cả các mô phỏng khác bất cứ lúc nào." /></p>
    </main>
  );
}
