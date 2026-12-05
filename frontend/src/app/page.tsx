import Link from 'next/link';
import { grades } from '@bpl/shared/content/curriculum';
import { sims, bioSims } from '@bpl/shared/sims';
import { Bi, B } from '@/components/common/Bi';
import { Reveal } from '@/components/common/Reveal';
import { getMe } from '@/lib/api';
import { simCount, SimCard } from '@/components/catalog/LessonCatalog';
import { HeroCradle } from '@/components/home/HeroCradle';
import { LessonPreview } from '@/components/home/LessonPreview';
import { exercises } from '@bpl/shared/content/exercises';

/** 5 bước của một buổi học, khớp với số trên ảnh minh hoạ trang bài học. */
const STEPS: [string, { en: string; vi: string }, { en: string; vi: string }][] = [
  ['❓', { en: 'Read the problem', vi: 'Đọc vấn đề' }, { en: 'Each lesson starts with one clear question. Guess the answer first.', vi: 'Mỗi bài mở đầu bằng một câu hỏi rõ ràng. Hãy đoán trước câu trả lời.' }],
  ['🧪', { en: 'Run the experiment', vi: 'Làm thí nghiệm' }, { en: 'Press Run and watch the 3D simulation. Rotate and zoom it.', vi: 'Bấm Chạy và quan sát mô phỏng 3D. Xoay, phóng to để nhìn rõ.' }],
  ['🎛', { en: 'Change the quantities', vi: 'Thay đổi đại lượng' }, { en: 'Drag the sliders (v₀, α, m…) and see what changes.', vi: 'Kéo các thanh (v₀, α, m…) và xem điều gì thay đổi.' }],
  ['🧮', { en: 'Formula → result', vi: 'Công thức → kết quả' }, { en: 'See the textbook formulas, the numbers substituted and the result, step by step.', vi: 'Xem công thức SGK, cách thay số và kết quả từng bước.' }],
  ['✎', { en: 'Practise and check', vi: 'Luyện tập, kiểm chứng' }, { en: 'Solve the exercises, then check your answer on the simulation.', vi: 'Giải bài tập, rồi kiểm chứng đáp số ngay trên mô phỏng.' }],
];

const FEATURED = ['projectile', 'energy', 'pendulum', 'refraction'];

export default async function Home() {
  const session = (await getMe()).session;
  const words = new Set(sims.flatMap((s) => s.vocab.map((w) => w.en))).size;
  const nEx = Object.values(exercises).reduce((a, l) => a + l.length, 0);
  return (
    <>
      <section className="hero-band">
        <div className="hero-inner">
          <div className="hero-text">
            <span className="eyebrow"><B en="Physics · Biology · Ket noi tri thuc" vi="Vật lí · Sinh học · Kết nối tri thức" /></span>
            <h1><Bi t={{ en: 'Learn science by doing the experiment yourself', vi: 'Học Khoa học tự nhiên bằng cách tự làm thí nghiệm' }} /></h1>
            <p className="lead"><Bi t={{ en: 'Pick a lesson from your textbook, change the quantities, watch what happens, then work out the result with the formula. In Vietnamese and English.', vi: 'Chọn bài theo SGK, thay đổi đại lượng, quan sát điều xảy ra, rồi tự tính kết quả bằng công thức. Song ngữ Việt – Anh.' }} /></p>
            <div className="hero-cta">
              <Link className="btn-hero solid" href="/simulations"><B en="Choose a lesson" vi="Chọn bài học" /> →</Link>
              <a className="btn-hero" href="#cach-hoc"><B en="How it works" vi="Cách học" /> ↓</a>
              {session?.kind === 'student'
                ? <Link className="btn-hero" href="/study"><B en="My tasks" vi="Bài thực nghiệm" /></Link>
                : <Link className="btn-hero ghostish" href="/login"><B en="Student sign-in" vi="Học sinh đăng nhập" /></Link>}
            </div>
            <div className="stats">
              <div className="stat"><b>{sims.length}</b><span><B en="3D simulations" vi="mô phỏng 3D" /></span></div>
              <div className="stat"><b>{nEx}</b><span><B en="practice problems" vi="bài tập vận dụng" /></span></div>
              <div className="stat"><b>{words}</b><span><B en="English terms" vi="thuật ngữ tiếng Anh" /></span></div>
            </div>
          </div>
          <HeroCradle />
        </div>
      </section>

      <main className="wrap home">
        {/* 1. Cách học */}
        <section id="cach-hoc" className="home-sec">
          <Reveal className="sec-head">
            <span className="kicker"><B en="How a lesson works" vi="Một buổi học diễn ra thế nào?" /></span>
            <h2><B en="5 steps, all on one page" vi="5 bước, tất cả trên một trang" /></h2>
          </Reveal>
          <ol className="journey">
            {STEPS.map(([ic, t, d], i) => (
              <Reveal as="li" key={i} delay={i * 90} className="j-step">
                <span className="j-ic">{ic}</span>
                <span className="j-n">{i + 1}</span>
                <b><Bi t={t} inline /></b>
                <p><Bi t={d} /></p>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* 2. Xem trước trang bài học */}
        <section className="home-sec preview-sec">
          <Reveal className="pv-text">
            <span className="kicker"><B en="Preview" vi="Xem trước" /></span>
            <h2><B en="What you will see in each lesson" vi="Trong mỗi bài em sẽ thấy gì?" /></h2>
            <ul className="pv-list">
              <li><span className="lp-mark">1</span><B en="The problem: one question to answer." vi="Vấn đề: một câu hỏi cần trả lời." /></li>
              <li><span className="lp-mark">2</span><B en="The simulation: press Run, rotate it in 3D." vi="Mô phỏng: bấm Chạy, xoay 3D để quan sát." /></li>
              <li><span className="lp-mark">3</span><B en="Controls: each slider is a physics quantity." vi="Điều chỉnh: mỗi thanh kéo là một đại lượng vật lí." /></li>
              <li><span className="lp-mark">4</span><B en="Given – Formula – Result, updated live." vi="Cho – Công thức – Kết quả, tự cập nhật." /></li>
              <li><span className="lp-mark">5</span><B en="Exercises you can check on the simulation." vi="Bài tập, kiểm chứng ngay trên mô phỏng." /></li>
            </ul>
            <Link className="btn primary big" href="/sim/projectile"><B en="Try a lesson now" vi="Học thử một bài" /> →</Link>
          </Reveal>
          <Reveal delay={120}><LessonPreview /></Reveal>
        </section>

        {/* 3. Chọn khối lớp */}
        <section className="home-sec">
          <Reveal className="sec-head">
            <span className="kicker"><B en="Start here" vi="Bắt đầu từ đây" /></span>
            <h2><B en="Choose your grade" vi="Chọn khối lớp của em" /></h2>
          </Reveal>
          <div className="grade-cards">
            {grades.map((g, i) => (
              <Reveal key={g.grade} delay={i * 80}>
                <Link href={`/simulations#lop-${g.grade}`} className={'grade-card' + (g.grade === 9 ? ' gc-extra' : '')}>
                  <span className="gc-num">{g.grade === 9 ? '9' : g.grade}</span>
                  <b><Bi t={g.label} inline /></b>
                  <span className="gc-meta">{g.chapters.length} <B en="chapters" vi="chương" /> · {simCount(g)} <B en="simulations" vi="mô phỏng" /></span>
                  <span className="gc-chips">{g.chapters.slice(0, 5).map((c) => <i key={c.no}>{c.title.vi}</i>)}{g.chapters.length > 5 && <i>+{g.chapters.length - 5}</i>}</span>
                  <span className="card-cta"><B en="See the lessons" vi="Xem các bài" /> →</span>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={grades.length * 80}>
              <Link href="/sinh-hoc" className="grade-card gc-bio">
                <span className="gc-num">🧬</span>
                <b><B en="Biology 10 · 11" vi="Sinh học 10 · 11" /></b>
                <span className="gc-meta">{bioSims.length} <B en="simulations" vi="mô phỏng" /></span>
                <span className="gc-chips">{['Tế bào', 'Enzyme, quang hợp', 'Phân bào', 'Vi sinh vật, virus', 'Tim, hô hấp', 'Miễn dịch', 'Xung thần kinh'].map((t) => <i key={t}>{t}</i>)}</span>
                <span className="card-cta"><B en="See the lessons" vi="Xem các bài" /> →</span>
              </Link>
            </Reveal>
          </div>
        </section>

        {/* 4. Mô phỏng nổi bật */}
        <section className="home-sec">
          <Reveal className="sec-head row">
            <div>
              <span className="kicker"><B en="Popular" vi="Được dùng nhiều" /></span>
              <h2><B en="Try one of these first" vi="Thử ngay một mô phỏng" /></h2>
            </div>
            <Link href="/simulations" className="see-all"><B en="All simulations" vi="Tất cả mô phỏng" /> →</Link>
          </Reveal>
          <div className="sim-grid">
            {FEATURED.map((id, i) => <Reveal key={id} delay={i * 80}><SimCard id={id} /></Reveal>)}
          </div>
        </section>

        <Reveal className="cta-band">
          <div>
            <h2><B en="Ready? Open your textbook lesson." vi="Sẵn sàng chưa? Mở đúng bài em đang học." /></h2>
            <p><B en="Lessons follow the Ket noi tri thuc textbooks, chapter by chapter." vi="Các bài được sắp đúng theo SGK Kết nối tri thức, từng chương, từng bài." /></p>
          </div>
          <Link className="btn-hero solid" href="/simulations"><B en="Choose a lesson" vi="Chọn bài học" /> →</Link>
        </Reveal>
      </main>
    </>
  );
}
