/* Ảnh thu nhỏ một trang bài học, đánh số khớp với 5 bước học ở trang chủ, giúp học sinh hình dung trước khi vào. */
import { B } from '@/components/common/Bi';

const Mark = ({ n }: { n: number }) => <span className="lp-mark">{n}</span>;

export function LessonPreview() {
  return (
    <div className="lp" aria-hidden>
      <div className="lp-bar"><i /><i /><i /><span>…/sim/projectile</span></div>
      <div className="lp-body">
        <div className="lp-title">Chuyển động ném</div>
        <div className="lp-q"><Mark n={1} /><b>Vấn đề</b> Ném bóng với v₀ theo góc α: bay xa bao nhiêu?</div>
        <div className="lp-grid">
          <div className="lp-stage">
            <Mark n={2} />
            <svg viewBox="0 0 240 120"><path d="M14 104 Q90 -6 170 104" fill="none" stroke="#9cc3ea" strokeDasharray="4 5" strokeWidth="2" /><line x1="0" y1="105" x2="240" y2="105" stroke="#9cc48a" strokeWidth="3" />
              <circle r="6" fill="#e0453a"><animateMotion dur="2.2s" repeatCount="indefinite" path="M14 104 Q90 -6 170 104" keyPoints="0;0.5;1" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.3 0.6 0.6 1;0.4 0 0.7 0.4" /></circle>
            </svg>
            <div className="lp-run">▶ Ném</div>
          </div>
          <div className="lp-side">
            <Mark n={3} />
            <div className="lp-tabs"><b>Điều chỉnh</b><span>Kiến thức</span><span>Từ vựng</span></div>
            {['v₀', 'α', 'h₀'].map((s, i) => (
              <div className="lp-sl" key={s}><em>{s}</em><div className="lp-track"><div className={'lp-thumb t' + i} /></div></div>
            ))}
          </div>
        </div>
        <div className="lp-boxes">
          <Mark n={4} />
          <div><b>① Cho – Tìm</b><span>v₀ = 18 m/s, α = 45°</span><span>L = ?</span></div>
          <div><b>② Công thức</b><span>L = vₓ·t<sub>bay</sub></span></div>
          <div><b>③ Kết quả</b><span className="lp-res">L = 33,1 m</span></div>
        </div>
        <div className="lp-ex">
          <Mark n={5} />
          <b><B en="Exercise" vi="Bài tập" /></b><span className="lp-in">35,3</span><span className="lp-ok">✓</span><span className="lp-try">▶ Thử trên mô phỏng</span>
        </div>
      </div>
    </div>
  );
}
