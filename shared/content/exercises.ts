/* Bài tập vận dụng dưới mỗi mô phỏng: học sinh tự giải, nhập đáp số, rồi bấm "Thử trên mô phỏng" để đặt đúng số liệu
   của đề lên mô phỏng và xem kết quả ở mục ③.
   Đề soạn theo dạng bài tập SGK Vật lí Kết nối tri thức (không chép nguyên văn sách); giáo viên có thể thay bằng bài trong sách,
   miễn số liệu nằm trong dải của thanh điều chỉnh.
   - preset: giá trị đặt lên các thanh điều chỉnh (đúng khoá và bước của mô phỏng).
   - asks[].v: nếu có, đáp số phải trùng với kết quả mô phỏng tính ở mục ③ (test tự kiểm tra). */
import type { Bi } from '../engine/core';

export type Ask = { sym: string; name: Bi; unit: string; ans: number; d: number; v?: string };
export type Exercise = { q: Bi; preset: Record<string, number | string | boolean>; asks: Ask[]; sol: string[]; tip?: Bi };

const b = (vi: string, en: string): Bi => ({ vi, en });
const m = '\\mathrm{m}', s = '\\mathrm{s}', ms = '\\mathrm{m/s}', ms2 = '\\mathrm{m/s^2}', N = '\\mathrm{N}', J = '\\mathrm{J}', W = '\\mathrm{W}',
  Pa = '\\mathrm{Pa}', Nm = '\\mathrm{N\\cdot m}', p = '\\mathrm{kg\\cdot m/s}', A = '\\mathrm{A}', V = '\\mathrm{V}', Hz = '\\mathrm{Hz}', rad = '\\mathrm{rad/s}', deg = '^\\circ';

export const exercises: Record<string, Exercise[]> = {
  /* ---------------- LỚP 10 ---------------- */
  measurement: [
    {
      q: b('Dùng đồng hồ bấm tay đo thời gian rơi 5 lần được: 0,40 s; 0,42 s; 0,41 s; 0,39 s; 0,43 s. Sai số dụng cụ Δt_dc = 0,01 s. Tính giá trị trung bình, sai số ngẫu nhiên, sai số tuyệt đối và sai số tỉ đối.',
        'A hand stopwatch gives 5 fall times: 0.40 s, 0.42 s, 0.41 s, 0.39 s, 0.43 s. Instrument error Δt_inst = 0.01 s. Find the mean, the random error, the absolute error and the relative error.'),
      preset: { h: 0.8, method: 'hand' },
      asks: [
        { sym: '\\bar t', name: b('Giá trị trung bình', 'Mean'), unit: s, ans: 0.41, d: 2 },
        { sym: '\\overline{\\Delta t}', name: b('Sai số ngẫu nhiên', 'Random error'), unit: s, ans: 0.012, d: 3 },
        { sym: '\\Delta t', name: b('Sai số tuyệt đối', 'Absolute error'), unit: s, ans: 0.022, d: 3 },
        { sym: '\\delta t', name: b('Sai số tỉ đối', 'Relative error'), unit: '\\%', ans: 5.4, d: 1 },
      ],
      sol: [
        '\\bar t = \\dfrac{0{,}40+0{,}42+0{,}41+0{,}39+0{,}43}{5} = 0{,}41\\ \\mathrm{s}',
        '\\overline{\\Delta t} = \\dfrac{0{,}01+0{,}01+0+0{,}02+0{,}02}{5} = 0{,}012\\ \\mathrm{s}',
        '\\Delta t = \\overline{\\Delta t} + \\Delta t_{\\text{dc}} = 0{,}012 + 0{,}01 = 0{,}022\\ \\mathrm{s}',
        '\\delta t = \\dfrac{0{,}022}{0{,}41}\\cdot 100\\% \\approx 5{,}4\\%',
      ],
      tip: b('Trên mô phỏng, bấm thả bóng 5 lần bằng đồng hồ bấm tay: các số đo cũng lệch nhau vài phần trăm giây như đề bài.', 'On the simulation, drop the ball 5 times with the hand stopwatch: the readings also differ by a few hundredths of a second.'),
    },
    {
      q: b('Thả bóng từ độ cao h = 1,2 m, lấy g = 9,8 m/s². Tính thời gian rơi theo lí thuyết. Sau đó đo bằng cổng quang và so sánh.',
        'A ball is dropped from h = 1.2 m, g = 9.8 m/s². Find the theoretical fall time, then measure it with the photogate and compare.'),
      preset: { h: 1.2, method: 'gate' },
      asks: [{ sym: 't', name: b('Thời gian rơi', 'Fall time'), unit: s, ans: 0.49, d: 2 }],
      sol: ['t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 1{,}2}{9{,}8}} \\approx 0{,}49\\ \\mathrm{s}'],
      tip: b('Đo 3–5 lần bằng cổng quang: t̄ rất gần 0,49 s và sai số nhỏ hơn hẳn đồng hồ bấm tay.', 'Measure 3–5 times with the photogate: the mean is very close to 0.49 s and the error is much smaller than with the stopwatch.'),
    },
  ],
  displacement: [
    {
      q: b('Một bạn đi thẳng 8 m về hướng Đông, rồi rẽ 90° đi tiếp 6 m về hướng Bắc. Tính quãng đường đi được và độ lớn độ dịch chuyển.',
        'A student walks 8 m east, turns 90° and walks 6 m north. Find the distance travelled and the size of the displacement.'),
      preset: { d1: 8, d2: 6, th: 90 },
      asks: [
        { sym: 's', name: b('Quãng đường', 'Distance'), unit: m, ans: 14, d: 0, v: 'sd' },
        { sym: 'd', name: b('Độ dịch chuyển', 'Displacement'), unit: m, ans: 10, d: 0, v: 'd' },
      ],
      sol: ['s = 8 + 6 = 14\\ \\mathrm{m}', 'd = \\sqrt{8^2 + 6^2} = 10\\ \\mathrm{m}'],
    },
    {
      q: b('Đi thẳng 15 m, rồi rẽ một góc 60° và đi tiếp 8 m. Tính độ dịch chuyển. Độ dịch chuyển có bằng quãng đường không?',
        'Walk 15 m, turn through 60° and walk another 8 m. Find the displacement. Is it equal to the distance?'),
      preset: { d1: 15, d2: 8, th: 60 },
      asks: [
        { sym: 's', name: b('Quãng đường', 'Distance'), unit: m, ans: 23, d: 0, v: 'sd' },
        { sym: 'd', name: b('Độ dịch chuyển', 'Displacement'), unit: m, ans: 20.2, d: 1, v: 'd' },
      ],
      sol: ['d = \\sqrt{d_1^2 + d_2^2 + 2d_1d_2\\cos\\theta} = \\sqrt{15^2 + 8^2 + 2\\cdot 15\\cdot 8\\cdot\\cos 60^\\circ} \\approx 20{,}2\\ \\mathrm{m} < s = 23\\ \\mathrm{m}'],
    },
  ],
  velocity: [
    {
      q: b('Sông rộng 60 m. Thuyền chạy với vận tốc 5 m/s so với nước, mũi thuyền vuông góc với bờ; nước chảy 2 m/s. Tính vận tốc của thuyền so với bờ, thời gian sang sông và khoảng bị trôi xuống hạ lưu.',
        'A river is 60 m wide. The boat moves at 5 m/s relative to the water, pointing straight across; the water flows at 2 m/s. Find the boat velocity relative to the bank, the crossing time and how far downstream it lands.'),
      preset: { vb: 5, vw: 2, beta: 0 },
      asks: [
        { sym: 'v', name: b('Vận tốc so với bờ', 'Velocity relative to bank'), unit: ms, ans: 5.39, d: 2, v: 'v' },
        { sym: 't', name: b('Thời gian sang sông', 'Crossing time'), unit: s, ans: 12, d: 0, v: 'T' },
        { sym: 'x', name: b('Bị trôi xuống', 'Drift downstream'), unit: m, ans: 24, d: 0, v: 'x' },
      ],
      sol: ['v = \\sqrt{5^2 + 2^2} \\approx 5{,}39\\ \\mathrm{m/s}', 't = \\dfrac{60}{5} = 12\\ \\mathrm{s}', 'x = 2\\cdot 12 = 24\\ \\mathrm{m}'],
    },
    {
      q: b('Thuyền chạy 4 m/s so với nước, nước chảy 2 m/s. Lái mũi thuyền chếch ngược dòng góc β = 30°. Chứng tỏ thuyền sang thẳng bờ bên kia và tính thời gian sang sông (sông rộng 60 m).',
        'The boat moves at 4 m/s relative to the water, the current is 2 m/s. Point the boat 30° upstream. Show that it crosses straight over and find the crossing time (river 60 m wide).'),
      preset: { vb: 4, vw: 2, beta: 30 },
      asks: [
        { sym: 'v_{\\parallel}', name: b('Vận tốc dọc bờ', 'Velocity along the bank'), unit: ms, ans: 0, d: 1, v: 'vx' },
        { sym: 't', name: b('Thời gian sang sông', 'Crossing time'), unit: s, ans: 17.3, d: 1, v: 'T' },
      ],
      sol: ['v_{\\parallel} = 2 - 4\\sin 30^\\circ = 0', 'v_{\\perp} = 4\\cos 30^\\circ \\approx 3{,}46\\ \\mathrm{m/s}', 't = \\dfrac{60}{3{,}46} \\approx 17{,}3\\ \\mathrm{s}'],
    },
  ],
  'motion-graph': [
    {
      q: b('Xe A xuất phát tại x = 0 với v = 10 m/s; cùng lúc xe B xuất phát tại x = 150 m với v = −5 m/s (đi ngược lại). Khi nào và ở đâu hai xe gặp nhau?',
        'Car A starts at x = 0 with v = 10 m/s; at the same time car B starts at x = 150 m with v = −5 m/s. When and where do they meet?'),
      preset: { xA: 0, vA: 10, xB: 150, vB: -5 },
      asks: [
        { sym: 't_g', name: b('Thời điểm gặp', 'Meeting time'), unit: s, ans: 10, d: 0, v: 'tg' },
        { sym: 'x_g', name: b('Vị trí gặp', 'Meeting position'), unit: m, ans: 100, d: 0, v: 'xg' },
      ],
      sol: ['0 + 10t = 150 - 5t \\Rightarrow t_g = 10\\ \\mathrm{s}', 'x_g = 10\\cdot 10 = 100\\ \\mathrm{m}'],
    },
    {
      q: b('Xe A ở x = −20 m chạy 6 m/s đuổi theo xe B ở x = 40 m chạy cùng chiều 2 m/s. Sau bao lâu A đuổi kịp B, tại vị trí nào?',
        'Car A at x = −20 m moving at 6 m/s chases car B at x = 40 m moving the same way at 2 m/s. When and where does A catch B?'),
      preset: { xA: -20, vA: 6, xB: 40, vB: 2 },
      asks: [
        { sym: 't_g', name: b('Thời điểm gặp', 'Meeting time'), unit: s, ans: 15, d: 0, v: 'tg' },
        { sym: 'x_g', name: b('Vị trí gặp', 'Meeting position'), unit: m, ans: 70, d: 0, v: 'xg' },
      ],
      sol: ['-20 + 6t = 40 + 2t \\Rightarrow t_g = 15\\ \\mathrm{s}', 'x_g = -20 + 6\\cdot 15 = 70\\ \\mathrm{m}'],
    },
  ],
  'uniform-accel': [
    {
      q: b('Ô tô đang chạy 4 m/s thì tăng tốc đều với a = 2 m/s². Tính vận tốc và quãng đường sau 5 s.',
        'A car moving at 4 m/s speeds up uniformly with a = 2 m/s². Find its velocity and the distance after 5 s.'),
      preset: { v0: 4, a: 2 },
      asks: [
        { sym: 'v', name: b('Vận tốc sau 5 s', 'Velocity after 5 s'), unit: ms, ans: 14, d: 0 },
        { sym: 'd', name: b('Quãng đường sau 5 s', 'Distance after 5 s'), unit: m, ans: 45, d: 0 },
      ],
      sol: ['v = v_0 + at = 4 + 2\\cdot 5 = 14\\ \\mathrm{m/s}', 'd = v_0t + \\tfrac12 at^2 = 4\\cdot 5 + \\tfrac12\\cdot 2\\cdot 5^2 = 45\\ \\mathrm{m}'],
      tip: b('Bấm chạy rồi dừng khi đồng hồ chỉ t = 5 s: mục ③ hiện v và d.', 'Run and pause at t = 5 s: section ③ shows v and d.'),
    },
    {
      q: b('Ô tô đang chạy 20 m/s thì hãm phanh, chuyển động chậm dần đều với a = −4 m/s². Sau bao lâu xe dừng, quãng đường phanh bao nhiêu?',
        'A car at 20 m/s brakes with a = −4 m/s². How long until it stops, and what is the braking distance?'),
      preset: { v0: 20, a: -4 },
      asks: [
        { sym: 't', name: b('Thời gian phanh', 'Braking time'), unit: s, ans: 5, d: 0 },
        { sym: 'd', name: b('Quãng đường phanh', 'Braking distance'), unit: m, ans: 50, d: 0 },
      ],
      sol: ['t = \\dfrac{0 - v_0}{a} = \\dfrac{-20}{-4} = 5\\ \\mathrm{s}', 'd = \\dfrac{0 - v_0^2}{2a} = \\dfrac{-400}{-8} = 50\\ \\mathrm{m}'],
      tip: b('Chạy mô phỏng và dừng lúc v = 0 để đọc t và d.', 'Run the simulation and pause when v = 0 to read t and d.'),
    },
  ],
  'free-fall': [
    {
      q: b('Thả một hòn bi từ độ cao 45 m (bỏ qua sức cản không khí, g = 9,8 m/s²). Tính thời gian rơi và vận tốc khi chạm đất.',
        'A marble is dropped from 45 m (no air resistance, g = 9.8 m/s²). Find the fall time and the speed on hitting the ground.'),
      preset: { h: 45, g: 9.8, air: false },
      asks: [
        { sym: 't', name: b('Thời gian rơi', 'Fall time'), unit: s, ans: 3.03, d: 2, v: 'tt' },
        { sym: 'v', name: b('Vận tốc chạm đất', 'Impact speed'), unit: ms, ans: 29.7, d: 1, v: 'vv' },
      ],
      sol: ['t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 45}{9{,}8}} \\approx 3{,}03\\ \\mathrm{s}', 'v = gt = 9{,}8\\cdot 3{,}03 \\approx 29{,}7\\ \\mathrm{m/s}'],
    },
    {
      q: b('Trên Mặt Trăng (g = 1,6 m/s²), thả vật từ độ cao 20 m. Tính thời gian rơi và vận tốc chạm đất. So sánh với Trái Đất.',
        'On the Moon (g = 1.6 m/s²) an object is dropped from 20 m. Find the fall time and the impact speed. Compare with Earth.'),
      preset: { h: 20, g: 1.6, air: false },
      asks: [
        { sym: 't', name: b('Thời gian rơi', 'Fall time'), unit: s, ans: 5, d: 1, v: 'tt' },
        { sym: 'v', name: b('Vận tốc chạm đất', 'Impact speed'), unit: ms, ans: 8, d: 1, v: 'vv' },
      ],
      sol: ['t = \\sqrt{\\dfrac{2\\cdot 20}{1{,}6}} = 5\\ \\mathrm{s}', 'v = 1{,}6\\cdot 5 = 8\\ \\mathrm{m/s}'],
    },
  ],
  projectile: [
    {
      q: b('Ném quả bóng từ mặt đất với vận tốc 20 m/s, góc ném 30°. Tính thời gian bay, tầm xa và độ cao cực đại (g = 9,8 m/s²).',
        'A ball is thrown from the ground at 20 m/s and 30°. Find the flight time, the range and the maximum height (g = 9.8 m/s²).'),
      preset: { v0: 20, angle: 30, h0: 0, g: 9.8 },
      asks: [
        { sym: 't_{\\text{bay}}', name: b('Thời gian bay', 'Flight time'), unit: s, ans: 2.04, d: 2, v: 'T' },
        { sym: 'L', name: b('Tầm xa', 'Range'), unit: m, ans: 35.3, d: 1, v: 'L' },
        { sym: 'H', name: b('Độ cao cực đại', 'Maximum height'), unit: m, ans: 5.1, d: 1, v: 'H' },
      ],
      sol: ['v_x = 20\\cos 30^\\circ \\approx 17{,}32\\ \\mathrm{m/s},\\quad v_{0y} = 20\\sin 30^\\circ = 10\\ \\mathrm{m/s}', 't_{\\text{bay}} = \\dfrac{2v_{0y}}{g} = \\dfrac{20}{9{,}8} \\approx 2{,}04\\ \\mathrm{s}', 'L = v_x t_{\\text{bay}} \\approx 35{,}3\\ \\mathrm{m},\\quad H = \\dfrac{v_{0y}^2}{2g} = \\dfrac{100}{19{,}6} \\approx 5{,}1\\ \\mathrm{m}'],
    },
    {
      q: b('Từ độ cao 20 m, ném ngang một vật với vận tốc 10 m/s. Sau bao lâu vật chạm đất và chạm đất cách chân điểm ném bao xa?',
        'An object is thrown horizontally at 10 m/s from a height of 20 m. When does it land and how far from the foot of the launch point?'),
      preset: { v0: 10, angle: 0, h0: 20, g: 9.8 },
      asks: [
        { sym: 't_{\\text{bay}}', name: b('Thời gian bay', 'Flight time'), unit: s, ans: 2.02, d: 2, v: 'T' },
        { sym: 'L', name: b('Tầm xa', 'Range'), unit: m, ans: 20.2, d: 1, v: 'L' },
      ],
      sol: ['t_{\\text{bay}} = \\sqrt{\\dfrac{2h_0}{g}} = \\sqrt{\\dfrac{40}{9{,}8}} \\approx 2{,}02\\ \\mathrm{s}', 'L = v_0 t_{\\text{bay}} = 10\\cdot 2{,}02 \\approx 20{,}2\\ \\mathrm{m}'],
    },
  ],
  forces: [
    {
      q: b('Hai lực F₁ = 3 N và F₂ = 4 N cùng tác dụng vào một điểm, hợp với nhau góc 90°. Tìm độ lớn hợp lực và góc giữa hợp lực với F₁.',
        'Two forces F₁ = 3 N and F₂ = 4 N act at one point at 90° to each other. Find the resultant and its angle to F₁.'),
      preset: { F1: 3, F2: 4, alpha: 90 },
      asks: [
        { sym: 'F', name: b('Hợp lực', 'Resultant'), unit: N, ans: 5, d: 0, v: 'F' },
        { sym: '\\beta', name: b('Góc giữa F và F₁', 'Angle between F and F₁'), unit: deg, ans: 53.1, d: 1, v: 'beta' },
      ],
      sol: ['F = \\sqrt{3^2 + 4^2} = 5\\ \\mathrm{N}', '\\tan\\beta = \\dfrac{4}{3} \\Rightarrow \\beta \\approx 53{,}1^\\circ'],
    },
    {
      q: b('Hai lực cùng độ lớn 10 N hợp với nhau góc 120°. Tính hợp lực.', 'Two forces of 10 N each make an angle of 120°. Find the resultant.'),
      preset: { F1: 10, F2: 10, alpha: 120 },
      asks: [
        { sym: 'F', name: b('Hợp lực', 'Resultant'), unit: N, ans: 10, d: 0, v: 'F' },
        { sym: '\\beta', name: b('Góc giữa F và F₁', 'Angle between F and F₁'), unit: deg, ans: 60, d: 0, v: 'beta' },
      ],
      sol: ['F = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos 120^\\circ} = \\sqrt{100 + 100 - 100} = 10\\ \\mathrm{N}', '\\beta = \\dfrac{120^\\circ}{2} = 60^\\circ'],
    },
  ],
  inertia: [
    {
      q: b('Đẩy vật 3 kg trên mặt băng (μ = 0,03) bằng lực 30 N trong 0,5 s rồi buông tay. Tính gia tốc khi đẩy, vận tốc lúc buông tay và quãng đường vật trượt thêm đến khi dừng.',
        'A 3 kg block on ice (μ = 0.03) is pushed with 30 N for 0.5 s and released. Find the acceleration while pushing, the speed at release and how far it slides before stopping.'),
      preset: { F: 30, m: 3, mu: 0.03 },
      asks: [
        { sym: 'a_1', name: b('Gia tốc khi đẩy', 'Acceleration while pushing'), unit: ms2, ans: 9.71, d: 2, v: 'a1' },
        { sym: 'v_1', name: b('Vận tốc lúc buông tay', 'Speed at release'), unit: ms, ans: 4.85, d: 2, v: 'v1' },
        { sym: 's', name: b('Quãng đường trượt thêm', 'Sliding distance'), unit: m, ans: 40.1, d: 1, v: 'ss' },
      ],
      sol: ['F_{\\text{ms}} = \\mu mg = 0{,}03\\cdot 3\\cdot 9{,}8 \\approx 0{,}88\\ \\mathrm{N}', 'a_1 = \\dfrac{30 - 0{,}88}{3} \\approx 9{,}71\\ \\mathrm{m/s^2},\\quad v_1 = a_1\\cdot 0{,}5 \\approx 4{,}85\\ \\mathrm{m/s}', 'a_2 = -\\mu g = -0{,}294\\ \\mathrm{m/s^2},\\quad s = \\dfrac{v_1^2}{2|a_2|} \\approx 40{,}1\\ \\mathrm{m}'],
      tip: b('Ma sát rất nhỏ nên vật trượt rất xa: đó là quán tính.', 'Friction is tiny, so the block slides a long way: that is inertia.'),
    },
    {
      q: b('Cũng đẩy 0,5 s nhưng vật 5 kg trên mặt cao su thô (μ = 0,5), lực 40 N. Vật trượt thêm bao xa sau khi buông tay?',
        'Again a 0.5 s push, but a 5 kg block on rough rubber (μ = 0.5) with 40 N. How far does it slide after release?'),
      preset: { F: 40, m: 5, mu: 0.5 },
      asks: [
        { sym: 'a_1', name: b('Gia tốc khi đẩy', 'Acceleration while pushing'), unit: ms2, ans: 3.1, d: 1, v: 'a1' },
        { sym: 's', name: b('Quãng đường trượt thêm', 'Sliding distance'), unit: m, ans: 0.25, d: 2, v: 'ss' },
      ],
      sol: ['F_{\\text{ms}} = 0{,}5\\cdot 5\\cdot 9{,}8 = 24{,}5\\ \\mathrm{N},\\quad a_1 = \\dfrac{40 - 24{,}5}{5} = 3{,}1\\ \\mathrm{m/s^2}', 'v_1 = 3{,}1\\cdot 0{,}5 = 1{,}55\\ \\mathrm{m/s},\\quad s = \\dfrac{1{,}55^2}{2\\cdot 4{,}9} \\approx 0{,}25\\ \\mathrm{m}'],
    },
  ],
  newton2: [
    {
      q: b('Kéo thùng hàng 5 kg bằng lực 30 N song song mặt sàn, hệ số ma sát 0,2. Tính lực ma sát, hợp lực và gia tốc của thùng.',
        'A 5 kg crate is pulled with 30 N parallel to the floor, friction coefficient 0.2. Find the friction force, the net force and the acceleration.'),
      preset: { F: 30, m: 5, mu: 0.2 },
      asks: [
        { sym: 'F_{\\text{ms}}', name: b('Lực ma sát', 'Friction'), unit: N, ans: 9.8, d: 1, v: 'fms' },
        { sym: 'F_{\\text{hl}}', name: b('Hợp lực', 'Net force'), unit: N, ans: 20.2, d: 1, v: 'fhl' },
        { sym: 'a', name: b('Gia tốc', 'Acceleration'), unit: ms2, ans: 4.04, d: 2, v: 'a' },
      ],
      sol: ['F_{\\text{ms}} = \\mu mg = 0{,}2\\cdot 5\\cdot 9{,}8 = 9{,}8\\ \\mathrm{N}', 'F_{\\text{hl}} = 30 - 9{,}8 = 20{,}2\\ \\mathrm{N}', 'a = \\dfrac{F_{\\text{hl}}}{m} = \\dfrac{20{,}2}{5} = 4{,}04\\ \\mathrm{m/s^2}'],
    },
    {
      q: b('Bỏ qua ma sát. Lực 24 N làm vật 8 kg chuyển động với gia tốc bao nhiêu? Nếu tăng khối lượng gấp đôi thì gia tốc thay đổi thế nào?',
        'No friction. What acceleration does a 24 N force give an 8 kg object? What happens if the mass is doubled?'),
      preset: { F: 24, m: 8, mu: 0 },
      asks: [{ sym: 'a', name: b('Gia tốc', 'Acceleration'), unit: ms2, ans: 3, d: 1, v: 'a' }],
      sol: ['a = \\dfrac{F}{m} = \\dfrac{24}{8} = 3\\ \\mathrm{m/s^2}', 'm = 16\\ \\mathrm{kg} \\Rightarrow a = 1{,}5\\ \\mathrm{m/s^2}\\ \\text{(giảm một nửa)}'],
      tip: b('Thử đổi m thành 16 kg trên mô phỏng để kiểm tra câu hỏi thứ hai.', 'Change m to 16 kg on the simulation to check the second question.'),
    },
  ],
  newton3: [
    {
      q: b('Hai bạn trên ván trượt đẩy nhau. Bạn A nặng 50 kg, bạn B nặng 100 kg, lực đẩy 300 N. Tính gia tốc của mỗi bạn.',
        'Two skaters push each other. A is 50 kg, B is 100 kg, push force 300 N. Find each acceleration.'),
      preset: { m1: 50, m2: 100, F: 300 },
      asks: [
        { sym: 'a_A', name: b('Gia tốc của A', 'Acceleration of A'), unit: ms2, ans: 6, d: 1, v: 'aA' },
        { sym: 'a_B', name: b('Gia tốc của B', 'Acceleration of B'), unit: ms2, ans: 3, d: 1, v: 'aB' },
      ],
      sol: ['F_{AB} = F_{BA} = 300\\ \\mathrm{N}', 'a_A = \\dfrac{300}{50} = 6\\ \\mathrm{m/s^2},\\quad a_B = \\dfrac{300}{100} = 3\\ \\mathrm{m/s^2}'],
    },
    {
      q: b('Hai bạn cùng nặng 60 kg đẩy nhau với lực 120 N. Gia tốc của mỗi bạn bằng bao nhiêu?', 'Two skaters of 60 kg each push with 120 N. What is each acceleration?'),
      preset: { m1: 60, m2: 60, F: 120 },
      asks: [
        { sym: 'a_A', name: b('Gia tốc của A', 'Acceleration of A'), unit: ms2, ans: 2, d: 1, v: 'aA' },
        { sym: 'a_B', name: b('Gia tốc của B', 'Acceleration of B'), unit: ms2, ans: 2, d: 1, v: 'aB' },
      ],
      sol: ['a_A = a_B = \\dfrac{120}{60} = 2\\ \\mathrm{m/s^2}'],
    },
  ],
  tension: [
    {
      q: b('Treo bức tranh 4 kg bằng hai sợi dây, mỗi dây hợp với phương thẳng đứng góc 60°. Tính trọng lượng tranh và lực căng mỗi dây.',
        'A 4 kg picture hangs from two strings, each at 60° to the vertical. Find its weight and the tension in each string.'),
      preset: { m: 4, alpha: 60, g: 9.8 },
      asks: [
        { sym: 'P', name: b('Trọng lượng', 'Weight'), unit: N, ans: 39.2, d: 1, v: 'P' },
        { sym: 'T', name: b('Lực căng mỗi dây', 'Tension per string'), unit: N, ans: 39.2, d: 1, v: 'T' },
      ],
      sol: ['P = mg = 4\\cdot 9{,}8 = 39{,}2\\ \\mathrm{N}', '2T\\cos\\alpha = P \\Rightarrow T = \\dfrac{39{,}2}{2\\cos 60^\\circ} = 39{,}2\\ \\mathrm{N}'],
    },
    {
      q: b('Vật 3 kg treo bằng hai dây, mỗi dây hợp với phương thẳng đứng góc 30°. Tính lực căng mỗi dây.', 'A 3 kg object hangs from two strings at 30° to the vertical. Find the tension in each.'),
      preset: { m: 3, alpha: 30, g: 9.8 },
      asks: [{ sym: 'T', name: b('Lực căng mỗi dây', 'Tension per string'), unit: N, ans: 16.97, d: 2, v: 'T' }],
      sol: ['T = \\dfrac{mg}{2\\cos\\alpha} = \\dfrac{29{,}4}{2\\cos 30^\\circ} \\approx 16{,}97\\ \\mathrm{N}'],
      tip: b('So với bài trên: góc càng lớn thì dây càng căng.', 'Compare with the previous exercise: the wider the angle, the larger the tension.'),
    },
  ],
  friction: [
    {
      q: b('Khúc gỗ 5 kg đặt trên mặt gỗ (μn = 0,5; μt = 0,3). Kéo ngang bằng lực 20 N thì khúc gỗ có chuyển động không? Tính lực ma sát nghỉ cực đại và lực ma sát trượt.',
        'A 5 kg wooden block on wood (μs = 0.5, μk = 0.3) is pulled horizontally with 20 N. Does it move? Find the maximum static friction and the kinetic friction.'),
      preset: { F: 20, m: 5, pair: 'wood', face: 'flat' },
      asks: [
        { sym: 'F_{\\text{msn\\,max}}', name: b('Ma sát nghỉ cực đại', 'Maximum static friction'), unit: N, ans: 24.5, d: 1, v: 'fsm' },
        { sym: 'F_{\\text{mst}}', name: b('Ma sát trượt', 'Kinetic friction'), unit: N, ans: 14.7, d: 1, v: 'fk' },
      ],
      sol: ['N = mg = 49\\ \\mathrm{N}', 'F_{\\text{msn\\,max}} = 0{,}5\\cdot 49 = 24{,}5\\ \\mathrm{N} > 20\\ \\mathrm{N} \\Rightarrow \\text{vật đứng yên}', 'F_{\\text{mst}} = 0{,}3\\cdot 49 = 14{,}7\\ \\mathrm{N}'],
    },
    {
      q: b('Khúc gỗ 4 kg trên mặt gỗ, kéo ngang lực 30 N. Tính gia tốc của khúc gỗ.', 'A 4 kg wooden block on wood is pulled with 30 N. Find its acceleration.'),
      preset: { F: 30, m: 4, pair: 'wood', face: 'flat' },
      asks: [{ sym: 'a', name: b('Gia tốc', 'Acceleration'), unit: ms2, ans: 4.56, d: 2 }],
      tip: b('Bấm chạy để kéo: khi khối gỗ trượt, mục ③ hiện gia tốc.', 'Run the pull: once the block slides, section ③ shows the acceleration.'),
      sol: ['F_{\\text{msn\\,max}} = 0{,}5\\cdot 39{,}2 = 19{,}6\\ \\mathrm{N} < 30\\ \\mathrm{N} \\Rightarrow \\text{vật trượt}', 'a = \\dfrac{F - \\mu_t mg}{m} = \\dfrac{30 - 11{,}76}{4} \\approx 4{,}56\\ \\mathrm{m/s^2}'],
    },
  ],
  drag: [
    {
      q: b('Người nhảy dù nặng 100 kg (cả dù), khi dù chưa mở lực cản F_c = k·v² với k = 0,25 kg/m. Tính trọng lượng và tốc độ giới hạn.',
        'A 100 kg skydiver (with gear) before the chute opens has drag F_d = k·v² with k = 0.25 kg/m. Find the weight and the terminal speed.'),
      preset: { m: 100, tOpen: 40 },
      asks: [
        { sym: 'P', name: b('Trọng lượng', 'Weight'), unit: N, ans: 980, d: 0, v: 'P' },
        { sym: 'v_{\\text{gh}}', name: b('Tốc độ giới hạn', 'Terminal speed'), unit: ms, ans: 62.6, d: 1, v: 'vgh' },
      ],
      sol: ['P = mg = 980\\ \\mathrm{N}', 'kv_{\\text{gh}}^2 = mg \\Rightarrow v_{\\text{gh}} = \\sqrt{\\dfrac{980}{0{,}25}} \\approx 62{,}6\\ \\mathrm{m/s}'],
      tip: b('Chạy mô phỏng: tốc độ tăng chậm dần rồi gần như không đổi ở khoảng 62–63 m/s trước khi mở dù.', 'Run it: the speed levels off near 62–63 m/s before the chute opens.'),
    },
    {
      q: b('Người nhảy dù nhẹ hơn, chỉ 50 kg (cùng k = 0,25 kg/m). Tốc độ giới hạn lớn hơn hay nhỏ hơn? Tính cụ thể.',
        'A lighter skydiver of only 50 kg (same k = 0.25 kg/m). Is the terminal speed larger or smaller? Calculate it.'),
      preset: { m: 50, tOpen: 40 },
      asks: [{ sym: 'v_{\\text{gh}}', name: b('Tốc độ giới hạn', 'Terminal speed'), unit: ms, ans: 44.3, d: 1, v: 'vgh' }],
      sol: ['v_{\\text{gh}} = \\sqrt{\\dfrac{50\\cdot 9{,}8}{0{,}25}} \\approx 44{,}3\\ \\mathrm{m/s}\\ \\text{(nhỏ hơn)}'],
    },
  ],
  torque: [
    {
      q: b('Bập bênh: bạn A (quy đổi 4 kg) ngồi cách trục 1,5 m, bạn B (3 kg) ngồi cách trục 2 m. Tính mômen lực của mỗi bên. Bập bênh có cân bằng không?',
        'Seesaw: A (4 kg) sits 1.5 m from the pivot, B (3 kg) sits 2 m away. Find each moment. Is the seesaw balanced?'),
      preset: { m1: 4, d1: 1.5, m2: 3, d2: 2 },
      asks: [
        { sym: 'M_1', name: b('Mômen bên trái', 'Left moment'), unit: Nm, ans: 58.8, d: 1, v: 'M1' },
        { sym: 'M_2', name: b('Mômen bên phải', 'Right moment'), unit: Nm, ans: 58.8, d: 1, v: 'M2' },
      ],
      sol: ['M_1 = m_1 g d_1 = 4\\cdot 9{,}8\\cdot 1{,}5 = 58{,}8\\ \\mathrm{N\\cdot m}', 'M_2 = 3\\cdot 9{,}8\\cdot 2 = 58{,}8\\ \\mathrm{N\\cdot m} = M_1 \\Rightarrow \\text{cân bằng}'],
    },
    {
      q: b('Vật 8 kg cách trục 1 m. Phải đặt vật 4 kg cách trục bao xa để bập bênh cân bằng?', 'An 8 kg mass is 1 m from the pivot. Where must a 4 kg mass go to balance it?'),
      preset: { m1: 8, d1: 1, m2: 4, d2: 2 },
      asks: [{ sym: 'd_2', name: b('Khoảng cách cần đặt', 'Required distance'), unit: m, ans: 2, d: 1, v: 'dd' }],
      sol: ['m_1 g d_1 = m_2 g d_2 \\Rightarrow d_2 = \\dfrac{8\\cdot 1}{4} = 2\\ \\mathrm{m}'],
    },
  ],
  'work-power': [
    {
      q: b('Kéo xe bằng lực 150 N hợp với phương ngang 60°, xe đi đều 2 m/s. Tính công của lực trên 10 m và công suất.',
        'A cart is pulled with 150 N at 60° to the horizontal and moves steadily at 2 m/s. Find the work done over 10 m and the power.'),
      preset: { F: 150, alpha: 60, v: 2 },
      asks: [
        { sym: 'A', name: b('Công trên 10 m', 'Work over 10 m'), unit: J, ans: 750, d: 0, v: 'A10' },
        { sym: '\\mathscr{P}', name: b('Công suất', 'Power'), unit: W, ans: 150, d: 0, v: 'P' },
      ],
      sol: ['A = Fs\\cos\\alpha = 150\\cdot 10\\cdot\\cos 60^\\circ = 750\\ \\mathrm{J}', '\\mathscr{P} = Fv\\cos\\alpha = 150\\cdot 2\\cdot 0{,}5 = 150\\ \\mathrm{W}'],
    },
    {
      q: b('Lực 200 N kéo vật theo phương ngang (α = 0), vật đi đều 1,5 m/s. Tính công trên 10 m và công suất.', 'A 200 N horizontal force (α = 0) moves an object steadily at 1.5 m/s. Find the work over 10 m and the power.'),
      preset: { F: 200, alpha: 0, v: 1.5 },
      asks: [
        { sym: 'A', name: b('Công trên 10 m', 'Work over 10 m'), unit: J, ans: 2000, d: 0, v: 'A10' },
        { sym: '\\mathscr{P}', name: b('Công suất', 'Power'), unit: W, ans: 300, d: 0, v: 'P' },
      ],
      sol: ['A = 200\\cdot 10 = 2000\\ \\mathrm{J}', '\\mathscr{P} = 200\\cdot 1{,}5 = 300\\ \\mathrm{W}'],
    },
  ],
  energy: [
    {
      q: b('Vật 2 kg trượt không ma sát từ độ cao 8 m. Tính cơ năng ban đầu (mốc thế năng ở mặt đất) và tốc độ lớn nhất của vật.',
        'A 2 kg object slides without friction from a height of 8 m. Find the initial mechanical energy (ground level = zero) and the maximum speed.'),
      preset: { h: 8, m: 2, mu: 0 },
      asks: [
        { sym: 'W', name: b('Cơ năng', 'Mechanical energy'), unit: J, ans: 156.8, d: 1, v: 'W0' },
        { sym: 'v_{\\text{max}}', name: b('Tốc độ lớn nhất', 'Maximum speed'), unit: ms, ans: 12.5, d: 1, v: 'vmax' },
      ],
      sol: ['W = mgh = 2\\cdot 9{,}8\\cdot 8 = 156{,}8\\ \\mathrm{J}', '\\tfrac12 mv_{\\text{max}}^2 = mgh \\Rightarrow v_{\\text{max}} = \\sqrt{2\\cdot 9{,}8\\cdot 8} \\approx 12{,}5\\ \\mathrm{m/s}'],
    },
    {
      q: b('Vật 1,5 kg thả từ độ cao 4,5 m, bỏ qua ma sát. Tính cơ năng và tốc độ ở chân dốc.', 'A 1.5 kg object starts from 4.5 m, no friction. Find the mechanical energy and the speed at the bottom.'),
      preset: { h: 4.5, m: 1.5, mu: 0 },
      asks: [
        { sym: 'W', name: b('Cơ năng', 'Mechanical energy'), unit: J, ans: 66.15, d: 2, v: 'W0' },
        { sym: 'v_{\\text{max}}', name: b('Tốc độ ở chân dốc', 'Speed at the bottom'), unit: ms, ans: 9.39, d: 2, v: 'vmax' },
      ],
      sol: ['W = 1{,}5\\cdot 9{,}8\\cdot 4{,}5 = 66{,}15\\ \\mathrm{J}', 'v_{\\text{max}} = \\sqrt{2gh} = \\sqrt{88{,}2} \\approx 9{,}39\\ \\mathrm{m/s}'],
      tip: b('Thử bật ma sát trên mô phỏng: cơ năng giảm dần, phần mất đi thành nhiệt.', 'Turn on friction in the simulation: mechanical energy drops and the loss becomes heat.'),
    },
  ],
  collision: [
    {
      q: b('Xe 1 (2 kg) chạy 3 m/s va chạm đàn hồi với xe 2 (1 kg) đang đứng yên. Tính động lượng hệ và vận tốc mỗi xe sau va chạm.',
        'Cart 1 (2 kg) at 3 m/s collides elastically with cart 2 (1 kg) at rest. Find the total momentum and each velocity after the collision.'),
      preset: { m1: 2, v1: 3, m2: 1, v2: 0, type: 'elastic' },
      asks: [
        { sym: 'p', name: b('Động lượng hệ', 'Total momentum'), unit: p, ans: 6, d: 1, v: 'pb' },
        { sym: "v_1'", name: b('Vận tốc xe 1 sau', 'Cart 1 after'), unit: ms, ans: 1, d: 1, v: 'a1' },
        { sym: "v_2'", name: b('Vận tốc xe 2 sau', 'Cart 2 after'), unit: ms, ans: 4, d: 1, v: 'a2' },
      ],
      sol: ['p = m_1v_1 = 2\\cdot 3 = 6\\ \\mathrm{kg\\cdot m/s}', "v_1' = \\dfrac{m_1 - m_2}{m_1 + m_2}v_1 = \\dfrac{1}{3}\\cdot 3 = 1\\ \\mathrm{m/s}", "v_2' = \\dfrac{2m_1}{m_1 + m_2}v_1 = \\dfrac{4}{3}\\cdot 3 = 4\\ \\mathrm{m/s}"],
    },
    {
      q: b('Xe 1 (1 kg) chạy 3 m/s va chạm mềm (dính vào nhau) với xe 2 (2 kg) đang đứng yên. Tính vận tốc chung sau va chạm và phần động năng bị mất.',
        'Cart 1 (1 kg) at 3 m/s hits cart 2 (2 kg) at rest and they stick together. Find the common velocity and the kinetic energy lost.'),
      preset: { m1: 1, v1: 3, m2: 2, v2: 0, type: 'stick' },
      asks: [
        { sym: "v'", name: b('Vận tốc chung', 'Common velocity'), unit: ms, ans: 1, d: 1, v: 'a1' },
        { sym: '\\Delta W_{\\text{đ}}', name: b('Động năng bị mất', 'Kinetic energy lost'), unit: J, ans: 3, d: 1, v: 'dK' },
      ],
      sol: ["v' = \\dfrac{m_1v_1}{m_1 + m_2} = \\dfrac{3}{3} = 1\\ \\mathrm{m/s}", "\\Delta W_{\\text{đ}} = \\tfrac12\\cdot 1\\cdot 3^2 - \\tfrac12\\cdot 3\\cdot 1^2 = 4{,}5 - 1{,}5 = 3\\ \\mathrm{J}"],
    },
  ],
  circular: [
    {
      q: b('Quả cầu 0,2 kg buộc vào dây dài 1 m, quay tròn đều với tốc độ 3 m/s. Tính tốc độ góc, chu kì, gia tốc hướng tâm và lực hướng tâm.',
        'A 0.2 kg ball on a 1 m string moves in a circle at 3 m/s. Find the angular speed, the period, the centripetal acceleration and force.'),
      preset: { r: 1, v: 3, m: 0.2 },
      asks: [
        { sym: '\\omega', name: b('Tốc độ góc', 'Angular speed'), unit: rad, ans: 3, d: 1, v: 'w' },
        { sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 2.09, d: 2, v: 'T' },
        { sym: 'a_{\\text{ht}}', name: b('Gia tốc hướng tâm', 'Centripetal acceleration'), unit: ms2, ans: 9, d: 1, v: 'aht' },
        { sym: 'F_{\\text{ht}}', name: b('Lực hướng tâm', 'Centripetal force'), unit: N, ans: 1.8, d: 1, v: 'Fht' },
      ],
      sol: ['\\omega = \\dfrac{v}{r} = 3\\ \\mathrm{rad/s},\\quad T = \\dfrac{2\\pi}{\\omega} \\approx 2{,}09\\ \\mathrm{s}', 'a_{\\text{ht}} = \\dfrac{v^2}{r} = 9\\ \\mathrm{m/s^2},\\quad F_{\\text{ht}} = ma_{\\text{ht}} = 1{,}8\\ \\mathrm{N}'],
    },
    {
      q: b('Vật 1 kg chuyển động tròn đều bán kính 2 m với tốc độ 8 m/s. Tính chu kì và lực hướng tâm.', 'A 1 kg object moves in a 2 m circle at 8 m/s. Find the period and the centripetal force.'),
      preset: { r: 2, v: 8, m: 1 },
      asks: [
        { sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 1.57, d: 2, v: 'T' },
        { sym: 'F_{\\text{ht}}', name: b('Lực hướng tâm', 'Centripetal force'), unit: N, ans: 32, d: 0, v: 'Fht' },
      ],
      sol: ['T = \\dfrac{2\\pi r}{v} = \\dfrac{4\\pi}{8} \\approx 1{,}57\\ \\mathrm{s}', 'F_{\\text{ht}} = \\dfrac{mv^2}{r} = \\dfrac{1\\cdot 64}{2} = 32\\ \\mathrm{N}'],
    },
  ],
  spring: [
    {
      q: b('Treo vật 1 kg vào lò xo có độ cứng 100 N/m. Khi cân bằng, lò xo dãn bao nhiêu?', 'A 1 kg mass hangs on a spring with k = 100 N/m. How much does the spring stretch at equilibrium?'),
      preset: { m: 1, k: 100 },
      asks: [
        { sym: 'P', name: b('Trọng lượng', 'Weight'), unit: N, ans: 9.8, d: 1, v: 'P' },
        { sym: '\\Delta l', name: b('Độ dãn', 'Extension'), unit: m, ans: 0.098, d: 3, v: 'dl' },
      ],
      sol: ['F_{\\text{đh}} = P = mg = 9{,}8\\ \\mathrm{N}', '\\Delta l = \\dfrac{P}{k} = \\dfrac{9{,}8}{100} = 0{,}098\\ \\mathrm{m}'],
    },
    {
      q: b('Treo vật 2 kg vào lò xo có độ cứng 80 N/m. Tính độ dãn của lò xo.', 'A 2 kg mass hangs on a spring with k = 80 N/m. Find the extension.'),
      preset: { m: 2, k: 80 },
      asks: [{ sym: '\\Delta l', name: b('Độ dãn', 'Extension'), unit: m, ans: 0.245, d: 3, v: 'dl' }],
      sol: ['\\Delta l = \\dfrac{mg}{k} = \\dfrac{19{,}6}{80} = 0{,}245\\ \\mathrm{m}'],
    },
  ],
  pressure: [
    {
      q: b('Một thợ lặn ở độ sâu 3 m trong nước ngọt (ρ = 1000 kg/m³). Tính áp suất do nước gây ra và áp suất tổng (p_a = 101 325 Pa).',
        'A diver is 3 m deep in fresh water (ρ = 1000 kg/m³). Find the pressure due to the water and the total pressure (p_a = 101 325 Pa).'),
      preset: { h: 3, liq: 'water', atm: true },
      asks: [
        { sym: '\\rho g h', name: b('Áp suất do nước', 'Water pressure'), unit: Pa, ans: 29400, d: 0, v: 'pl' },
        { sym: 'p', name: b('Áp suất tổng', 'Total pressure'), unit: Pa, ans: 130725, d: 0, v: 'P' },
      ],
      sol: ['\\rho g h = 1000\\cdot 9{,}8\\cdot 3 = 29\\,400\\ \\mathrm{Pa}', 'p = 101\\,325 + 29\\,400 = 130\\,725\\ \\mathrm{Pa}'],
    },
    {
      q: b('Ở độ sâu 5 m dưới nước biển (ρ = 1030 kg/m³), áp suất tổng bằng bao nhiêu?', 'What is the total pressure 5 m deep in sea water (ρ = 1030 kg/m³)?'),
      preset: { h: 5, liq: 'sea', atm: true },
      asks: [{ sym: 'p', name: b('Áp suất tổng', 'Total pressure'), unit: Pa, ans: 151795, d: 0, v: 'P' }],
      sol: ['p = p_a + \\rho g h = 101\\,325 + 1030\\cdot 9{,}8\\cdot 5 = 151\\,795\\ \\mathrm{Pa}'],
    },
  ],

  /* ---------------- LỚP 11 ---------------- */
  pendulum: [
    {
      q: b('Con lắc đơn dài 0,5 m dao động nhỏ tại nơi có g = 9,8 m/s². Tính chu kì và tần số.', 'A 0.5 m simple pendulum swings with small amplitude where g = 9.8 m/s². Find the period and the frequency.'),
      preset: { L: 0.5, th0: 10, g: 9.8, damp: false },
      asks: [
        { sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 1.42, d: 2, v: 'T' },
        { sym: 'f', name: b('Tần số', 'Frequency'), unit: Hz, ans: 0.70, d: 2, v: 'f' },
      ],
      sol: ['T = 2\\pi\\sqrt{\\dfrac{l}{g}} = 2\\pi\\sqrt{\\dfrac{0{,}5}{9{,}8}} \\approx 1{,}42\\ \\mathrm{s}', 'f = \\dfrac{1}{T} \\approx 0{,}70\\ \\mathrm{Hz}'],
      tip: b('Chạy mô phỏng và so sánh với chu kì đo được ở mục ③.', 'Run it and compare with the measured period in section ③.'),
    },
    {
      q: b('Đưa con lắc dài 1 m lên Mặt Trăng (g = 1,6 m/s²). Chu kì bằng bao nhiêu? Con lắc dao động nhanh hơn hay chậm hơn trên Trái Đất?',
        'A 1 m pendulum is taken to the Moon (g = 1.6 m/s²). What is its period? Faster or slower than on Earth?'),
      preset: { L: 1, th0: 10, g: 1.6, damp: false },
      asks: [{ sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 4.97, d: 2, v: 'T' }],
      sol: ['T = 2\\pi\\sqrt{\\dfrac{1}{1{,}6}} \\approx 4{,}97\\ \\mathrm{s}\\ \\text{(chậm hơn, trên Trái Đất } T \\approx 2{,}01\\ \\mathrm{s})'],
    },
  ],
  waves: [
    {
      q: b('Một sóng có tần số 0,5 Hz truyền với tốc độ 2 m/s. Tính chu kì và bước sóng.', 'A wave of frequency 0.5 Hz travels at 2 m/s. Find the period and the wavelength.'),
      preset: { f: 0.5, v: 2 },
      asks: [
        { sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 2, d: 1, v: 'T' },
        { sym: '\\lambda', name: b('Bước sóng', 'Wavelength'), unit: m, ans: 4, d: 1, v: 'lam' },
      ],
      sol: ['T = \\dfrac{1}{f} = 2\\ \\mathrm{s}', '\\lambda = \\dfrac{v}{f} = \\dfrac{2}{0{,}5} = 4\\ \\mathrm{m}'],
      tip: b('Dùng thước trên mô phỏng đo khoảng cách giữa hai đỉnh sóng liên tiếp.', 'Use the ruler on the simulation to measure between two neighbouring crests.'),
    },
    {
      q: b('Sóng có tần số 1,25 Hz, tốc độ truyền 2,5 m/s. Tính chu kì và bước sóng.', 'A wave has frequency 1.25 Hz and speed 2.5 m/s. Find the period and the wavelength.'),
      preset: { f: 1.25, v: 2.5 },
      asks: [
        { sym: 'T', name: b('Chu kì', 'Period'), unit: s, ans: 0.8, d: 1, v: 'T' },
        { sym: '\\lambda', name: b('Bước sóng', 'Wavelength'), unit: m, ans: 2, d: 1, v: 'lam' },
      ],
      sol: ['T = \\dfrac{1}{1{,}25} = 0{,}8\\ \\mathrm{s}', '\\lambda = vT = 2{,}5\\cdot 0{,}8 = 2\\ \\mathrm{m}'],
    },
  ],
  ohm: [
    {
      q: b('Nguồn điện có suất điện động 12 V, điện trở trong 1 Ω, mắc với điện trở ngoài 5 Ω. Tính cường độ dòng điện, hiệu điện thế mạch ngoài và công suất mạch ngoài.',
        'A 12 V source with 1 Ω internal resistance is connected to a 5 Ω resistor. Find the current, the terminal voltage and the power delivered to the resistor.'),
      preset: { E: 12, R: 5, r: 1, closed: true },
      asks: [
        { sym: 'I', name: b('Cường độ dòng điện', 'Current'), unit: A, ans: 2, d: 1, v: 'I' },
        { sym: 'U', name: b('Hiệu điện thế mạch ngoài', 'Terminal voltage'), unit: V, ans: 10, d: 1, v: 'U' },
        { sym: '\\mathscr{P}', name: b('Công suất mạch ngoài', 'Power in the resistor'), unit: W, ans: 20, d: 1, v: 'P' },
      ],
      sol: ['I = \\dfrac{\\mathscr{E}}{R + r} = \\dfrac{12}{5 + 1} = 2\\ \\mathrm{A}', 'U = IR = 10\\ \\mathrm{V},\\quad \\mathscr{P} = UI = 20\\ \\mathrm{W}'],
    },
    {
      q: b('Nguồn 9 V, điện trở trong 1 Ω, mạch ngoài 8 Ω. Tính dòng điện và độ giảm thế trên điện trở trong.', 'A 9 V source with 1 Ω internal resistance and an 8 Ω load. Find the current and the voltage drop across the internal resistance.'),
      preset: { E: 9, R: 8, r: 1, closed: true },
      asks: [
        { sym: 'I', name: b('Cường độ dòng điện', 'Current'), unit: A, ans: 1, d: 1, v: 'I' },
        { sym: 'Ir', name: b('Độ giảm thế trong nguồn', 'Internal voltage drop'), unit: V, ans: 1, d: 1, v: 'Ur' },
      ],
      sol: ['I = \\dfrac{9}{8 + 1} = 1\\ \\mathrm{A}', 'Ir = 1\\cdot 1 = 1\\ \\mathrm{V}'],
    },
  ],

  /* ---------------- LỚP 12 ---------------- */
  gas: [
    {
      q: b('0,1 mol khí lí tưởng (100 hạt trên mô phỏng) ở 600 K trong bình 10 L. Tính áp suất khí. So sánh với khi ở 300 K.',
        '0.1 mol of ideal gas (100 particles on the simulation) at 600 K in a 10 L container. Find the pressure. Compare with 300 K.'),
      preset: { T: 600, V: 10, N: 100 },
      asks: [{ sym: 'p', name: b('Áp suất', 'Pressure'), unit: Pa, ans: 49884, d: 0, v: 'P' }],
      sol: ['p = \\dfrac{nRT}{V} = \\dfrac{0{,}1\\cdot 8{,}314\\cdot 600}{0{,}010} \\approx 49\\,884\\ \\mathrm{Pa}\\ \\text{(gấp đôi so với 300 K)}'],
      tip: b('Áp suất đo trên mô phỏng dao động quanh giá trị tính, đợi vài giây cho ổn định.', 'The measured pressure fluctuates around the calculated value; wait a few seconds for it to settle.'),
    },
    {
      q: b('0,05 mol khí (50 hạt) ở 400 K, thể tích 4 L. Tính áp suất.', '0.05 mol of gas (50 particles) at 400 K in 4 L. Find the pressure.'),
      preset: { T: 400, V: 4, N: 50 },
      asks: [{ sym: 'p', name: b('Áp suất', 'Pressure'), unit: Pa, ans: 41570, d: 0, v: 'P' }],
      sol: ['p = \\dfrac{0{,}05\\cdot 8{,}314\\cdot 400}{0{,}004} = 41\\,570\\ \\mathrm{Pa}'],
    },
  ],

  /* ---------------- ÔN TẬP KHTN 9 ---------------- */
  refraction: [
    {
      q: b('Tia sáng đi từ không khí (n₁ = 1) vào nước (n₂ = 1,33) với góc tới 60°. Tính góc khúc xạ.', 'Light goes from air (n₁ = 1) into water (n₂ = 1.33) at 60° incidence. Find the refraction angle.'),
      preset: { n1: 1, n2: 1.33, i: 60 },
      asks: [
        { sym: '\\sin r', name: b('sin góc khúc xạ', 'sine of refraction angle'), unit: '', ans: 0.651, d: 3, v: 'sr' },
        { sym: 'r', name: b('Góc khúc xạ', 'Refraction angle'), unit: deg, ans: 40.6, d: 1, v: 'r' },
      ],
      sol: ['\\sin r = \\dfrac{n_1\\sin i}{n_2} = \\dfrac{\\sin 60^\\circ}{1{,}33} \\approx 0{,}651', 'r \\approx 40{,}6^\\circ'],
    },
    {
      q: b('Tia sáng đi từ thuỷ tinh (n₁ = 1,5) ra không khí. Tính góc tới giới hạn. Với góc tới 50° thì xảy ra hiện tượng gì?',
        'Light goes from glass (n₁ = 1.5) into air. Find the critical angle. What happens at 50° incidence?'),
      preset: { n1: 1.5, n2: 1, i: 50 },
      asks: [{ sym: 'i_{\\text{gh}}', name: b('Góc tới giới hạn', 'Critical angle'), unit: deg, ans: 41.8, d: 1, v: 'igh' }],
      sol: ['\\sin i_{\\text{gh}} = \\dfrac{n_2}{n_1} = \\dfrac{1}{1{,}5} \\Rightarrow i_{\\text{gh}} \\approx 41{,}8^\\circ', 'i = 50^\\circ > i_{\\text{gh}} \\Rightarrow \\text{phản xạ toàn phần}'],
    },
  ],
};
