/* Định luật 1 Newton (Bài 14): đẩy vật trong 0,5 s rồi buông tay, vật trượt trên các mặt có ma sát khác nhau.
   Khi đẩy: a = (F − μmg)/m; sau khi buông: a = −μg cho tới khi dừng. Mặt không ma sát: vật đi thẳng đều mãi. */
import { draw as D, num, pick, n } from '../engine/core';

const PUSH_T = 0.5, T_MAX = 20;
const SURF = {
  0.5: { en: 'Sand', vi: 'Cát', color: '#e9d3a1' },
  0.2: { en: 'Wood', vi: 'Gỗ', color: '#d9b98c' },
  0.03: { en: 'Ice', vi: 'Băng', color: '#d8f0fb' },
  0: { en: 'No friction', vi: 'Không ma sát', color: '#e8e4ff' },
};
const G = 9.8;

const sim = {
  id: 'inertia',
  grade: 10,
  topic: 'mech',
  title: { en: "Newton's first law: inertia", vi: 'Định luật 1 Newton: quán tính' },
  summary: {
    en: 'Push a block for half a second, let go, and see how far it slides on sand, wood, ice or a frictionless floor.',
    vi: 'Đẩy khối hộp trong nửa giây rồi buông tay, xem nó trượt bao xa trên cát, gỗ, băng hoặc mặt không ma sát.',
  },
  autoplay: false,
  runLabel: { en: 'Push', vi: 'Đẩy' },
  controls: [
    { type: 'slider', key: 'F', label: { en: 'Push force F', vi: 'Lực đẩy F' }, min: 5, max: 40, step: 1, value: 20, unit: 'N', reset: true },
    { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 1, max: 5, step: 0.5, value: 2, unit: 'kg', reset: true },
    {
      type: 'choice', key: 'mu', label: { en: 'Surface', vi: 'Mặt sàn' }, value: 0.2, reset: true,
      options: [0.5, 0.2, 0.03, 0].map((mu) => ({ value: mu, label: { en: `${SURF[mu].en} (μ = ${mu})`, vi: `${SURF[mu].vi} (μ = ${String(mu).replace('.', ',')})` } })),
    },
  ],

  init(p) {
    return { t: 0, x: 0, v: 0, pushing: true, stopped: false, mu: p.mu, vt: [[0, 0]], vmax: 0 };
  },
  done: (s) => s.stopped || s.t >= T_MAX,

  step(s, dt, p) {
    if (s.stopped || s.t >= T_MAX) return;
    const w = Math.max(0, Math.min(1, (PUSH_T - s.t) / dt)); // phần của bước còn nằm trong lúc đẩy
    s.t += dt;
    s.pushing = w > 0;
    const fr = s.v > 0 || s.pushing ? s.mu * p.m * G : 0;
    const F = p.F * w;
    let a = (F - fr) / p.m;
    if (s.v <= 0 && a < 0) a = 0; // ma sát nghỉ giữ vật đứng yên
    s.v += a * dt;
    if (s.v < 0) s.v = 0;
    s.x += s.v * dt;
    s.vmax = Math.max(s.vmax, s.v);
    if (!s.pushing && s.v === 0 && s.t > PUSH_T) s.stopped = true;
    const last = s.vt[s.vt.length - 1];
    if (s.t - last[0] > 0.04) s.vt.push([s.t, s.v]);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const ground = H * 0.72, scale = 40; // px mỗi mét
    const camX = Math.max(0, s.x * scale - W * 0.35);
    const surf = SURF[s.mu];
    ctx.fillStyle = surf.color;
    ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = '#8c8270'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(W, ground); ctx.stroke();
    // vạch mét
    const first = Math.floor(camX / scale);
    for (let m = first; m * scale - camX < W; m++) {
      const x = m * scale - camX + 60;
      ctx.fillStyle = '#8c8270';
      ctx.fillRect(x, ground, 1, m % 5 === 0 ? 12 : 6);
      if (m % 5 === 0) D.text(ctx, `${m} m`, x, ground + 22, { align: 'center', size: 11, color: '#6b6352' });
    }
    // khối hộp
    const bw = 34 + p.m * 8, bh = 30 + p.m * 5, bx = s.x * scale - camX + 60 - bw / 2, by = ground - bh;
    ctx.fillStyle = '#4c6ef5';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#2b47b9'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    D.text(ctx, `${n(p.m, 1)} kg`, bx + bw / 2, by + bh / 2, { align: 'center', color: '#fff', weight: 700, size: 12 });
    // tay đẩy và các lực
    if (s.pushing && s.t > 0) {
      ctx.fillStyle = '#f2b38a';
      ctx.beginPath(); ctx.ellipse(bx - 16, by + bh / 2, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
      D.arrow(ctx, bx - 70, by - 16, bx - 70 + p.F * 2.4, by - 16, '#1f8a4c');
      D.text(ctx, `F = ${n(p.F, 0)} N`, bx - 70, by - 34, { color: '#1f8a4c', weight: 700, size: 12 });
    }
    if ((s.v > 0 || s.pushing) && s.mu > 0 && s.t > 0) {
      const fr = s.mu * p.m * G;
      D.arrow(ctx, bx + bw / 2, ground + 4, bx + bw / 2 - fr * 2.4, ground + 4, '#c0302a');
      D.text(ctx, `${pick({ en: 'Friction', vi: 'Ma sát' })} ${n(fr, 1)} N`, bx + bw / 2 - fr * 1.2, ground + 40, { align: 'center', color: '#c0302a', weight: 700, size: 12 });
    }
    if (s.v > 0) D.arrow(ctx, bx + bw / 2, by - 10, bx + bw / 2 + Math.min(s.v * 14, 160), by - 10, '#2f5bea', 2.5);
    // đồ thị v–t
    const vMax = Math.max(((p.F - s.mu * p.m * G) / p.m) * PUSH_T * 1.2, 0.5);
    D.plot(ctx, W - 300, 44, 260, Math.min(140, H * 0.3), {
      xMax: T_MAX, yMax: vMax, xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Velocity – time', vi: 'Vận tốc – thời gian' }),
      series: [{ pts: s.vt, color: '#2f5bea', width: 2.6 }], marker: s.t > 0 ? [s.t, s.v] : null,
    });
    D.text(ctx, `${pick({ en: 'Surface', vi: 'Mặt sàn' })}: ${pick(surf)}`, 16, 24, { weight: 700, color: '#4b5470' });
  },

  readouts: (s, p) => [
    { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
    { label: { en: 'Velocity v', vi: 'Vận tốc v' }, value: s.v, unit: 'm/s' },
    { label: { en: 'Distance travelled', vi: 'Quãng đường đã đi' }, value: s.x, unit: 'm' },
    { label: { en: 'Friction force', vi: 'Lực ma sát' }, value: s.v > 0 || s.pushing ? s.mu * p.m * G : 0, unit: 'N' },
    { label: { en: 'Net force', vi: 'Hợp lực' }, value: s.t === 0 || s.stopped ? 0 : (s.pushing ? p.F : 0) - (s.v > 0 || s.pushing ? s.mu * p.m * G : 0), unit: 'N' },
  ],

  describe(s, p) {
    const e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    if (s.t === 0) return { en: 'Press Push. The hand pushes the block for 0.5 s and then lets go. What will the block do after that?', vi: 'Bấm Đẩy. Bàn tay đẩy khối hộp trong 0,5 s rồi buông ra. Sau đó khối hộp sẽ chuyển động thế nào?' };
    if (s.pushing) return { en: `The hand is pushing with ${p.F} N. The block speeds up.`, vi: `Bàn tay đang đẩy với lực ${p.F} N. Khối hộp tăng tốc.` };
    if (s.mu === 0)
      return { en: `No force acts on the block now, and there is no friction. So it keeps moving in a straight line at a constant ${e(s.v)} m/s. This is inertia.`, vi: `Lúc này không có lực nào tác dụng, cũng không có ma sát. Vì vậy khối hộp tiếp tục chuyển động thẳng đều với vận tốc ${v(s.v)} m/s. Đó là quán tính.` };
    if (s.stopped) return { en: `Friction stopped the block after ${e(s.x)} m. On a smoother surface, it would slide further.`, vi: `Ma sát làm khối hộp dừng lại sau ${v(s.x)} m. Trên mặt nhẵn hơn, nó sẽ trượt xa hơn.` };
    return { en: `The hand has let go. Only friction acts along the motion, so the block slows down (${e(s.v)} m/s).`, vi: `Bàn tay đã buông. Theo phương chuyển động chỉ còn lực ma sát nên khối hộp chậm dần (${v(s.v)} m/s).` };
  },

  ideas: [
    { en: "Newton's first law: if no force acts on an object (or the forces balance), it stays at rest or keeps moving in a straight line at constant speed.", vi: 'Định luật 1 Newton: nếu một vật không chịu tác dụng của lực nào (hoặc các lực cân bằng nhau) thì vật đứng yên sẽ tiếp tục đứng yên, đang chuyển động sẽ tiếp tục chuyển động thẳng đều.' },
    { en: 'Inertia is the tendency of an object to keep its velocity.', vi: 'Quán tính là tính chất của mọi vật có xu hướng bảo toàn vận tốc.' },
    { en: 'A force is not needed to keep an object moving. A force is needed to change its velocity.', vi: 'Không cần lực để duy trì chuyển động. Cần có lực để làm thay đổi vận tốc.' },
    { en: 'Objects slow down on real floors because friction acts on them.', vi: 'Trên mặt sàn thật, vật chậm dần vì có lực ma sát tác dụng.' },
  ],

  vocab: [
    { en: 'inertia', ipa: '/ɪˈnɜː.ʃə/', vi: 'quán tính', ex: { en: 'Because of inertia, passengers lean forward when a bus stops suddenly.', vi: 'Do quán tính, hành khách bị chúi về phía trước khi xe buýt dừng đột ngột.' } },
    { en: 'force', ipa: '/fɔːs/', vi: 'lực', ex: { en: 'A force can change the velocity of an object.', vi: 'Lực có thể làm thay đổi vận tốc của vật.' } },
    { en: 'net force', ipa: '/ˌnet ˈfɔːs/', vi: 'hợp lực', ex: { en: 'When the net force is zero, the velocity does not change.', vi: 'Khi hợp lực bằng 0, vận tốc không thay đổi.' } },
    { en: 'friction', ipa: '/ˈfrɪk.ʃən/', vi: 'ma sát', ex: { en: 'Friction slows the block down.', vi: 'Ma sát làm khối hộp chậm lại.' } },
    { en: 'constant velocity', ipa: '/ˌkɒn.stənt vəˈlɒs.ə.ti/', vi: 'vận tốc không đổi', ex: { en: 'On ice, the puck moves at almost constant velocity.', vi: 'Trên băng, quả bóng khúc côn cầu chuyển động với vận tốc gần như không đổi.' } },
    { en: 'at rest', ipa: '/ət ˈrest/', vi: 'đứng yên', ex: { en: 'An object at rest stays at rest unless a force acts on it.', vi: 'Vật đang đứng yên sẽ tiếp tục đứng yên nếu không có lực tác dụng.' } },
    { en: 'velocity', ipa: '/vəˈlɒs.ə.ti/', vi: 'vận tốc', ex: { en: 'Velocity has both size and direction.', vi: 'Vận tốc có cả độ lớn và hướng.' } },
  ],

  quiz: [
    {
      q: { en: 'A puck slides on a perfectly frictionless floor. What does it need to keep moving?', vi: 'Một vật trượt trên mặt sàn hoàn toàn không ma sát. Vật cần gì để tiếp tục chuyển động?' },
      options: [{ en: 'A constant forward force', vi: 'Một lực không đổi hướng về phía trước' }, { en: 'Nothing: it keeps moving', vi: 'Không cần gì: nó tự tiếp tục chuyển động' }, { en: 'A bigger mass', vi: 'Khối lượng lớn hơn' }],
      answer: 1,
      explain: { en: 'With no net force, the velocity stays constant (Newton\'s first law).', vi: 'Khi hợp lực bằng 0, vận tốc giữ không đổi (định luật 1 Newton).' },
    },
    {
      q: { en: 'Why do passengers lean forward when a bus brakes suddenly?', vi: 'Vì sao hành khách bị chúi về phía trước khi xe buýt phanh gấp?' },
      options: [{ en: 'A forward force pushes them', vi: 'Có lực đẩy họ về phía trước' }, { en: 'Because of inertia', vi: 'Do quán tính' }, { en: 'Because of gravity', vi: 'Do trọng lực' }],
      answer: 1,
      explain: { en: 'Their bodies tend to keep moving forward at the old speed.', vi: 'Cơ thể có xu hướng tiếp tục chuyển động về phía trước với tốc độ cũ.' },
    },
    {
      q: { en: 'On which surface does the block slide the furthest after the push?', vi: 'Sau khi đẩy, khối hộp trượt xa nhất trên mặt nào?' },
      options: [{ en: 'Sand', vi: 'Cát' }, { en: 'Wood', vi: 'Gỗ' }, { en: 'Ice', vi: 'Băng' }],
      answer: 2,
      explain: { en: 'Ice has the smallest friction, so the block loses speed most slowly.', vi: 'Băng có ma sát nhỏ nhất nên khối hộp mất tốc độ chậm nhất.' },
    },
  ],

  poe: {
    setup: { F: 20, m: 2, mu: 0 },
    situation: { en: 'A hand pushes a block for 0.5 s on a perfectly frictionless floor, then lets go.', vi: 'Một bàn tay đẩy khối hộp trong 0,5 s trên mặt sàn hoàn toàn không ma sát, rồi buông tay.' },
    predict: {
      q: { en: 'After the hand lets go, how does the block move?', vi: 'Sau khi buông tay, khối hộp chuyển động thế nào?' },
      options: [
        { en: 'It stops at once', vi: 'Dừng lại ngay' },
        { en: 'It slows down and then stops', vi: 'Chậm dần rồi dừng lại' },
        { en: 'It keeps moving at constant speed', vi: 'Tiếp tục chuyển động thẳng đều' },
        { en: 'It keeps speeding up', vi: 'Tiếp tục nhanh dần' },
      ],
      answer: 2,
    },
    observe: { en: 'Press Push and watch the velocity–time graph after 0.5 s. Then try the other surfaces.', vi: 'Bấm Đẩy và quan sát đồ thị vận tốc – thời gian sau thời điểm 0,5 s. Sau đó thử các mặt sàn khác.' },
    explanation: { en: 'After the hand lets go, no force acts along the motion. With no net force, the velocity stays the same: the block moves in a straight line at constant speed. On real floors, friction is what slows it down.', vi: 'Sau khi buông tay, không còn lực nào tác dụng theo phương chuyển động. Hợp lực bằng 0 nên vận tốc không đổi: vật chuyển động thẳng đều. Trên sàn thật, chính lực ma sát làm vật chậm lại.' },
    transfer: {
      q: { en: 'A spacecraft far from any planet switches off its engines. What happens to it?', vi: 'Một tàu vũ trụ ở rất xa mọi hành tinh tắt động cơ. Điều gì xảy ra với tàu?' },
      options: [{ en: 'It slowly stops', vi: 'Từ từ dừng lại' }, { en: 'It keeps moving at the same velocity', vi: 'Tiếp tục chuyển động với vận tốc cũ' }, { en: 'It falls back', vi: 'Rơi ngược trở lại' }],
      answer: 1,
    },
  },

  verify: [
    {
      quantity: { en: 'Speed after push, no friction (F = 20 N, m = 2 kg)', vi: 'Tốc độ sau khi đẩy, không ma sát (F = 20 N, m = 2 kg)' },
      params: { F: 20, m: 2, mu: 0 }, until: 3, measure: (s) => s.v, expected: (p) => (p.F * PUSH_T) / p.m, unit: 'm/s', formula: 'v = F·t/m',
    },
    {
      quantity: { en: 'Distance after 3 s, no friction', vi: 'Quãng đường sau 3 s, không ma sát' },
      params: { F: 20, m: 2, mu: 0 }, until: 3, measure: (s) => s.x,
      expected: (p) => { const a = p.F / p.m; return 0.5 * a * PUSH_T ** 2 + a * PUSH_T * (3 - PUSH_T); }, unit: 'm', formula: 's = ½at₁² + v(t − t₁)',
    },
    ...[0.2, 0.5, 0.03].map((mu) => ({
      quantity: { en: `Total sliding distance, μ = ${mu}`, vi: `Tổng quãng đường trượt, μ = ${String(mu).replace('.', ',')}` },
      params: { F: 20, m: 2, mu }, until: 'done', measure: (s) => s.x,
      expected: (p) => { const a1 = (p.F - p.mu * p.m * G) / p.m, v1 = a1 * PUSH_T; return 0.5 * a1 * PUSH_T ** 2 + (v1 * v1) / (2 * p.mu * G); },
      unit: 'm', formula: 's = ½a₁t₁² + v₁²/(2μg)',
    })),
  ],
};
export default sim;
