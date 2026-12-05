/* Bài toán vật lí của từng mô phỏng, trình bày theo mạch: Vấn đề → Cho / Tìm → Công thức → Thay số → Kết quả.
   Công thức viết bằng TeX (KaTeX hiển thị), kí hiệu theo SGK Vật lí Kết nối tri thức.
   Trong `sub`, `#ten` được thay bằng giá trị của biến `ten` (lấy từ vars) khi hiển thị. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Bi } from '../engine/core';
import { errorStats, getTrials, METHOD_INFO } from '../sims/measurement.js';
import { after } from '../sims/collision.js';

export type Vars = Record<string, number>;
/** Đại lượng đã cho (gắn với một thanh điều chỉnh). */
export type Given = { key: string; sym: string; name: Bi; unit: string; v?: string };
/** Đại lượng cần tìm: kí hiệu = công thức = thay số = kết quả. */
export type Result = {
  sym: string; name: Bi; unit: string; v: string; d?: number;
  tex?: string; sub?: string;
  /** Giá trị đo trực tiếp trên mô phỏng (không tính bằng công thức). */
  measured?: boolean;
  /** Chỉ tính khi điều kiện đúng; nếu sai hiện `otherwise`. */
  when?: (x: Vars) => boolean; otherwise?: Bi;
};
export type Law = { tex: string; name: Bi };
export type Problem = {
  question: Bi;
  vars?: (p: any, s: any) => Vars;
  given: Given[];
  laws: Law[] | ((p: any) => Law[]);
  results: Result[] | ((p: any) => Result[]);
  note?: Bi;
};

const b = (vi: string, en: string): Bi => ({ vi, en });
const G = 9.8, deg = Math.PI / 180;
/* đơn vị (TeX) */
const u = {
  m: '\\mathrm{m}', s: '\\mathrm{s}', ms: '\\mathrm{m/s}', ms2: '\\mathrm{m/s^2}', N: '\\mathrm{N}', kg: '\\mathrm{kg}',
  deg: '^\\circ', J: '\\mathrm{J}', W: '\\mathrm{W}', Nm: '\\mathrm{N\\cdot m}', p: '\\mathrm{kg\\cdot m/s}', Pa: '\\mathrm{Pa}',
  rad: '\\mathrm{rad/s}', Hz: '\\mathrm{Hz}', V: '\\mathrm{V}', A: '\\mathrm{A}', Ohm: '\\Omega', K: '\\mathrm{K}', L: '\\mathrm{L}',
  mol: '\\mathrm{mol}', Nm1: '\\mathrm{N/m}', rho: '\\mathrm{kg/m^3}', pct: '\\%', none: '',
};
/** Tên đại lượng thường gặp. */
const nm = {
  t: b('Thời gian', 'Time'), m: b('Khối lượng', 'Mass'), v: b('Vận tốc', 'Velocity'), a: b('Gia tốc', 'Acceleration'),
  F: b('Lực kéo', 'Pulling force'), g: b('Gia tốc rơi tự do', 'Free-fall acceleration'), h: b('Độ cao', 'Height'),
};
const g98 = '9{,}8';

export const problems: Record<string, Problem> = {
  /* ---------------- LỚP 10 ---------------- */
  measurement: {
    question: b('Đo thời gian rơi nhiều lần, mỗi lần một khác. Vậy kết quả đo là bao nhiêu và sai số bao nhiêu?', 'Each timing of the fall is different. So what is the result, and how large is the error?'),
    vars: (p) => {
      const st = errorStats(getTrials(), (METHOD_INFO as any)[p.method].inst);
      return { n: getTrials().length, dc: (METHOD_INFO as any)[p.method].inst, tm: st.mean, dr: st.dRand, dA: st.dAbs, rel: st.rel, g: (2 * p.h) / (st.mean * st.mean) };
    },
    given: [
      { key: 'h', sym: 'h', name: b('Độ cao thả rơi', 'Drop height'), unit: u.m },
      { key: 'method', sym: '\\Delta t_{\\text{dc}}', name: b('Sai số dụng cụ', 'Instrument error'), unit: u.s, v: 'dc' },
    ],
    laws: [
      { tex: '\\bar t = \\dfrac{t_1 + t_2 + \\dots + t_n}{n}', name: b('Giá trị trung bình', 'Mean value') },
      { tex: '\\overline{\\Delta t} = \\dfrac{|\\bar t - t_1| + \\dots + |\\bar t - t_n|}{n}', name: b('Sai số ngẫu nhiên', 'Random error') },
      { tex: '\\Delta t = \\overline{\\Delta t} + \\Delta t_{\\text{dc}}', name: b('Sai số tuyệt đối', 'Absolute error') },
      { tex: '\\delta t = \\dfrac{\\Delta t}{\\bar t}\\cdot 100\\%', name: b('Sai số tỉ đối', 'Relative error') },
      { tex: 't = \\bar t \\pm \\Delta t', name: b('Cách ghi kết quả', 'Writing the result') },
    ],
    results: [
      { sym: 'n', name: b('Số lần đo', 'Number of trials'), unit: u.none, v: 'n', d: 0, measured: true },
      { sym: '\\bar t', name: b('Thời gian rơi trung bình', 'Mean fall time'), unit: u.s, v: 'tm', d: 3, tex: '\\dfrac{t_1 + \\dots + t_n}{n}', when: (x) => x.n > 0, otherwise: b('Bấm Đo vài lần để có số liệu', 'Press Measure a few times') },
      { sym: '\\overline{\\Delta t}', name: b('Sai số ngẫu nhiên', 'Random error'), unit: u.s, v: 'dr', d: 3, when: (x) => x.n > 0, otherwise: b('Chưa có số liệu', 'No data yet') },
      { sym: '\\Delta t', name: b('Sai số tuyệt đối', 'Absolute error'), unit: u.s, v: 'dA', d: 3, tex: '\\overline{\\Delta t} + \\Delta t_{\\text{dc}}', sub: '#dr + #dc', when: (x) => x.n > 0, otherwise: b('Chưa có số liệu', 'No data yet') },
      { sym: '\\delta t', name: b('Sai số tỉ đối', 'Relative error'), unit: u.pct, v: 'rel', d: 1, tex: '\\dfrac{\\Delta t}{\\bar t}\\cdot 100\\%', sub: '\\dfrac{#dA}{#tm}\\cdot 100\\%', when: (x) => x.n > 0, otherwise: b('Chưa có số liệu', 'No data yet') },
      { sym: 'g', name: b('Gia tốc rơi tự do suy ra', 'Resulting g'), unit: u.ms2, v: 'g', d: 2, tex: '\\dfrac{2h}{\\bar t^{2}}', sub: '\\dfrac{2\\cdot #h}{#tm^{2}}', when: (x) => x.n > 0, otherwise: b('Chưa có số liệu', 'No data yet') },
    ],
  },

  displacement: {
    question: b('Đi hai đoạn đường có rẽ ở giữa. Quãng đường đi được và độ dịch chuyển có bằng nhau không?', 'You walk two legs with a turn. Is the distance travelled equal to the displacement?'),
    vars: (p) => ({ sd: p.d1 + p.d2, d: Math.sqrt(p.d1 ** 2 + p.d2 ** 2 + 2 * p.d1 * p.d2 * Math.cos(p.th * deg)) }),
    given: [
      { key: 'd1', sym: 'd_1', name: b('Đoạn 1 (hướng đông)', 'Leg 1 (east)'), unit: u.m },
      { key: 'd2', sym: 'd_2', name: b('Đoạn 2', 'Leg 2'), unit: u.m },
      { key: 'th', sym: '\\theta', name: b('Góc rẽ', 'Turn angle'), unit: u.deg },
    ],
    laws: [
      { tex: 's = d_1 + d_2', name: b('Quãng đường đi được (cộng độ dài)', 'Distance (add the lengths)') },
      { tex: '\\vec d = \\vec d_1 + \\vec d_2', name: b('Độ dịch chuyển (cộng vectơ)', 'Displacement (add vectors)') },
      { tex: 'd = \\sqrt{d_1^2 + d_2^2 + 2d_1d_2\\cos\\theta}', name: b('Độ lớn độ dịch chuyển', 'Size of the displacement') },
    ],
    results: [
      { sym: 's', name: b('Quãng đường đi được', 'Distance travelled'), unit: u.m, v: 'sd', d: 1, tex: 'd_1 + d_2', sub: '#d1 + #d2' },
      { sym: 'd', name: b('Độ lớn độ dịch chuyển', 'Displacement'), unit: u.m, v: 'd', d: 1, tex: '\\sqrt{d_1^2 + d_2^2 + 2d_1d_2\\cos\\theta}', sub: '\\sqrt{#d1^2 + #d2^2 + 2\\cdot #d1\\cdot #d2\\cdot\\cos #th^\\circ}' },
    ],
  },

  velocity: {
    question: b('Thuyền lái thẳng sang bờ bên kia nhưng nước chảy. Thuyền cập bờ ở đâu và mất bao lâu?', 'The boat heads across but the river flows. Where does it land and how long does it take?'),
    vars: (p) => {
      const vy = p.vb * Math.cos(p.beta * deg), vx = p.vw - p.vb * Math.sin(p.beta * deg), T = 60 / vy;
      return { D: 60, vy, vx, v: Math.hypot(vx, vy), T, x: vx * T };
    },
    given: [
      { key: 'vb', sym: 'v_{\\text{tn}}', name: b('Vận tốc thuyền so với nước', 'Boat relative to water'), unit: u.ms },
      { key: 'vw', sym: 'v_{\\text{nb}}', name: b('Vận tốc nước so với bờ', 'Water relative to bank'), unit: u.ms },
      { key: 'beta', sym: '\\beta', name: b('Góc lái (ngược dòng là dương)', 'Heading angle (upstream +)'), unit: u.deg },
    ],
    laws: [
      { tex: '\\vec v_{\\text{tb}} = \\vec v_{\\text{tn}} + \\vec v_{\\text{nb}}', name: b('Công thức cộng vận tốc', 'Adding velocities') },
      { tex: 'v_{\\perp} = v_{\\text{tn}}\\cos\\beta,\\quad v_{\\parallel} = v_{\\text{nb}} - v_{\\text{tn}}\\sin\\beta', name: b('Thành phần vuông góc và dọc bờ', 'Across and along the bank') },
      { tex: 't = \\dfrac{d}{v_{\\perp}},\\quad x = v_{\\parallel}\\, t', name: b('Thời gian qua sông, độ trôi (d = 60 m)', 'Crossing time, drift (d = 60 m)') },
    ],
    results: [
      { sym: 'v_{\\perp}', name: b('Vận tốc sang ngang', 'Speed across'), unit: u.ms, v: 'vy', d: 2, tex: 'v_{\\text{tn}}\\cos\\beta', sub: '#vb\\cdot\\cos #beta^\\circ' },
      { sym: 'v_{\\parallel}', name: b('Vận tốc dọc bờ', 'Speed along the bank'), unit: u.ms, v: 'vx', d: 2, tex: 'v_{\\text{nb}} - v_{\\text{tn}}\\sin\\beta', sub: '#vw - #vb\\cdot\\sin #beta^\\circ' },
      { sym: 'v_{\\text{tb}}', name: b('Vận tốc thuyền so với bờ', 'Boat relative to bank'), unit: u.ms, v: 'v', d: 2, tex: '\\sqrt{v_{\\perp}^2 + v_{\\parallel}^2}', sub: '\\sqrt{#vy^2 + #vx^2}' },
      { sym: 't', name: b('Thời gian qua sông', 'Crossing time'), unit: u.s, v: 'T', d: 1, tex: '\\dfrac{d}{v_{\\perp}}', sub: '\\dfrac{60}{#vy}' },
      { sym: 'x', name: b('Độ trôi theo dòng nước', 'Drift downstream'), unit: u.m, v: 'x', d: 1, tex: 'v_{\\parallel}\\, t', sub: '#vx\\cdot #T' },
    ],
  },

  'motion-graph': {
    question: b('Hai xe chuyển động thẳng đều. Khi nào và ở đâu hai xe gặp nhau?', 'Two cars move at constant velocity. When and where do they meet?'),
    vars: (p, s) => {
      const tg = p.vA !== p.vB ? (p.xB - p.xA) / (p.vA - p.vB) : NaN;
      return { t: s.t, xa: p.xA + p.vA * s.t, xb: p.xB + p.vB * s.t, tg, xg: p.xA + p.vA * tg };
    },
    given: [
      { key: 'xA', sym: 'x_{0A}', name: b('Vị trí ban đầu xe A', 'Start position of A'), unit: u.m },
      { key: 'vA', sym: 'v_A', name: b('Vận tốc xe A', 'Velocity of A'), unit: u.ms },
      { key: 'xB', sym: 'x_{0B}', name: b('Vị trí ban đầu xe B', 'Start position of B'), unit: u.m },
      { key: 'vB', sym: 'v_B', name: b('Vận tốc xe B', 'Velocity of B'), unit: u.ms },
    ],
    laws: [
      { tex: 'x = x_0 + v\\,t', name: b('Phương trình chuyển động thẳng đều', 'Equation of uniform motion') },
      { tex: 'x_A = x_B \\;\\Rightarrow\\; t_g = \\dfrac{x_{0B} - x_{0A}}{v_A - v_B}', name: b('Điều kiện gặp nhau', 'Meeting condition') },
    ],
    results: [
      { sym: 't', name: nm.t, unit: u.s, v: 't', d: 1, measured: true },
      { sym: 'x_A', name: b('Vị trí xe A', 'Position of A'), unit: u.m, v: 'xa', d: 1, tex: 'x_{0A} + v_A t', sub: '#xA + #vA\\cdot #t' },
      { sym: 'x_B', name: b('Vị trí xe B', 'Position of B'), unit: u.m, v: 'xb', d: 1, tex: 'x_{0B} + v_B t', sub: '#xB + #vB\\cdot #t' },
      { sym: 't_g', name: b('Thời điểm gặp nhau', 'Meeting time'), unit: u.s, v: 'tg', d: 2, tex: '\\dfrac{x_{0B} - x_{0A}}{v_A - v_B}', sub: '\\dfrac{#xB - #xA}{#vA - #vB}', when: (x) => isFinite(x.tg) && x.tg >= 0, otherwise: b('Hai xe không gặp nhau (t_g âm hoặc cùng vận tốc)', 'The cars never meet (t is negative or the velocities are equal)') },
      { sym: 'x_g', name: b('Vị trí gặp nhau', 'Meeting position'), unit: u.m, v: 'xg', d: 1, tex: 'x_{0A} + v_A t_g', sub: '#xA + #vA\\cdot #tg', when: (x) => isFinite(x.tg) && x.tg >= 0, otherwise: b('Không có', 'None') },
    ],
  },

  'uniform-accel': {
    question: b('Xe tăng tốc (hoặc phanh) đều. Sau thời gian t, xe có vận tốc bao nhiêu và đi được bao xa?', 'A car speeds up (or brakes) steadily. After time t, how fast is it and how far has it gone?'),
    vars: (p, s) => ({ t: s.t, v: s.v, d: s.d, v2: s.v * s.v - p.v0 * p.v0, ad: 2 * p.a * s.d }),
    given: [
      { key: 'v0', sym: 'v_0', name: b('Vận tốc đầu', 'Initial velocity'), unit: u.ms },
      { key: 'a', sym: 'a', name: nm.a, unit: u.ms2 },
    ],
    laws: [
      { tex: 'v = v_0 + a\\,t', name: b('Vận tốc', 'Velocity') },
      { tex: 'd = v_0 t + \\tfrac{1}{2} a t^2', name: b('Độ dịch chuyển', 'Displacement') },
      { tex: 'v^2 - v_0^2 = 2ad', name: b('Hệ thức không chứa t', 'Equation without t') },
    ],
    results: [
      { sym: 't', name: nm.t, unit: u.s, v: 't', d: 1, measured: true },
      { sym: 'v', name: nm.v, unit: u.ms, v: 'v', d: 2, tex: 'v_0 + a\\,t', sub: '#v0 + #a\\cdot #t' },
      { sym: 'd', name: b('Độ dịch chuyển', 'Displacement'), unit: u.m, v: 'd', d: 2, tex: 'v_0 t + \\tfrac{1}{2} a t^2', sub: '#v0\\cdot #t + \\tfrac{1}{2}\\cdot #a\\cdot #t^2' },
      { sym: '2ad', name: b('Kiểm tra: phải bằng v² − v₀²', 'Check: equals v² − v₀²'), unit: '\\mathrm{m^2/s^2}', v: 'ad', d: 2, tex: 'v^2 - v_0^2', sub: '#v^2 - #v0^2' },
    ],
  },

  'free-fall': {
    question: b('Thả rơi hai quả bóng nặng nhẹ khác nhau từ cùng độ cao. Quả nào chạm đất trước? Mất bao lâu?', 'Drop a heavy and a light ball from the same height. Which lands first, and after how long?'),
    vars: (p, s) => {
      const tt = Math.sqrt((2 * p.h) / p.g), A = s.balls[0], B = s.balls[1];
      return { tt, vv: p.g * tt, tA: A.landed ? A.tLand : NaN, tB: B.landed ? B.tLand : NaN };
    },
    given: [
      { key: 'h', sym: 'h', name: nm.h, unit: u.m },
      { key: 'g', sym: 'g', name: nm.g, unit: u.ms2 },
      { key: 'mA', sym: 'm_A', name: b('Khối lượng bóng A', 'Mass of ball A'), unit: u.kg },
      { key: 'mB', sym: 'm_B', name: b('Khối lượng bóng B', 'Mass of ball B'), unit: u.kg },
    ],
    laws: [
      { tex: 'h = \\tfrac{1}{2} g t^2 \\;\\Rightarrow\\; t = \\sqrt{\\dfrac{2h}{g}}', name: b('Thời gian rơi (không phụ thuộc m)', 'Fall time (does not depend on m)') },
      { tex: 'v = g\\,t', name: b('Vận tốc khi chạm đất', 'Speed on landing') },
    ],
    results: [
      { sym: 't', name: b('Thời gian rơi (lí thuyết, chân không)', 'Fall time (theory, vacuum)'), unit: u.s, v: 'tt', d: 2, tex: '\\sqrt{\\dfrac{2h}{g}}', sub: '\\sqrt{\\dfrac{2\\cdot #h}{#g}}' },
      { sym: 'v', name: b('Vận tốc chạm đất (lí thuyết)', 'Landing speed (theory)'), unit: u.ms, v: 'vv', d: 2, tex: 'g\\,t', sub: '#g\\cdot #tt' },
      { sym: 't_A', name: b('Thời gian rơi của A đo được', 'Measured fall time of A'), unit: u.s, v: 'tA', d: 2, measured: true, when: (x) => isFinite(x.tA), otherwise: b('Bấm Thả để đo', 'Press Drop to measure') },
      { sym: 't_B', name: b('Thời gian rơi của B đo được', 'Measured fall time of B'), unit: u.s, v: 'tB', d: 2, measured: true, when: (x) => isFinite(x.tB), otherwise: b('Bấm Thả để đo', 'Press Drop to measure') },
    ],
    note: b('Bật lực cản không khí thì thời gian đo được dài hơn lí thuyết, và bóng nhẹ rơi chậm hơn.', 'With air resistance on, the measured times are longer than the theory, and the light ball falls more slowly.'),
  },

  projectile: {
    question: b('Ném quả bóng với vận tốc v₀ theo góc α. Bóng bay bao lâu, xa bao nhiêu, lên cao bao nhiêu?', 'A ball is thrown at speed v₀ and angle α. How long does it fly, how far, and how high?'),
    vars: (p, s) => ({ vx: s.vx, vy0: s.vy0, T: s.T, L: s.R, H: s.H }),
    given: [
      { key: 'v0', sym: 'v_0', name: b('Vận tốc ném', 'Launch speed'), unit: u.ms },
      { key: 'angle', sym: '\\alpha', name: b('Góc ném', 'Launch angle'), unit: u.deg },
      { key: 'h0', sym: 'h_0', name: b('Độ cao ném', 'Launch height'), unit: u.m },
      { key: 'g', sym: 'g', name: nm.g, unit: u.ms2 },
    ],
    laws: [
      { tex: 'v_x = v_0\\cos\\alpha,\\quad v_{0y} = v_0\\sin\\alpha', name: b('Phân tích vận tốc ban đầu', 'Resolve the initial velocity') },
      { tex: 'x = v_x\\,t,\\quad y = h_0 + v_{0y}t - \\tfrac{1}{2} g t^2', name: b('Phương trình chuyển động', 'Equations of motion') },
      { tex: 'L = v_x\\, t_{\\text{bay}},\\quad H = h_0 + \\dfrac{v_{0y}^2}{2g}', name: b('Tầm xa, độ cao cực đại', 'Range, maximum height') },
    ],
    results: [
      { sym: 'v_x', name: b('Vận tốc theo phương ngang', 'Horizontal velocity'), unit: u.ms, v: 'vx', d: 2, tex: 'v_0\\cos\\alpha', sub: '#v0\\cdot\\cos #angle^\\circ' },
      { sym: 'v_{0y}', name: b('Vận tốc ban đầu theo phương đứng', 'Initial vertical velocity'), unit: u.ms, v: 'vy0', d: 2, tex: 'v_0\\sin\\alpha', sub: '#v0\\cdot\\sin #angle^\\circ' },
      { sym: 't_{\\text{bay}}', name: b('Thời gian bay (khi y = 0)', 'Flight time (when y = 0)'), unit: u.s, v: 'T', d: 2, tex: '\\dfrac{v_{0y} + \\sqrt{v_{0y}^2 + 2gh_0}}{g}', sub: '\\dfrac{#vy0 + \\sqrt{#vy0^2 + 2\\cdot #g\\cdot #h0}}{#g}' },
      { sym: 'L', name: b('Tầm xa', 'Range'), unit: u.m, v: 'L', d: 1, tex: 'v_x\\, t_{\\text{bay}}', sub: '#vx\\cdot #T' },
      { sym: 'H', name: b('Độ cao cực đại', 'Maximum height'), unit: u.m, v: 'H', d: 1, tex: 'h_0 + \\dfrac{v_{0y}^2}{2g}', sub: '#h0 + \\dfrac{#vy0^2}{2\\cdot #g}' },
    ],
  },

  forces: {
    question: b('Hai lực F₁, F₂ cùng kéo một vòng. Hợp lực lớn bao nhiêu và hướng thế nào?', 'Two forces F₁ and F₂ pull a ring. How big is the resultant and which way does it point?'),
    vars: (p) => {
      const a = p.alpha * deg, x = p.F1 + p.F2 * Math.cos(a), y = p.F2 * Math.sin(a);
      return { F: Math.hypot(x, y), beta: Math.atan2(y, x) / deg, fx: x, fy: y };
    },
    given: [
      { key: 'F1', sym: 'F_1', name: b('Lực thứ nhất', 'First force'), unit: u.N },
      { key: 'F2', sym: 'F_2', name: b('Lực thứ hai', 'Second force'), unit: u.N },
      { key: 'alpha', sym: '\\alpha', name: b('Góc giữa hai lực', 'Angle between them'), unit: u.deg },
    ],
    laws: [
      { tex: '\\vec F = \\vec F_1 + \\vec F_2', name: b('Quy tắc hình bình hành', 'Parallelogram rule') },
      { tex: 'F = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\alpha}', name: b('Độ lớn hợp lực', 'Size of the resultant') },
      { tex: '|F_1 - F_2| \\le F \\le F_1 + F_2', name: b('Giới hạn của hợp lực', 'Limits of the resultant') },
      { tex: '\\vec F_3 = -\\vec F \\;\\Rightarrow\\; \\vec F_1 + \\vec F_2 + \\vec F_3 = \\vec 0', name: b('Điều kiện cân bằng', 'Equilibrium') },
    ],
    results: [
      { sym: 'F', name: b('Độ lớn hợp lực', 'Resultant'), unit: u.N, v: 'F', d: 2, tex: '\\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\alpha}', sub: '\\sqrt{#F1^2 + #F2^2 + 2\\cdot #F1\\cdot #F2\\cdot\\cos #alpha^\\circ}' },
      { sym: '\\beta', name: b('Góc giữa F và F₁', 'Angle between F and F₁'), unit: u.deg, v: 'beta', d: 1, tex: '\\arctan\\dfrac{F_2\\sin\\alpha}{F_1 + F_2\\cos\\alpha}', sub: '\\arctan\\dfrac{#fy}{#fx}' },
    ],
  },

  inertia: {
    question: b('Đẩy khối hộp một cái rồi buông tay. Khối hộp đi được bao xa? Nếu không có ma sát thì sao?', 'Give the box one push and let go. How far does it slide? What if there is no friction?'),
    vars: (p, s) => {
      const fms = p.mu * p.m * G, a1 = Math.max(0, (p.F - fms) / p.m), v1 = a1 * 0.5;
      return { fms, a1, v1, a2: -p.mu * G, ss: p.mu > 0 ? (v1 * v1) / (2 * p.mu * G) : Infinity, v: s.v, x: s.x };
    },
    given: [
      { key: 'F', sym: 'F', name: b('Lực đẩy (trong 0,5 s)', 'Push force (for 0.5 s)'), unit: u.N },
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
      { key: 'mu', sym: '\\mu', name: b('Hệ số ma sát của mặt sàn', 'Friction coefficient of the floor'), unit: u.none },
    ],
    laws: [
      { tex: 'F_{\\text{ms}} = \\mu\\, m g', name: b('Lực ma sát', 'Friction') },
      { tex: 'a_1 = \\dfrac{F - F_{\\text{ms}}}{m},\\quad v_1 = a_1 t_{\\text{đ}}', name: b('Khi đang đẩy (t_đ = 0,5 s)', 'While pushing (t = 0.5 s)') },
      { tex: 'a_2 = -\\mu g,\\quad s = \\dfrac{v_1^2}{2\\mu g}', name: b('Sau khi buông tay', 'After letting go') },
      { tex: 'F_{\\text{hl}} = 0 \\;\\Rightarrow\\; v = \\text{hằng số}', name: b('Định luật 1 Newton (khi μ = 0)', "Newton's first law (μ = 0)") },
    ],
    results: [
      { sym: 'F_{\\text{ms}}', name: b('Lực ma sát', 'Friction force'), unit: u.N, v: 'fms', d: 2, tex: '\\mu\\, m g', sub: `#mu\\cdot #m\\cdot ${g98}` },
      { sym: 'a_1', name: b('Gia tốc khi đẩy', 'Acceleration while pushing'), unit: u.ms2, v: 'a1', d: 2, tex: '\\dfrac{F - F_{\\text{ms}}}{m}', sub: '\\dfrac{#F - #fms}{#m}', when: (x) => x.a1 > 0, otherwise: b('F ≤ Fms: đẩy không nhúc nhích', 'F ≤ friction: the box does not move') },
      { sym: 'v_1', name: b('Vận tốc lúc buông tay', 'Speed when released'), unit: u.ms, v: 'v1', d: 2, tex: 'a_1 t_{\\text{đ}}', sub: '#a1\\cdot 0{,}5' },
      { sym: 'a_2', name: b('Gia tốc khi trượt', 'Acceleration while sliding'), unit: u.ms2, v: 'a2', d: 2, tex: '-\\mu g', sub: `-#mu\\cdot ${g98}` },
      { sym: 's', name: b('Quãng đường trượt sau khi buông', 'Sliding distance after release'), unit: u.m, v: 'ss', d: 1, tex: '\\dfrac{v_1^2}{2\\mu g}', sub: `\\dfrac{#v1^2}{2\\cdot #mu\\cdot ${g98}}`, when: (x) => x.mu > 0, otherwise: b('μ = 0: không có lực cản, khối hộp trượt mãi với vận tốc không đổi', 'μ = 0: nothing slows it, the box slides forever at constant speed') },
    ],
  },

  newton2: {
    question: b('Đẩy xe bằng lực F. Gia tốc của xe phụ thuộc vào lực và khối lượng như thế nào?', 'Push a cart with force F. How does its acceleration depend on the force and the mass?'),
    vars: (p, s) => {
      const fms = p.mu * p.m * G, moving = p.F > fms, fhl = moving ? p.F - fms : 0;
      return { fms, fhl, a: fhl / p.m, t: s.t, v: s.v };
    },
    given: [
      { key: 'F', sym: 'F', name: b('Lực đẩy', 'Applied force'), unit: u.N },
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
      { key: 'mu', sym: '\\mu', name: b('Hệ số ma sát', 'Friction coefficient'), unit: u.none },
    ],
    laws: [
      { tex: '\\vec a = \\dfrac{\\vec F_{\\text{hl}}}{m}', name: b('Định luật 2 Newton', "Newton's second law") },
      { tex: 'F_{\\text{hl}} = F - F_{\\text{ms}},\\quad F_{\\text{ms}} = \\mu m g', name: b('Hợp lực theo phương ngang', 'Net horizontal force') },
      { tex: 'v = a\\,t', name: b('Vận tốc (xuất phát từ nghỉ)', 'Velocity (from rest)') },
    ],
    results: [
      { sym: 'F_{\\text{ms}}', name: b('Lực ma sát', 'Friction force'), unit: u.N, v: 'fms', d: 2, tex: '\\mu m g', sub: `#mu\\cdot #m\\cdot ${g98}` },
      { sym: 'F_{\\text{hl}}', name: b('Hợp lực', 'Net force'), unit: u.N, v: 'fhl', d: 2, tex: 'F - F_{\\text{ms}}', sub: '#F - #fms', when: (x) => x.F > x.fms, otherwise: b('F ≤ Fms: xe đứng yên, hợp lực bằng 0', 'F ≤ friction: the cart stays still, net force is 0') },
      { sym: 'a', name: nm.a, unit: u.ms2, v: 'a', d: 2, tex: '\\dfrac{F_{\\text{hl}}}{m}', sub: '\\dfrac{#fhl}{#m}' },
      { sym: 'v', name: b('Vận tốc ở thời điểm t', 'Velocity at time t'), unit: u.ms, v: 'v', d: 2, tex: 'a\\,t', sub: '#a\\cdot #t' },
    ],
  },

  newton3: {
    question: b('Hai bạn trượt băng đẩy nhau. Ai chịu lực lớn hơn? Ai trượt nhanh hơn?', 'Two skaters push each other. Who feels the bigger force? Who moves faster?'),
    vars: (p) => ({ aA: p.F / p.m1, aB: p.F / p.m2, vA: (p.F / p.m1) * 0.4, vB: (p.F / p.m2) * 0.4 }),
    given: [
      { key: 'm1', sym: 'm_A', name: b('Khối lượng bạn A', 'Mass of skater A'), unit: u.kg },
      { key: 'm2', sym: 'm_B', name: b('Khối lượng bạn B', 'Mass of skater B'), unit: u.kg },
      { key: 'F', sym: 'F', name: b('Lực đẩy (trong 0,4 s)', 'Push force (for 0.4 s)'), unit: u.N },
    ],
    laws: [
      { tex: '\\vec F_{AB} = -\\vec F_{BA}', name: b('Định luật 3 Newton: hai lực bằng nhau, ngược chiều', "Newton's third law: equal and opposite") },
      { tex: 'a = \\dfrac{F}{m},\\quad v = a\\, t_{\\text{đ}}', name: b('Mỗi bạn tăng tốc theo định luật 2', 'Each skater accelerates by the second law') },
      { tex: '\\dfrac{v_A}{v_B} = \\dfrac{m_B}{m_A}', name: b('Người nhẹ hơn trượt nhanh hơn', 'The lighter one moves faster') },
    ],
    results: [
      { sym: 'a_A', name: b('Gia tốc của A khi đẩy', 'Acceleration of A'), unit: u.ms2, v: 'aA', d: 2, tex: '\\dfrac{F}{m_A}', sub: '\\dfrac{#F}{#m1}' },
      { sym: 'a_B', name: b('Gia tốc của B khi đẩy', 'Acceleration of B'), unit: u.ms2, v: 'aB', d: 2, tex: '\\dfrac{F}{m_B}', sub: '\\dfrac{#F}{#m2}' },
      { sym: 'v_A', name: b('Tốc độ của A sau khi đẩy', 'Speed of A after the push'), unit: u.ms, v: 'vA', d: 2, tex: 'a_A t_{\\text{đ}}', sub: '#aA\\cdot 0{,}4' },
      { sym: 'v_B', name: b('Tốc độ của B sau khi đẩy', 'Speed of B after the push'), unit: u.ms, v: 'vB', d: 2, tex: 'a_B t_{\\text{đ}}', sub: '#aB\\cdot 0{,}4' },
    ],
  },

  tension: {
    question: b('Treo vật bằng hai sợi dây xiên. Dây chịu lực căng bao nhiêu? Dây càng xiên thì sao?', 'A load hangs from two slanted ropes. What is the tension in each? What happens as they slant more?'),
    vars: (p) => ({ P: p.m * p.g, T: (p.m * p.g) / (2 * Math.cos(p.alpha * deg)) }),
    given: [
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
      { key: 'alpha', sym: '\\alpha', name: b('Góc giữa dây và phương thẳng đứng', 'Rope angle from vertical'), unit: u.deg },
      { key: 'g', sym: 'g', name: nm.g, unit: u.ms2 },
    ],
    laws: [
      { tex: 'P = m g', name: b('Trọng lực', 'Weight') },
      { tex: '\\vec P + \\vec T_1 + \\vec T_2 = \\vec 0 \\;\\Rightarrow\\; 2T\\cos\\alpha = P', name: b('Điều kiện cân bằng', 'Equilibrium') },
      { tex: 'T = \\dfrac{m g}{2\\cos\\alpha}', name: b('Lực căng mỗi dây', 'Tension in each rope') },
    ],
    results: [
      { sym: 'P', name: b('Trọng lực', 'Weight'), unit: u.N, v: 'P', d: 1, tex: 'm g', sub: '#m\\cdot #g' },
      { sym: 'T', name: b('Lực căng mỗi dây', 'Tension in each rope'), unit: u.N, v: 'T', d: 1, tex: '\\dfrac{m g}{2\\cos\\alpha}', sub: '\\dfrac{#P}{2\\cdot\\cos #alpha^\\circ}' },
    ],
  },

  friction: {
    question: b('Kéo khối gỗ bằng lực F. Lực phải lớn bao nhiêu để khối gỗ bắt đầu trượt? Khi trượt, gia tốc bao nhiêu?', 'Pull a block with force F. How big must F be to make it slide? Then what is its acceleration?'),
    vars: (p, s) => {
      const PAIRS: Record<string, [number, number]> = { wood: [0.5, 0.3], rubber: [0.9, 0.7], steel: [0.1, 0.03] };
      const [mun, mut] = PAIRS[p.pair], N = p.m * G;
      return { mun, mut, N, fsm: mun * N, fk: mut * N, a: s.moving ? (p.F - mut * N) / p.m : 0, moving: s.moving ? 1 : 0 };
    },
    given: [
      { key: 'F', sym: 'F', name: nm.F, unit: u.N },
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
      { key: 'pair', sym: '\\mu_n', name: b('Hệ số ma sát nghỉ', 'Static friction coefficient'), unit: u.none, v: 'mun' },
      { key: 'pair', sym: '\\mu_t', name: b('Hệ số ma sát trượt', 'Kinetic friction coefficient'), unit: u.none, v: 'mut' },
    ],
    laws: [
      { tex: 'N = m g', name: b('Áp lực trên mặt ngang', 'Normal force on a level floor') },
      { tex: 'F_{\\text{msn}} \\le \\mu_n N', name: b('Ma sát nghỉ (vật còn đứng yên)', 'Static friction (at rest)') },
      { tex: 'F_{\\text{mst}} = \\mu_t N', name: b('Ma sát trượt (không phụ thuộc diện tích tiếp xúc)', 'Kinetic friction (does not depend on area)') },
      { tex: 'a = \\dfrac{F - F_{\\text{mst}}}{m}', name: b('Gia tốc khi trượt', 'Acceleration while sliding') },
    ],
    results: [
      { sym: 'N', name: b('Áp lực', 'Normal force'), unit: u.N, v: 'N', d: 1, tex: 'm g', sub: `#m\\cdot ${g98}` },
      { sym: 'F_{\\text{msn\\,max}}', name: b('Ma sát nghỉ cực đại (lực cần để bắt đầu trượt)', 'Max static friction (force needed to start)'), unit: u.N, v: 'fsm', d: 1, tex: '\\mu_n N', sub: '#mun\\cdot #N' },
      { sym: 'F_{\\text{mst}}', name: b('Ma sát trượt', 'Kinetic friction'), unit: u.N, v: 'fk', d: 1, tex: '\\mu_t N', sub: '#mut\\cdot #N' },
      { sym: 'a', name: b('Gia tốc khi trượt', 'Acceleration while sliding'), unit: u.ms2, v: 'a', d: 2, tex: '\\dfrac{F - F_{\\text{mst}}}{m}', sub: '\\dfrac{#F - #fk}{#m}', when: (x) => x.moving > 0, otherwise: b('Vật chưa trượt: F chưa vượt quá ma sát nghỉ cực đại', 'Not sliding: F has not exceeded the max static friction') },
    ],
  },

  drag: {
    question: b('Người nhảy dù rơi nhanh dần rồi đạt tốc độ không đổi. Vì sao? Tốc độ đó bằng bao nhiêu?', 'A skydiver speeds up, then falls at a steady speed. Why? What is that speed?'),
    vars: (p, s) => {
      const k = s.open ? 18 : 0.25;
      return { k, v: s.v, P: p.m * G, Fc: k * s.v * s.v, a: G - (k * s.v * s.v) / p.m, vgh: Math.sqrt((p.m * G) / k) };
    },
    given: [
      { key: 'm', sym: 'm', name: b('Khối lượng (cả dù)', 'Mass (with gear)'), unit: u.kg },
      { key: 'tOpen', sym: 't_{\\text{mở}}', name: b('Thời điểm mở dù', 'Parachute opens at'), unit: u.s },
    ],
    laws: [
      { tex: 'F_c = k v^2', name: b('Lực cản không khí (k = 0,25 kg/m khi chưa mở dù; 18 kg/m khi mở dù)', 'Air drag (k = 0.25 kg/m closed; 18 kg/m open)') },
      { tex: 'm a = m g - k v^2', name: b('Định luật 2 Newton', "Newton's second law") },
      { tex: 'a = 0 \\;\\Rightarrow\\; v_{\\text{gh}} = \\sqrt{\\dfrac{m g}{k}}', name: b('Tốc độ giới hạn', 'Terminal velocity') },
    ],
    results: [
      { sym: 'v', name: b('Tốc độ lúc này', 'Speed now'), unit: u.ms, v: 'v', d: 1, measured: true },
      { sym: 'P', name: b('Trọng lực', 'Weight'), unit: u.N, v: 'P', d: 0, tex: 'm g', sub: `#m\\cdot ${g98}` },
      { sym: 'F_c', name: b('Lực cản lúc này', 'Drag now'), unit: u.N, v: 'Fc', d: 0, tex: 'k v^2', sub: '#k\\cdot #v^2' },
      { sym: 'a', name: b('Gia tốc lúc này', 'Acceleration now'), unit: u.ms2, v: 'a', d: 2, tex: 'g - \\dfrac{k v^2}{m}', sub: `${g98} - \\dfrac{#k\\cdot #v^2}{#m}` },
      { sym: 'v_{\\text{gh}}', name: b('Tốc độ giới hạn', 'Terminal velocity'), unit: u.ms, v: 'vgh', d: 1, tex: '\\sqrt{\\dfrac{m g}{k}}', sub: `\\sqrt{\\dfrac{#m\\cdot ${g98}}{#k}}` },
    ],
  },

  torque: {
    question: b('Đặt hai vật lên hai bên đòn bập bênh. Đặt thế nào thì đòn cân bằng?', 'Put two loads on a seesaw. Where must they be for it to balance?'),
    vars: (p) => ({ M1: p.m1 * G * p.d1, M2: p.m2 * G * p.d2, dd: (p.m1 * p.d1) / p.m2 }),
    given: [
      { key: 'm1', sym: 'm_1', name: b('Khối lượng bên trái', 'Left mass'), unit: u.kg },
      { key: 'd1', sym: 'd_1', name: b('Cánh tay đòn bên trái', 'Left lever arm'), unit: u.m },
      { key: 'm2', sym: 'm_2', name: b('Khối lượng bên phải', 'Right mass'), unit: u.kg },
      { key: 'd2', sym: 'd_2', name: b('Cánh tay đòn bên phải', 'Right lever arm'), unit: u.m },
    ],
    laws: [
      { tex: 'M = F d', name: b('Moment lực', 'Moment of a force') },
      { tex: 'M_1 = M_2 \\;\\Leftrightarrow\\; m_1 g d_1 = m_2 g d_2', name: b('Quy tắc moment (điều kiện cân bằng)', 'Principle of moments (balance)') },
    ],
    results: [
      { sym: 'M_1', name: b('Moment bên trái', 'Left moment'), unit: u.Nm, v: 'M1', d: 1, tex: 'm_1 g d_1', sub: `#m1\\cdot ${g98}\\cdot #d1` },
      { sym: 'M_2', name: b('Moment bên phải', 'Right moment'), unit: u.Nm, v: 'M2', d: 1, tex: 'm_2 g d_2', sub: `#m2\\cdot ${g98}\\cdot #d2` },
      { sym: 'd_2', name: b('Cánh tay đòn phải cần để cân bằng', 'Right arm needed to balance'), unit: u.m, v: 'dd', d: 2, tex: '\\dfrac{m_1 d_1}{m_2}', sub: '\\dfrac{#m1\\cdot #d1}{#m2}' },
    ],
  },

  'work-power': {
    question: b('Kéo thùng hàng bằng dây xiên góc α. Lực kéo sinh công bao nhiêu? Công suất bao nhiêu?', 'Pull a crate with a rope at angle α. How much work does the force do? What is the power?'),
    vars: (p, s) => {
      const c = Math.cos(p.alpha * deg);
      return { sx: s.x, t: s.t, A: p.F * s.x * c, P: p.F * p.v * c, A10: p.F * 10 * c };
    },
    given: [
      { key: 'F', sym: 'F', name: nm.F, unit: u.N },
      { key: 'alpha', sym: '\\alpha', name: b('Góc giữa dây và phương ngang', 'Rope angle'), unit: u.deg },
      { key: 'v', sym: 'v', name: b('Tốc độ kéo đều', 'Steady speed'), unit: u.ms },
    ],
    laws: [
      { tex: 'A = F s\\cos\\alpha', name: b('Công cơ học', 'Mechanical work') },
      { tex: '\\mathscr{P} = \\dfrac{A}{t} = F v\\cos\\alpha', name: b('Công suất', 'Power') },
    ],
    results: [
      { sym: 's', name: b('Độ dịch chuyển', 'Displacement'), unit: u.m, v: 'sx', d: 1, measured: true },
      { sym: 'A', name: b('Công đã thực hiện', 'Work done so far'), unit: u.J, v: 'A', d: 0, tex: 'F s\\cos\\alpha', sub: '#F\\cdot #sx\\cdot\\cos #alpha^\\circ' },
      { sym: '\\mathscr{P}', name: b('Công suất', 'Power'), unit: u.W, v: 'P', d: 1, tex: 'F v\\cos\\alpha', sub: '#F\\cdot #v\\cdot\\cos #alpha^\\circ' },
      { sym: 'A_{10\\,m}', name: b('Công trên cả quãng 10 m', 'Work over the full 10 m'), unit: u.J, v: 'A10', d: 0, tex: 'F\\cdot 10\\cdot\\cos\\alpha', sub: '#F\\cdot 10\\cdot\\cos #alpha^\\circ' },
    ],
  },

  energy: {
    question: b('Thả viên bi trong máng cong. Động năng và thế năng chuyển hoá thế nào? Cơ năng có được bảo toàn không?', 'Release a ball in a curved track. How do kinetic and potential energy change? Is mechanical energy conserved?'),
    vars: (p, s) => {
      const R = 10, v = Math.abs(s.om) * R, hc = R * (1 - Math.cos(s.th)), Wd = 0.5 * p.m * v * v, Wt = p.m * G * hc;
      return { v, hc, Wd, Wt, W: Wd + Wt, W0: p.m * G * p.h, H: ((Wd + Wt) / (p.m * G * p.h)) * 100, vmax: Math.sqrt(2 * G * p.h) };
    },
    given: [
      { key: 'h', sym: 'h_0', name: b('Độ cao thả', 'Release height'), unit: u.m, v: 'h' },
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
      { key: 'mu', sym: '\\mu', name: b('Hệ số ma sát', 'Friction coefficient'), unit: u.none },
    ],
    laws: [
      { tex: 'W_{\\text{đ}} = \\tfrac{1}{2} m v^2', name: b('Động năng', 'Kinetic energy') },
      { tex: 'W_t = m g h', name: b('Thế năng trọng trường (mốc ở đáy máng)', 'Gravitational PE (zero at the bottom)') },
      { tex: 'W = W_{\\text{đ}} + W_t = \\text{hằng số}', name: b('Bảo toàn cơ năng (khi không có ma sát)', 'Conservation (no friction)') },
      { tex: 'H = \\dfrac{W}{W_0}\\cdot 100\\%', name: b('Hiệu suất (phần cơ năng còn lại)', 'Efficiency (energy kept)') },
    ],
    results: [
      { sym: 'W_0', name: b('Cơ năng ban đầu', 'Initial energy'), unit: u.J, v: 'W0', d: 1, tex: 'm g h_0', sub: `#m\\cdot ${g98}\\cdot #h` },
      { sym: 'W_{\\text{đ}}', name: b('Động năng lúc này', 'Kinetic energy now'), unit: u.J, v: 'Wd', d: 1, tex: '\\tfrac{1}{2} m v^2', sub: '\\tfrac{1}{2}\\cdot #m\\cdot #v^2' },
      { sym: 'W_t', name: b('Thế năng lúc này', 'Potential energy now'), unit: u.J, v: 'Wt', d: 1, tex: 'm g h', sub: `#m\\cdot ${g98}\\cdot #hc` },
      { sym: 'W', name: b('Cơ năng lúc này', 'Mechanical energy now'), unit: u.J, v: 'W', d: 1, tex: 'W_{\\text{đ}} + W_t', sub: '#Wd + #Wt' },
      { sym: 'H', name: b('Hiệu suất', 'Efficiency'), unit: u.pct, v: 'H', d: 1, tex: '\\dfrac{W}{W_0}\\cdot 100\\%', sub: '\\dfrac{#W}{#W0}\\cdot 100\\%' },
      { sym: 'v_{\\text{max}}', name: b('Tốc độ ở đáy (nếu không ma sát)', 'Speed at the bottom (no friction)'), unit: u.ms, v: 'vmax', d: 2, tex: '\\sqrt{2 g h_0}', sub: `\\sqrt{2\\cdot ${g98}\\cdot #h}` },
    ],
  },

  collision: {
    question: b('Hai xe va chạm. Sau va chạm mỗi xe chuyển động với vận tốc bao nhiêu? Đại lượng nào được bảo toàn?', 'Two carts collide. What are their velocities afterwards? What is conserved?'),
    vars: (p, s) => {
      const [a1, a2] = after(p);
      const Kb = 0.5 * p.m1 * p.v1 ** 2 + 0.5 * p.m2 * p.v2 ** 2, Ka = 0.5 * p.m1 * a1 ** 2 + 0.5 * p.m2 * a2 ** 2;
      return { pb: p.m1 * p.v1 + p.m2 * p.v2, a1, a2, pa: p.m1 * a1 + p.m2 * a2, Kb, Ka, dK: Kb - Ka, u1: s.u1, u2: s.u2 };
    },
    given: [
      { key: 'm1', sym: 'm_1', name: b('Khối lượng xe 1', 'Mass of cart 1'), unit: u.kg },
      { key: 'v1', sym: 'v_1', name: b('Vận tốc xe 1', 'Velocity of cart 1'), unit: u.ms },
      { key: 'm2', sym: 'm_2', name: b('Khối lượng xe 2', 'Mass of cart 2'), unit: u.kg },
      { key: 'v2', sym: 'v_2', name: b('Vận tốc xe 2', 'Velocity of cart 2'), unit: u.ms },
    ],
    laws: (p) => [
      { tex: '\\vec p = m\\vec v', name: b('Động lượng', 'Momentum') },
      { tex: 'm_1 v_1 + m_2 v_2 = m_1 v_1\' + m_2 v_2\'', name: b('Bảo toàn động lượng (hệ kín)', 'Conservation of momentum') },
      p.type === 'stick'
        ? { tex: 'v\' = \\dfrac{m_1 v_1 + m_2 v_2}{m_1 + m_2}', name: b('Va chạm mềm: hai xe dính vào nhau', 'Inelastic: the carts stick together') }
        : { tex: 'v_1\' = \\dfrac{(m_1 - m_2)v_1 + 2m_2v_2}{m_1 + m_2},\\; v_2\' = \\dfrac{(m_2 - m_1)v_2 + 2m_1v_1}{m_1 + m_2}', name: b('Va chạm đàn hồi: bảo toàn cả động năng', 'Elastic: kinetic energy is also conserved') },
    ],
    results: (p) => [
      { sym: 'p', name: b('Tổng động lượng trước va chạm', 'Total momentum before'), unit: u.p, v: 'pb', d: 2, tex: 'm_1 v_1 + m_2 v_2', sub: '#m1\\cdot #v1 + #m2\\cdot #v2' },
      p.type === 'stick'
        ? { sym: 'v\'', name: b('Vận tốc chung sau va chạm', 'Common velocity after'), unit: u.ms, v: 'a1', d: 2, tex: '\\dfrac{m_1 v_1 + m_2 v_2}{m_1 + m_2}', sub: '\\dfrac{#pb}{#m1 + #m2}' }
        : { sym: 'v_1\'', name: b('Vận tốc xe 1 sau va chạm', 'Cart 1 after'), unit: u.ms, v: 'a1', d: 2, tex: '\\dfrac{(m_1 - m_2)v_1 + 2m_2v_2}{m_1 + m_2}', sub: '\\dfrac{(#m1 - #m2)\\cdot #v1 + 2\\cdot #m2\\cdot #v2}{#m1 + #m2}' },
      ...(p.type === 'stick' ? [] : [{ sym: 'v_2\'', name: b('Vận tốc xe 2 sau va chạm', 'Cart 2 after'), unit: u.ms, v: 'a2', d: 2, tex: '\\dfrac{(m_2 - m_1)v_2 + 2m_1v_1}{m_1 + m_2}', sub: '\\dfrac{(#m2 - #m1)\\cdot #v2 + 2\\cdot #m1\\cdot #v1}{#m1 + #m2}' }]),
      { sym: 'p\'', name: b('Tổng động lượng sau va chạm', 'Total momentum after'), unit: u.p, v: 'pa', d: 2, tex: 'm_1 v_1\' + m_2 v_2\'', sub: '#m1\\cdot #a1 + #m2\\cdot #a2' },
      { sym: '\\Delta W_{\\text{đ}}', name: b('Động năng bị mất (thành nhiệt, âm thanh)', 'Kinetic energy lost (to heat, sound)'), unit: u.J, v: 'dK', d: 2, tex: 'W_{\\text{đ}} - W_{\\text{đ}}\'', sub: '#Kb - #Ka' },
    ],
  },

  circular: {
    question: b('Quay quả bóng buộc dây theo đường tròn. Lực nào giữ bóng chuyển động tròn? Lực đó lớn bao nhiêu?', 'Swing a ball on a string in a circle. What force keeps it moving in a circle, and how big is it?'),
    vars: (p) => ({ w: p.v / p.r, T: (2 * Math.PI * p.r) / p.v, f: p.v / (2 * Math.PI * p.r), aht: (p.v * p.v) / p.r, Fht: (p.m * p.v * p.v) / p.r }),
    given: [
      { key: 'r', sym: 'r', name: b('Bán kính quỹ đạo', 'Radius'), unit: u.m },
      { key: 'v', sym: 'v', name: b('Tốc độ', 'Speed'), unit: u.ms },
      { key: 'm', sym: 'm', name: nm.m, unit: u.kg },
    ],
    laws: [
      { tex: '\\omega = \\dfrac{v}{r},\\quad T = \\dfrac{2\\pi}{\\omega},\\quad f = \\dfrac{1}{T}', name: b('Tốc độ góc, chu kì, tần số', 'Angular speed, period, frequency') },
      { tex: 'a_{\\text{ht}} = \\dfrac{v^2}{r} = \\omega^2 r', name: b('Gia tốc hướng tâm', 'Centripetal acceleration') },
      { tex: 'F_{\\text{ht}} = m a_{\\text{ht}} = \\dfrac{m v^2}{r}', name: b('Lực hướng tâm (do lực căng dây gây ra)', 'Centripetal force (from the string)') },
    ],
    results: [
      { sym: '\\omega', name: b('Tốc độ góc', 'Angular speed'), unit: u.rad, v: 'w', d: 2, tex: '\\dfrac{v}{r}', sub: '\\dfrac{#v}{#r}' },
      { sym: 'T', name: b('Chu kì', 'Period'), unit: u.s, v: 'T', d: 2, tex: '\\dfrac{2\\pi r}{v}', sub: '\\dfrac{2\\pi\\cdot #r}{#v}' },
      { sym: 'a_{\\text{ht}}', name: b('Gia tốc hướng tâm', 'Centripetal acceleration'), unit: u.ms2, v: 'aht', d: 2, tex: '\\dfrac{v^2}{r}', sub: '\\dfrac{#v^2}{#r}' },
      { sym: 'F_{\\text{ht}}', name: b('Lực hướng tâm', 'Centripetal force'), unit: u.N, v: 'Fht', d: 2, tex: '\\dfrac{m v^2}{r}', sub: '\\dfrac{#m\\cdot #v^2}{#r}' },
    ],
  },

  spring: {
    question: b('Treo vật vào lò xo. Lò xo dãn bao nhiêu? Lực đàn hồi liên hệ với độ dãn thế nào?', 'Hang a mass on a spring. How much does it stretch? How is the spring force related to the extension?'),
    vars: (p, s) => ({ P: p.m * G, dl: (p.m * G) / p.k, dlcm: ((p.m * G) / p.k) * 100, x: s.x }),
    given: [
      { key: 'm', sym: 'm', name: b('Khối lượng vật treo', 'Hanging mass'), unit: u.kg },
      { key: 'k', sym: 'k', name: b('Độ cứng của lò xo', 'Spring constant'), unit: u.Nm1 },
    ],
    laws: [
      { tex: 'F_{\\text{đh}} = k\\,|\\Delta l|', name: b('Định luật Hooke (trong giới hạn đàn hồi)', "Hooke's law (within the elastic limit)") },
      { tex: 'F_{\\text{đh}} = P \\;\\Rightarrow\\; k\\Delta l = m g \\;\\Rightarrow\\; \\Delta l = \\dfrac{m g}{k}', name: b('Khi vật nằm cân bằng', 'At equilibrium') },
    ],
    results: [
      { sym: 'P', name: b('Trọng lực của vật', 'Weight'), unit: u.N, v: 'P', d: 2, tex: 'm g', sub: `#m\\cdot ${g98}` },
      { sym: '\\Delta l', name: b('Độ dãn khi cân bằng', 'Extension at equilibrium'), unit: u.m, v: 'dl', d: 3, tex: '\\dfrac{m g}{k}', sub: '\\dfrac{#P}{#k}', when: (x) => x.dl <= 0.4, otherwise: b('Δl > 0,4 m: vượt giới hạn đàn hồi, lò xo bị hỏng', 'Δl > 0.4 m: beyond the elastic limit, the spring is damaged') },
      { sym: 'F_{\\text{đh}}', name: b('Lực đàn hồi khi cân bằng', 'Spring force at equilibrium'), unit: u.N, v: 'P', d: 2, tex: 'k\\,\\Delta l', sub: '#k\\cdot #dl', when: (x) => x.dl <= 0.4, otherwise: b('Không áp dụng được định luật Hooke', "Hooke's law no longer applies") },
    ],
  },

  pressure: {
    question: b('Áp suất trong chất lỏng ở độ sâu h bằng bao nhiêu? Nó phụ thuộc những gì?', 'What is the pressure at depth h in a liquid? What does it depend on?'),
    vars: (p) => {
      const RHO: Record<string, number> = { water: 1000, sea: 1030, oil: 920, honey: 1420 };
      const rho = RHO[p.liq], pl = rho * G * p.h, pa = p.atm ? 101325 : 0;
      return { rho, pl, pa, P: pa + pl };
    },
    given: [
      { key: 'h', sym: 'h', name: b('Độ sâu', 'Depth'), unit: u.m },
      { key: 'liq', sym: '\\rho', name: b('Khối lượng riêng chất lỏng', 'Density of the liquid'), unit: u.rho, v: 'rho' },
      { key: 'atm', sym: 'p_a', name: b('Áp suất khí quyển', 'Air pressure'), unit: u.Pa, v: 'pa' },
    ],
    laws: [
      { tex: '\\rho = \\dfrac{m}{V}', name: b('Khối lượng riêng', 'Density') },
      { tex: 'p = p_a + \\rho g h', name: b('Áp suất ở độ sâu h', 'Pressure at depth h') },
      { tex: '\\Delta p = \\rho g\\,\\Delta h', name: b('Chênh lệch áp suất giữa hai điểm', 'Pressure difference between two points') },
    ],
    results: [
      { sym: '\\rho g h', name: b('Áp suất do chất lỏng gây ra', 'Pressure due to the liquid'), unit: u.Pa, v: 'pl', d: 0, tex: '\\rho g h', sub: `#rho\\cdot ${g98}\\cdot #h` },
      { sym: 'p', name: b('Áp suất tại cảm biến', 'Pressure at the sensor'), unit: u.Pa, v: 'P', d: 0, tex: 'p_a + \\rho g h', sub: '#pa + #pl' },
    ],
  },

  /* ---------------- LỚP 11 ---------------- */
  pendulum: {
    question: b('Chu kì dao động của con lắc đơn phụ thuộc vào chiều dài, khối lượng hay biên độ?', 'Does the period of a pendulum depend on its length, its mass or its amplitude?'),
    vars: (p, s) => {
      const T = 2 * Math.PI * Math.sqrt(p.L / p.g);
      return { T, f: 1 / T, w: (2 * Math.PI) / T, Tm: s.Tm === null ? NaN : s.Tm };
    },
    given: [
      { key: 'L', sym: 'l', name: b('Chiều dài dây', 'Length'), unit: u.m, v: 'L' },
      { key: 'th0', sym: '\\alpha_0', name: b('Biên độ góc', 'Angular amplitude'), unit: u.deg },
      { key: 'm', sym: 'm', name: b('Khối lượng quả nặng', 'Mass of the bob'), unit: u.kg },
      { key: 'g', sym: 'g', name: nm.g, unit: u.ms2 },
    ],
    laws: [
      { tex: '\\omega = \\sqrt{\\dfrac{g}{l}}', name: b('Tần số góc (dao động nhỏ)', 'Angular frequency (small swings)') },
      { tex: 'T = 2\\pi\\sqrt{\\dfrac{l}{g}},\\quad f = \\dfrac{1}{T}', name: b('Chu kì, tần số: không phụ thuộc m', 'Period, frequency: independent of m') },
    ],
    results: [
      { sym: 'T', name: b('Chu kì (công thức)', 'Period (formula)'), unit: u.s, v: 'T', d: 3, tex: '2\\pi\\sqrt{\\dfrac{l}{g}}', sub: '2\\pi\\sqrt{\\dfrac{#L}{#g}}' },
      { sym: 'f', name: b('Tần số', 'Frequency'), unit: u.Hz, v: 'f', d: 3, tex: '\\dfrac{1}{T}', sub: '\\dfrac{1}{#T}' },
      { sym: 'T_{\\text{đo}}', name: b('Chu kì đo trên mô phỏng', 'Period measured in the simulation'), unit: u.s, v: 'Tm', d: 3, measured: true, when: (x) => isFinite(x.Tm), otherwise: b('Đợi con lắc dao động hết một chu kì', 'Wait for one full swing') },
    ],
    note: b('Biên độ lớn (trên khoảng 10°) thì chu kì đo được dài hơn công thức một chút.', 'With large amplitudes (above about 10°) the measured period is slightly longer than the formula.'),
  },

  waves: {
    question: b('Sóng truyền trên dây. Bước sóng liên hệ với tốc độ truyền sóng và tần số thế nào?', 'A wave travels along a string. How is the wavelength related to the wave speed and frequency?'),
    vars: (p) => ({ lam: p.v / p.f, T: 1 / p.f }),
    given: [
      { key: 'f', sym: 'f', name: b('Tần số', 'Frequency'), unit: u.Hz },
      { key: 'v', sym: 'v', name: b('Tốc độ truyền sóng', 'Wave speed'), unit: u.ms },
      { key: 'A', sym: 'A', name: b('Biên độ', 'Amplitude'), unit: '\\mathrm{cm}' },
    ],
    laws: [
      { tex: 'T = \\dfrac{1}{f}', name: b('Chu kì sóng', 'Period') },
      { tex: '\\lambda = v T = \\dfrac{v}{f}', name: b('Bước sóng', 'Wavelength') },
      { tex: 'u = A\\cos\\left(\\omega t - \\dfrac{2\\pi x}{\\lambda}\\right)', name: b('Li độ của phần tử ở vị trí x', 'Displacement of the point at x') },
    ],
    results: [
      { sym: 'T', name: b('Chu kì', 'Period'), unit: u.s, v: 'T', d: 2, tex: '\\dfrac{1}{f}', sub: '\\dfrac{1}{#f}' },
      { sym: '\\lambda', name: b('Bước sóng', 'Wavelength'), unit: u.m, v: 'lam', d: 2, tex: '\\dfrac{v}{f}', sub: '\\dfrac{#v}{#f}' },
    ],
  },

  ohm: {
    question: b('Mắc pin có điện trở trong vào mạch ngoài. Dòng điện trong mạch bao nhiêu? Hiệu điện thế hai cực pin bao nhiêu?', 'A cell with internal resistance drives a circuit. What is the current? What is the voltage across the terminals?'),
    vars: (p) => {
      const I = p.closed ? p.E / (p.R + p.r) : 0;
      return { I, U: I * p.R, Ur: I * p.r, P: I * I * p.R, closed: p.closed ? 1 : 0 };
    },
    given: [
      { key: 'E', sym: '\\mathscr{E}', name: b('Suất điện động', 'Emf'), unit: u.V },
      { key: 'R', sym: 'R', name: b('Điện trở mạch ngoài', 'External resistance'), unit: u.Ohm },
      { key: 'r', sym: 'r', name: b('Điện trở trong', 'Internal resistance'), unit: u.Ohm },
    ],
    laws: [
      { tex: 'I = \\dfrac{\\mathscr{E}}{R + r}', name: b('Định luật Ohm cho toàn mạch', "Ohm's law for the whole circuit") },
      { tex: 'U = I R = \\mathscr{E} - I r', name: b('Hiệu điện thế mạch ngoài', 'Terminal voltage') },
      { tex: '\\mathscr{P} = U I = I^2 R', name: b('Công suất tiêu thụ trên R', 'Power in R') },
    ],
    results: [
      { sym: 'I', name: b('Cường độ dòng điện', 'Current'), unit: u.A, v: 'I', d: 3, tex: '\\dfrac{\\mathscr{E}}{R + r}', sub: '\\dfrac{#E}{#R + #r}', when: (x) => x.closed > 0, otherwise: b('Khoá K mở: mạch hở, I = 0', 'Switch open: no current') },
      { sym: 'U', name: b('Hiệu điện thế mạch ngoài', 'Terminal voltage'), unit: u.V, v: 'U', d: 2, tex: 'I R', sub: '#I\\cdot #R', when: (x) => x.closed > 0, otherwise: b('Mạch hở: U = ℰ', 'Open circuit: U = emf') },
      { sym: 'I r', name: b('Độ giảm thế bên trong pin', 'Voltage lost inside the cell'), unit: u.V, v: 'Ur', d: 2, tex: 'I r', sub: '#I\\cdot #r', when: (x) => x.closed > 0, otherwise: b('Không có dòng điện', 'No current') },
      { sym: '\\mathscr{P}', name: b('Công suất trên R', 'Power in R'), unit: u.W, v: 'P', d: 2, tex: 'I^2 R', sub: '#I^2\\cdot #R', when: (x) => x.closed > 0, otherwise: b('Không có dòng điện', 'No current') },
    ],
  },

  /* ---------------- LỚP 12 ---------------- */
  gas: {
    question: b('Nung nóng hoặc nén khí trong xilanh. Áp suất khí thay đổi thế nào?', 'Heat or compress the gas in a cylinder. How does its pressure change?'),
    vars: (p, s) => {
      const n = p.N * 0.001;
      return { n, Vm: p.V, P: (n * 8.314 * p.T) / (p.V * 1e-3), Pm: s.pMeas === null ? NaN : s.pMeas * 1000, pVT: ((n * 8.314 * p.T) / (p.V * 1e-3)) * p.V * 1e-3 / p.T };
    },
    given: [
      { key: 'T', sym: 'T', name: b('Nhiệt độ tuyệt đối', 'Absolute temperature'), unit: u.K },
      { key: 'V', sym: 'V', name: b('Thể tích', 'Volume'), unit: u.L },
      { key: 'N', sym: 'n', name: b('Lượng khí (mỗi hạt = 0,001 mol)', 'Amount of gas (each particle = 0.001 mol)'), unit: u.mol, v: 'n' },
    ],
    laws: [
      { tex: 'pV = nRT', name: b('Phương trình trạng thái khí lí tưởng (R = 8,314 J/(mol·K))', 'Ideal gas equation (R = 8.314 J/(mol·K))') },
      { tex: 'T = \\text{const} \\Rightarrow pV = \\text{const}', name: b('Định luật Boyle', "Boyle's law") },
      { tex: 'p = \\text{const} \\Rightarrow \\dfrac{V}{T} = \\text{const}', name: b('Định luật Charles', "Charles's law") },
    ],
    results: [
      { sym: 'p', name: b('Áp suất theo công thức', 'Pressure from the formula'), unit: u.Pa, v: 'P', d: 0, tex: '\\dfrac{nRT}{V}', sub: '\\dfrac{#n\\cdot 8{,}314\\cdot #T}{#Vm\\cdot 10^{-3}}' },
      { sym: 'p_{\\text{đo}}', name: b('Áp suất đo từ va chạm của các hạt', 'Pressure measured from collisions'), unit: u.Pa, v: 'Pm', d: 0, measured: true, when: (x) => isFinite(x.Pm), otherwise: b('Đang đo…', 'Measuring…') },
    ],
  },

  /* ---------------- KHTN 9 ---------------- */
  refraction: {
    question: b('Tia sáng đi từ môi trường này sang môi trường khác bị gãy khúc thế nào? Khi nào xảy ra phản xạ toàn phần?', 'How does a light ray bend when it enters another medium? When does total internal reflection happen?'),
    vars: (p) => {
      const sr = (p.n1 * Math.sin(p.i * deg)) / p.n2;
      return { sr, r: sr <= 1 ? Math.asin(sr) / deg : NaN, igh: p.n1 > p.n2 ? Math.asin(p.n2 / p.n1) / deg : NaN };
    },
    given: [
      { key: 'n1', sym: 'n_1', name: b('Chiết suất môi trường tới', 'Refractive index of medium 1'), unit: u.none },
      { key: 'n2', sym: 'n_2', name: b('Chiết suất môi trường khúc xạ', 'Refractive index of medium 2'), unit: u.none },
      { key: 'i', sym: 'i', name: b('Góc tới', 'Angle of incidence'), unit: u.deg },
    ],
    laws: [
      { tex: 'n_1\\sin i = n_2\\sin r', name: b('Định luật khúc xạ ánh sáng', 'Law of refraction') },
      { tex: '\\sin i_{\\text{gh}} = \\dfrac{n_2}{n_1}\\quad (n_1 > n_2)', name: b('Góc giới hạn phản xạ toàn phần', 'Critical angle') },
      { tex: 'n_1 > n_2,\\ i \\ge i_{\\text{gh}}', name: b('Điều kiện phản xạ toàn phần', 'Condition for total internal reflection') },
    ],
    results: [
      { sym: '\\sin r', name: b('Sin góc khúc xạ', 'Sine of the refraction angle'), unit: u.none, v: 'sr', d: 3, tex: '\\dfrac{n_1\\sin i}{n_2}', sub: '\\dfrac{#n1\\cdot\\sin #i^\\circ}{#n2}' },
      { sym: 'r', name: b('Góc khúc xạ', 'Angle of refraction'), unit: u.deg, v: 'r', d: 1, tex: '\\arcsin(\\sin r)', sub: '\\arcsin #sr', when: (x) => x.sr <= 1, otherwise: b('sin r > 1: không có tia khúc xạ, xảy ra phản xạ toàn phần', 'sin r > 1: no refracted ray, total internal reflection') },
      { sym: 'i_{\\text{gh}}', name: b('Góc giới hạn', 'Critical angle'), unit: u.deg, v: 'igh', d: 1, tex: '\\arcsin\\dfrac{n_2}{n_1}', sub: '\\arcsin\\dfrac{#n2}{#n1}', when: (x) => isFinite(x.igh), otherwise: b('n₁ ≤ n₂: không thể xảy ra phản xạ toàn phần', 'n₁ ≤ n₂: total internal reflection is impossible') },
    ],
  },
};
