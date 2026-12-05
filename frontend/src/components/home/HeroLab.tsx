/* Hình minh hoạ động ở đầu trang chủ: phòng thí nghiệm thu nhỏ (ném xiên, con lắc, sóng) chạy bằng CSS, không cần JS. */
export function HeroLab() {
  return (
    <div className="hero-lab" aria-hidden>
      <div className="hl-board">
        <svg viewBox="0 0 420 300" className="hl-svg">
          <defs>
            <pattern id="hlgrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#dbe8f6" strokeWidth="1" /></pattern>
            <linearGradient id="hlball" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a6b" /><stop offset="1" stopColor="#e0453a" /></linearGradient>
          </defs>
          <rect width="420" height="300" fill="url(#hlgrid)" />
          {/* mặt đất */}
          <rect y="250" width="420" height="50" fill="#e8f3e2" />
          <line x1="0" y1="250" x2="420" y2="250" stroke="#9cc48a" strokeWidth="2" />
          {/* quỹ đạo ném xiên */}
          <path className="hl-arc" d="M30 250 Q150 30 270 250" fill="none" stroke="#2f7bc8" strokeWidth="2" strokeDasharray="5 6" />
          <g className="hl-cannon"><rect x="18" y="238" width="34" height="12" rx="4" fill="#1d3a5f" transform="rotate(-55 30 250)" /><circle cx="30" cy="250" r="9" fill="#3a5f8f" /></g>
          {/* vectơ vận tốc ban đầu */}
          <line x1="30" y1="250" x2="62" y2="205" stroke="#1f8a4c" strokeWidth="3" />
          <polygon points="62,205 52,208 60,215" fill="#1f8a4c" />
          {/* con lắc */}
          <line x1="330" y1="40" x2="400" y2="40" stroke="#8a97ad" strokeWidth="4" strokeLinecap="round" />
          <g className="hl-pend">
            <line x1="365" y1="40" x2="365" y2="150" stroke="#5b677d" strokeWidth="2" />
            <circle cx="365" cy="158" r="12" fill="#7b68d9" />
          </g>
          {/* sóng trên dây */}
          <clipPath id="hlclip"><rect x="0" y="-20" width="120" height="40" /></clipPath>
          <g transform="translate(292 276)" clipPath="url(#hlclip)">
            <path className="hl-wave" d="M0 0 Q12.5 -14 25 0 T50 0 T75 0 T100 0 T125 0 T150 0 T175 0 T200 0 T225 0 T250 0" fill="none" stroke="#13a08f" strokeWidth="2.5" />
          </g>
          {/* bóng bay theo quỹ đạo */}
          <circle r="10" fill="url(#hlball)" stroke="#fff" strokeWidth="2">
            <animateMotion dur="2.4s" repeatCount="indefinite" path="M30 250 Q150 30 270 250" keyPoints="0;0.5;1" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.3 0.6 0.6 1;0.4 0 0.7 0.4" />
          </circle>
        </svg>
        <span className="hl-chip c1">v = v<sub>0</sub> + at</span>
        <span className="hl-chip c2">F = ma</span>
        <span className="hl-chip c3">T = 2π√(l/g)</span>
        <span className="hl-badge">3D</span>
      </div>
    </div>
  );
}
