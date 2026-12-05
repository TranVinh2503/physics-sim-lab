/* Định luật 3 Newton (Bài 16): hai bạn trượt patin đẩy nhau trong 0,4 s với lực F.
   Lực và phản lực bằng nhau, ngược chiều; gia tốc a = F/m nên người nhẹ lùi nhanh hơn. Bỏ qua ma sát. */
import { draw as D, num, pick, n } from '../engine/core';

const PUSH = 0.4, T_MAX = 4;

const sim = {
  id: 'newton3',
  grade: 10,
  topic: 'mech',
  title: { en: "Newton's third law: action and reaction", vi: 'Định luật 3 Newton: lực và phản lực' },
  summary: {
    en: 'Two skaters push each other. Compare the forces on them and how fast each one moves away.',
    vi: 'Hai bạn trượt patin đẩy nhau. So sánh lực tác dụng lên mỗi người và tốc độ mỗi người lùi ra xa.',
  },
  autoplay: false,
  runLabel: { en: 'Push', vi: 'Đẩy' },
  controls: [
    { type: 'slider', key: 'm1', label: { en: 'Mass of skater A', vi: 'Khối lượng bạn A' }, min: 20, max: 100, step: 5, value: 40, unit: 'kg', reset: true },
    { type: 'slider', key: 'm2', label: { en: 'Mass of skater B', vi: 'Khối lượng bạn B' }, min: 20, max: 100, step: 5, value: 80, unit: 'kg', reset: true },
    { type: 'slider', key: 'F', label: { en: 'Push force', vi: 'Lực đẩy' }, min: 50, max: 400, step: 10, value: 200, unit: 'N', reset: true },
  ],
  init: () => ({ t: 0, x1: -0.35, x2: 0.35, v1: 0, v2: 0 }),
  done: (s) => s.t >= T_MAX,
  step(s, dt, p) {
    const w = Math.max(0, Math.min(1, (PUSH - s.t) / dt)); // phần của bước còn nằm trong lúc đẩy
    s.t += dt;
    const f = p.F * w;
    s.v1 -= (f / p.m1) * dt; s.v2 += (f / p.m2) * dt;
    s.x1 += s.v1 * dt; s.x2 += s.v2 * dt;
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#eef4fb');
    const ground = H * 0.7, k = Math.min(60, W / 14), cx = W / 2;
    ctx.fillStyle = '#d7e3f0'; ctx.fillRect(0, ground, W, H - ground);
    for (let x = -8; x <= 8; x++) { ctx.fillStyle = '#9fb2c8'; ctx.fillRect(cx + x * k, ground, 1, 8); D.text(ctx, `${x}`, cx + x * k, ground + 18, { align: 'center', size: 10, color: '#6c7d92' }); }
    const person = (x, m, c, lab) => {
      const px = cx + x * k, sc = 0.7 + m / 160, hh = 110 * sc;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(px, ground - hh, 13 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px - 12 * sc, ground - hh + 14 * sc, 24 * sc, hh * 0.5);
      ctx.fillRect(px - 10 * sc, ground - hh * 0.36, 8 * sc, hh * 0.33);
      ctx.fillRect(px + 2 * sc, ground - hh * 0.36, 8 * sc, hh * 0.33);
      ctx.fillStyle = '#333'; ctx.fillRect(px - 16 * sc, ground - 6, 32 * sc, 4);
      D.text(ctx, `${lab} · ${m} kg`, px, ground - hh - 28 * sc, { align: 'center', weight: 700, color: c, size: 12 });
      return { px, y: ground - hh * 0.65 };
    };
    const A = person(s.x1, p.m1, '#2f5bea', 'A'), B = person(s.x2, p.m2, '#e0453a', 'B');
    if (s.t > 0 && s.t <= PUSH) {
      const L = p.F * 0.25;
      D.arrow(ctx, A.px, A.y, A.px - L, A.y, '#2f5bea', 4);
      D.arrow(ctx, B.px, B.y, B.px + L, B.y, '#e0453a', 4);
      D.text(ctx, `F(B→A) = ${p.F} N`, A.px - L / 2, A.y - 18, { align: 'center', weight: 700, color: '#2f5bea', size: 12 });
      D.text(ctx, `F(A→B) = ${p.F} N`, B.px + L / 2, B.y - 18, { align: 'center', weight: 700, color: '#e0453a', size: 12 });
    }
    if (s.t > PUSH) {
      D.arrow(ctx, A.px, ground + 34, A.px + s.v1 * 20, ground + 34, '#2f5bea', 2.5);
      D.arrow(ctx, B.px, ground + 34, B.px + s.v2 * 20, ground + 34, '#e0453a', 2.5);
      D.text(ctx, `${n(Math.abs(s.v1), 2)} m/s`, A.px + s.v1 * 10, ground + 52, { align: 'center', color: '#2f5bea', weight: 700, size: 12 });
      D.text(ctx, `${n(s.v2, 2)} m/s`, B.px + s.v2 * 10, ground + 52, { align: 'center', color: '#e0453a', weight: 700, size: 12 });
    }
    D.text(ctx, pick({ en: 'Frictionless ice', vi: 'Mặt băng không ma sát' }), 14, 22, { weight: 700, color: '#4b5470' });
  },

  readouts: (s, p) => [
    { label: { en: 'Force on A', vi: 'Lực tác dụng lên A' }, value: s.t > 0 && s.t <= PUSH ? p.F : 0, unit: 'N' },
    { label: { en: 'Force on B', vi: 'Lực tác dụng lên B' }, value: s.t > 0 && s.t <= PUSH ? p.F : 0, unit: 'N' },
    { label: { en: 'Acceleration of A (while pushing)', vi: 'Gia tốc của A (khi đẩy)' }, value: p.F / p.m1, unit: 'm/s²' },
    { label: { en: 'Acceleration of B (while pushing)', vi: 'Gia tốc của B (khi đẩy)' }, value: p.F / p.m2, unit: 'm/s²' },
    { label: { en: 'Speed of A', vi: 'Tốc độ của A' }, value: Math.abs(s.v1), unit: 'm/s' },
    { label: { en: 'Speed of B', vi: 'Tốc độ của B' }, value: s.v2, unit: 'm/s' },
  ],

  describe(s, p) {
    const e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    if (s.t === 0) return { en: `A (${p.m1} kg) pushes B (${p.m2} kg). Which skater feels the bigger force? Press Push.`, vi: `A (${p.m1} kg) đẩy B (${p.m2} kg). Bạn nào chịu lực lớn hơn? Bấm Đẩy.` };
    if (s.t <= PUSH) return { en: `A pushes B with ${p.F} N, and B pushes A back with exactly ${p.F} N in the opposite direction.`, vi: `A đẩy B với lực ${p.F} N, đồng thời B đẩy lại A đúng ${p.F} N theo chiều ngược lại.` };
    const lighter = p.m1 < p.m2 ? 'A' : p.m1 > p.m2 ? 'B' : null;
    return lighter
      ? { en: `The forces were equal, but ${lighter} is lighter, so ${lighter} got a larger acceleration and moves away faster (A: ${e(Math.abs(s.v1))} m/s, B: ${e(s.v2)} m/s).`, vi: `Hai lực bằng nhau, nhưng ${lighter} nhẹ hơn nên có gia tốc lớn hơn và lùi ra nhanh hơn (A: ${v(Math.abs(s.v1))} m/s, B: ${v(s.v2)} m/s).` }
      : { en: 'Equal masses and equal forces: both move away at the same speed.', vi: 'Khối lượng bằng nhau, lực bằng nhau: hai bạn lùi ra với tốc độ như nhau.' };
  },

  ideas: [
    { en: "Newton's third law: when A exerts a force on B, B exerts a force on A that is equal in size and opposite in direction.", vi: 'Định luật 3 Newton: khi A tác dụng lực lên B thì B cũng tác dụng lên A một lực cùng độ lớn, ngược chiều.' },
    { en: 'Action and reaction act on different objects, so they never cancel each other.', vi: 'Lực và phản lực đặt vào hai vật khác nhau nên không bao giờ triệt tiêu nhau.' },
    { en: 'Equal forces can give different accelerations: a = F/m.', vi: 'Cùng độ lớn lực nhưng gia tốc có thể khác nhau: a = F/m.' },
  ],
  vocab: [
    { en: 'action', ipa: '/ˈæk.ʃən/', vi: 'lực tác dụng', ex: { en: 'The action is the force A exerts on B.', vi: 'Lực tác dụng là lực A đặt lên B.' } },
    { en: 'reaction', ipa: '/riˈæk.ʃən/', vi: 'phản lực', ex: { en: 'Every action has an equal and opposite reaction.', vi: 'Mỗi lực tác dụng đều có một phản lực bằng và ngược chiều.' } },
    { en: 'exert', ipa: '/ɪɡˈzɜːt/', vi: 'tác dụng (lực)', ex: { en: 'The Earth exerts a force on the Moon.', vi: 'Trái Đất tác dụng lực lên Mặt Trăng.' } },
    { en: 'opposite direction', ipa: '/ˈɒp.ə.zɪt daɪˈrek.ʃən/', vi: 'ngược chiều', ex: { en: 'The two forces act in opposite directions.', vi: 'Hai lực tác dụng theo chiều ngược nhau.' } },
    { en: 'interaction', ipa: '/ˌɪn.təˈræk.ʃən/', vi: 'sự tương tác', ex: { en: 'Forces always come from an interaction between two objects.', vi: 'Lực luôn xuất hiện từ tương tác giữa hai vật.' } },
    { en: 'recoil', ipa: '/rɪˈkɔɪl/', vi: 'sự giật lùi', ex: { en: 'A gun recoils when it is fired.', vi: 'Khẩu súng giật lùi khi bắn.' } },
  ],
  quiz: [
    {
      q: { en: 'A truck hits a small car. Which force is bigger?', vi: 'Xe tải va chạm với ô tô nhỏ. Lực nào lớn hơn?' },
      options: [{ en: 'Truck on car', vi: 'Lực xe tải tác dụng lên ô tô' }, { en: 'Car on truck', vi: 'Lực ô tô tác dụng lên xe tải' }, { en: 'They are equal', vi: 'Hai lực bằng nhau' }],
      answer: 2, explain: { en: 'Action and reaction are always equal; the car is damaged more because its mass is smaller.', vi: 'Lực và phản lực luôn bằng nhau; ô tô hư hại nhiều hơn vì khối lượng nhỏ hơn.' },
    },
    {
      q: { en: 'Why don\'t action and reaction cancel out?', vi: 'Vì sao lực và phản lực không triệt tiêu nhau?' },
      options: [{ en: 'They act on different objects', vi: 'Chúng đặt vào hai vật khác nhau' }, { en: 'They are not equal', vi: 'Chúng không bằng nhau' }, { en: 'They act at different times', vi: 'Chúng xuất hiện ở hai thời điểm khác nhau' }],
      answer: 0, explain: { en: 'Forces only cancel when they act on the same object.', vi: 'Các lực chỉ triệt tiêu khi cùng đặt vào một vật.' },
    },
    {
      q: { en: 'A 40 kg and an 80 kg skater push each other. The 40 kg skater moves away…', vi: 'Bạn 40 kg và bạn 80 kg đẩy nhau. Bạn 40 kg lùi ra với tốc độ…' },
      options: [{ en: 'twice as fast', vi: 'gấp đôi' }, { en: 'at the same speed', vi: 'bằng nhau' }, { en: 'half as fast', vi: 'bằng một nửa' }],
      answer: 0, explain: { en: 'Same force and time, half the mass → twice the velocity.', vi: 'Cùng lực, cùng thời gian, khối lượng bằng một nửa → vận tốc gấp đôi.' },
    },
  ],
  poe: {
    setup: { m1: 40, m2: 80, F: 200 },
    situation: { en: 'Skater A (40 kg) and skater B (80 kg) stand on ice and push each other with their hands.', vi: 'Bạn A (40 kg) và bạn B (80 kg) đứng trên mặt băng và đẩy tay nhau.' },
    predict: {
      q: { en: 'Compare the force on A and the force on B while they push.', vi: 'Trong khi đẩy, so sánh lực tác dụng lên A và lực tác dụng lên B.' },
      options: [{ en: 'The force on A is bigger', vi: 'Lực lên A lớn hơn' }, { en: 'The force on B is bigger', vi: 'Lực lên B lớn hơn' }, { en: 'They are equal', vi: 'Hai lực bằng nhau' }],
      answer: 2,
    },
    observe: { en: 'Press Push. Read the two force arrows and the readouts. Then compare their speeds afterwards.', vi: 'Bấm Đẩy. Đọc hai mũi tên lực và bảng số liệu. Sau đó so sánh tốc độ của hai bạn.' },
    explanation: { en: 'By Newton\'s third law, the two forces are equal and opposite. A moves away faster only because A has a smaller mass (a = F/m).', vi: 'Theo định luật 3 Newton, hai lực bằng nhau và ngược chiều. A lùi nhanh hơn chỉ vì A có khối lượng nhỏ hơn (a = F/m).' },
    transfer: {
      q: { en: 'You jump from a small boat to the shore. What happens to the boat?', vi: 'Bạn nhảy từ một chiếc thuyền nhỏ lên bờ. Chiếc thuyền sẽ…' },
      options: [{ en: 'It stays still', vi: 'Đứng yên' }, { en: 'It moves away from the shore', vi: 'Lùi ra xa bờ' }, { en: 'It moves towards the shore', vi: 'Tiến về phía bờ' }],
      answer: 1,
    },
  },
  verify: [[40, 80, 200], [60, 60, 300]].map(([m1, m2, F]) => ({
    quantity: { en: `Speed of A after the push: m = ${m1} kg, F = ${F} N`, vi: `Tốc độ của A sau khi đẩy: m = ${m1} kg, F = ${F} N` },
    params: { m1, m2, F }, until: 2, measure: (s) => Math.abs(s.v1), expected: (p) => (p.F * PUSH) / p.m1, unit: 'm/s', formula: 'v = F·Δt/m',
  })).concat([{
    quantity: { en: 'Total momentum after the push (should be 0)', vi: 'Tổng động lượng sau khi đẩy (phải bằng 0)' },
    params: { m1: 40, m2: 80, F: 200 }, until: 2, measure: (s, p) => p.m1 * s.v1 + p.m2 * s.v2, expected: () => 0, unit: 'kg·m/s', formula: 'm₁v₁ + m₂v₂ = 0',
  }]),
};
export default sim;
