/* Lực ma sát (Bài 18): kéo khối gỗ bằng lực F nằm ngang. Đứng yên khi F ≤ μn·N (ma sát nghỉ = F),
   trượt khi F vượt quá ma sát nghỉ cực đại, lúc đó ma sát trượt = μt·N. Diện tích tiếp xúc không ảnh hưởng. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8;
const PAIRS = {
  wood: { en: 'Wood on wood', vi: 'Gỗ trên gỗ', s: 0.5, k: 0.3, color: '#d9b98c' },
  rubber: { en: 'Rubber on concrete', vi: 'Cao su trên bê tông', s: 0.9, k: 0.7, color: '#c9c9c9' },
  steel: { en: 'Steel on ice', vi: 'Thép trên băng', s: 0.1, k: 0.03, color: '#d8f0fb' },
};

const sim = {
  id: 'friction',
  grade: 10,
  topic: 'mech',
  title: { en: 'Friction', vi: 'Lực ma sát' },
  summary: {
    en: 'Pull a block harder and harder. Find when it starts to slide, and test whether the contact area matters.',
    vi: 'Kéo khối gỗ mạnh dần. Tìm lúc nó bắt đầu trượt và kiểm tra xem diện tích tiếp xúc có ảnh hưởng không.',
  },
  controls: [
    { type: 'slider', key: 'F', label: { en: 'Pulling force F', vi: 'Lực kéo F' }, min: 0, max: 80, step: 1, value: 10, unit: 'N' },
    { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 1, max: 10, step: 0.5, value: 4, unit: 'kg', reset: true },
    { type: 'choice', key: 'pair', label: { en: 'Surfaces', vi: 'Cặp bề mặt' }, value: 'wood', reset: true, options: Object.entries(PAIRS).map(([value, o]) => ({ value, label: { en: `${o.en} (μs = ${o.s}, μk = ${o.k})`, vi: `${o.vi} (μn = ${String(o.s).replace('.', ',')}, μt = ${String(o.k).replace('.', ',')})` } })) },
    { type: 'choice', key: 'face', label: { en: 'How the block lies', vi: 'Cách đặt khối gỗ' }, value: 'flat', reset: true, options: [
      { value: 'flat', label: { en: 'Lying flat (large contact area)', vi: 'Nằm ngang (diện tích tiếp xúc lớn)' } },
      { value: 'side', label: { en: 'Standing up (small contact area)', vi: 'Dựng đứng (diện tích tiếp xúc nhỏ)' } },
    ] },
  ],
  hint: { en: 'Tip: move the force slider slowly while the simulation runs.', vi: 'Mẹo: kéo thanh lực từ từ trong khi mô phỏng đang chạy.' },

  init(p) {
    return { t: 0, x: 0, v: 0, moving: false, fr: 0, pair: p.pair, slipAt: null, Fmax: 0 };
  },

  step(s, dt, p) {
    const pr = PAIRS[s.pair], N = p.m * G;
    s.t += dt;
    s.Fmax = Math.max(s.Fmax, p.F);
    if (!s.moving) {
      if (p.F > pr.s * N) { s.moving = true; if (s.slipAt === null) s.slipAt = p.F; }
      else { s.fr = p.F; s.v = 0; return; }
    }
    s.fr = pr.k * N;
    const a = (p.F - s.fr) / p.m;
    s.v += a * dt;
    if (s.v <= 0) { s.v = 0; s.moving = false; s.fr = Math.min(p.F, pr.s * N); return; }
    s.x += s.v * dt;
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f7f8fc');
    const pr = PAIRS[s.pair], N = p.m * G;
    const ground = H * 0.66, scale = 30;
    const camX = Math.max(0, s.x * scale - W * 0.3);
    ctx.fillStyle = pr.color; ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = '#8c8270'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(W, ground); ctx.stroke();
    for (let m = Math.floor(camX / scale); m * scale - camX < W; m++) {
      const x = m * scale - camX + 80;
      ctx.fillStyle = '#8c8270'; ctx.fillRect(x, ground, 1, m % 5 === 0 ? 10 : 5);
    }
    const flat = p.face === 'flat';
    const bw = flat ? 150 : 60, bh = flat ? 60 : 130;
    const bx = s.x * scale - camX + 80, by = ground - bh;
    ctx.fillStyle = '#b07a43'; ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#7a5129'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    for (let i = 1; i < 4; i++) { ctx.strokeStyle = 'rgba(80,50,20,.25)'; ctx.beginPath(); ctx.moveTo(bx + 6, by + (bh * i) / 4); ctx.lineTo(bx + bw - 6, by + (bh * i) / 4 + 3); ctx.stroke(); }
    D.text(ctx, `${n(p.m, 1)} kg`, bx + bw / 2, by + bh / 2, { align: 'center', color: '#fff', weight: 700 });
    // dây kéo + lực
    const k = 2.2, cy = by + bh / 2;
    if (p.F > 0) {
      D.arrow(ctx, bx + bw, cy, bx + bw + p.F * k, cy, '#1f8a4c');
      D.text(ctx, `F = ${n(p.F, 0)} N`, bx + bw + p.F * k + 8, cy, { color: '#1f8a4c', weight: 700 });
    }
    if (s.fr > 0.01) {
      D.arrow(ctx, bx + bw / 2, ground + 3, bx + bw / 2 - s.fr * k, ground + 3, '#c0302a');
      D.text(ctx, `${pick(s.moving ? { en: 'Kinetic friction', vi: 'Ma sát trượt' } : { en: 'Static friction', vi: 'Ma sát nghỉ' })} = ${n(s.fr, 1)} N`, bx + bw / 2 - s.fr * k / 2, ground + 26, { align: 'center', color: '#c0302a', weight: 700, size: 12, bg: 'rgba(255,255,255,.85)' });
    }
    // trọng lực và phản lực (thu nhỏ)
    D.arrow(ctx, bx + bw / 2, by + bh, bx + bw / 2, by + bh + Math.min(N, 98) * 0.5, 'rgba(90,63,214,.65)', 2);
    D.arrow(ctx, bx + bw / 2, by, bx + bw / 2, by - Math.min(N, 98) * 0.5, 'rgba(14,110,99,.7)', 2);
    D.text(ctx, `N = ${n(N, 1)} N`, bx + bw / 2 + 8, by - Math.min(N, 98) * 0.5, { color: '#0e6e63', size: 12, weight: 700 });
    // đồ thị: ma sát theo lực kéo
    const gx = W - 280, gy = 42, gw = 240, gh = Math.min(140, H * 0.28);
    const Fm = Math.max(80, pr.s * N * 1.4);
    const fs = pr.s * N, fk = pr.k * N;
    D.plot(ctx, gx, gy, gw, gh, {
      xMax: Fm, yMax: Math.max(fs * 1.25, 5), xLabel: pick({ en: 'F (N)', vi: 'F (N)' }), yLabel: pick({ en: 'Friction (N)', vi: 'Ma sát (N)' }),
      series: [{ pts: [[0, 0], [fs, fs]], color: '#e08a1e' }, { pts: [[fs, fk], [Fm, fk]], color: '#c0302a' }],
      marker: [Math.min(p.F, Fm), s.fr],
    });
  },

  readouts: (s, p) => {
    const pr = PAIRS[s.pair], N = p.m * G;
    return [
      { label: { en: 'Normal force N', vi: 'Phản lực N' }, value: N, unit: 'N' },
      { label: { en: 'Max static friction μs·N', vi: 'Ma sát nghỉ cực đại μn·N' }, value: pr.s * N, unit: 'N' },
      { label: { en: 'Kinetic friction μk·N', vi: 'Ma sát trượt μt·N' }, value: pr.k * N, unit: 'N' },
      { label: { en: 'Friction now', vi: 'Ma sát lúc này' }, value: s.fr, unit: 'N' },
      { label: { en: 'Acceleration a', vi: 'Gia tốc a' }, value: s.moving ? (p.F - s.fr) / p.m : 0, unit: 'm/s²' },
      { label: { en: 'Velocity v', vi: 'Vận tốc v' }, value: s.v, unit: 'm/s' },
    ];
  },

  describe(s, p) {
    const pr = PAIRS[s.pair], N = p.m * G, e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (!s.moving && p.F === 0) return { en: 'No force is pulling the block, so there is no friction either. Increase F slowly.', vi: 'Chưa có lực kéo nên cũng chưa có ma sát. Hãy tăng F từ từ.' };
    if (!s.moving)
      return { en: `The block does not move. Static friction (${e(s.fr)} N) is exactly equal to F. It can grow up to ${e(pr.s * N)} N.`, vi: `Khối gỗ chưa chuyển động. Ma sát nghỉ (${v(s.fr)} N) bằng đúng lực kéo F. Nó có thể tăng tới ${v(pr.s * N)} N.` };
    return { en: `The block is sliding. Kinetic friction is ${e(pr.k * N)} N whatever the pulling force, and whether the block lies flat or stands up.`, vi: `Khối gỗ đang trượt. Ma sát trượt bằng ${v(pr.k * N)} N, không phụ thuộc lực kéo và cũng không phụ thuộc khối gỗ đặt nằm hay dựng đứng.` };
  },

  ideas: [
    { en: 'Static friction stops a resting object from sliding. It is equal and opposite to the pulling force, up to a maximum μs·N.', vi: 'Ma sát nghỉ giữ cho vật không trượt. Nó cân bằng với lực kéo, tối đa bằng μn·N.' },
    { en: 'Kinetic (sliding) friction: F = μk·N, opposite to the motion. μk is usually smaller than μs.', vi: 'Ma sát trượt: F = μt·N, ngược chiều chuyển động. μt thường nhỏ hơn μn.' },
    { en: 'Friction depends on the materials and on the normal force N, not on the contact area or the speed.', vi: 'Ma sát phụ thuộc vật liệu, tình trạng bề mặt và áp lực N, không phụ thuộc diện tích tiếp xúc và tốc độ.' },
    { en: 'On a horizontal surface with only a horizontal pull, N = m·g.', vi: 'Trên mặt ngang, khi lực kéo nằm ngang: N = m·g.' },
  ],

  vocab: [
    { en: 'friction', ipa: '/ˈfrɪk.ʃən/', vi: 'ma sát', ex: { en: 'Friction acts opposite to the motion.', vi: 'Lực ma sát ngược chiều chuyển động.' } },
    { en: 'static friction', ipa: '/ˌstæt.ɪk ˈfrɪk.ʃən/', vi: 'ma sát nghỉ', ex: { en: 'Static friction keeps the box from sliding.', vi: 'Ma sát nghỉ giữ cho chiếc hộp không trượt.' } },
    { en: 'kinetic friction', ipa: '/kɪˌnet.ɪk ˈfrɪk.ʃən/', vi: 'ma sát trượt', ex: { en: 'Kinetic friction acts on a sliding block.', vi: 'Ma sát trượt tác dụng lên khối gỗ đang trượt.' } },
    { en: 'coefficient of friction', ipa: '/ˌkəʊ.ɪˈfɪʃ.ənt əv ˈfrɪk.ʃən/', vi: 'hệ số ma sát', ex: { en: 'Ice has a very small coefficient of friction.', vi: 'Băng có hệ số ma sát rất nhỏ.' } },
    { en: 'normal force', ipa: '/ˈnɔː.məl fɔːs/', vi: 'phản lực (áp lực) vuông góc', ex: { en: 'The normal force pushes up on the block.', vi: 'Phản lực đẩy khối gỗ lên trên.' } },
    { en: 'contact area', ipa: '/ˈkɒn.tækt ˌeə.ri.ə/', vi: 'diện tích tiếp xúc', ex: { en: 'The contact area does not change the friction force.', vi: 'Diện tích tiếp xúc không làm thay đổi lực ma sát.' } },
    { en: 'surface', ipa: '/ˈsɜː.fɪs/', vi: 'bề mặt', ex: { en: 'A rough surface gives more friction.', vi: 'Bề mặt nhám tạo ra ma sát lớn hơn.' } },
  ],

  quiz: [
    {
      q: { en: 'A 4 kg block slides on wood (μk = 0.3, g = 10 m/s²). The kinetic friction force is…', vi: 'Khối gỗ 4 kg trượt trên mặt gỗ (μt = 0,3; g = 10 m/s²). Lực ma sát trượt bằng…' },
      options: [{ en: '1.2 N', vi: '1,2 N' }, { en: '12 N', vi: '12 N' }, { en: '40 N', vi: '40 N' }, { en: '120 N', vi: '120 N' }],
      answer: 1,
      explain: { en: 'F = μk·m·g = 0.3 × 4 × 10 = 12 N.', vi: 'F = μt·m·g = 0,3 × 4 × 10 = 12 N.' },
    },
    {
      q: { en: 'You pull a resting block with 5 N and it does not move. The static friction is…', vi: 'Kéo khối gỗ đang đứng yên bằng lực 5 N nhưng nó không chuyển động. Ma sát nghỉ bằng…' },
      options: [{ en: '0 N', vi: '0 N' }, { en: '5 N', vi: '5 N' }, { en: 'more than 5 N', vi: 'lớn hơn 5 N' }],
      answer: 1,
      explain: { en: 'The block is at rest, so the forces balance: static friction = 5 N.', vi: 'Vật đứng yên nên các lực cân bằng: ma sát nghỉ = 5 N.' },
    },
    {
      q: { en: 'Turning the block from flat to standing up (same mass) makes the kinetic friction…', vi: 'Dựng khối gỗ từ nằm sang đứng (cùng khối lượng) thì ma sát trượt…' },
      options: [{ en: 'larger', vi: 'lớn hơn' }, { en: 'smaller', vi: 'nhỏ hơn' }, { en: 'the same', vi: 'không đổi' }],
      answer: 2,
      explain: { en: 'Friction does not depend on the contact area.', vi: 'Ma sát không phụ thuộc diện tích tiếp xúc.' },
    },
  ],

  poe: {
    setup: { F: 30, m: 4, pair: 'wood', face: 'flat' },
    situation: { en: 'A wooden block is pulled so that it slides. First it lies flat (large contact area), then it stands up (small contact area). Mass and surfaces stay the same.', vi: 'Kéo một khối gỗ cho nó trượt. Lần đầu khối gỗ đặt nằm (diện tích tiếp xúc lớn), lần sau dựng đứng (diện tích tiếp xúc nhỏ). Khối lượng và bề mặt không đổi.' },
    predict: {
      q: { en: 'How does the kinetic friction compare in the two cases?', vi: 'So sánh lực ma sát trượt trong hai trường hợp?' },
      options: [{ en: 'Larger when lying flat', vi: 'Lớn hơn khi đặt nằm' }, { en: 'Larger when standing up', vi: 'Lớn hơn khi dựng đứng' }, { en: 'The same in both cases', vi: 'Bằng nhau trong cả hai trường hợp' }],
      answer: 2,
    },
    observe: { en: 'Set F = 30 N and read the kinetic friction. Then change "How the block lies" to Standing up and read it again.', vi: 'Đặt F = 30 N và đọc lực ma sát trượt. Sau đó đổi "Cách đặt khối gỗ" sang Dựng đứng rồi đọc lại.' },
    explanation: { en: 'Kinetic friction F = μk·N depends only on the materials and the normal force. The contact area changes, but the friction force stays the same.', vi: 'Ma sát trượt F = μt·N chỉ phụ thuộc vật liệu và áp lực N. Diện tích tiếp xúc thay đổi nhưng lực ma sát vẫn như cũ.' },
    transfer: {
      q: { en: 'A second identical block is placed on top of the sliding block. The kinetic friction on the bottom block…', vi: 'Đặt thêm một khối gỗ giống hệt lên trên khối đang trượt. Lực ma sát trượt tác dụng lên khối dưới…' },
      options: [{ en: 'stays the same', vi: 'không đổi' }, { en: 'doubles', vi: 'tăng gấp đôi' }, { en: 'halves', vi: 'giảm một nửa' }],
      answer: 1,
    },
  },

  verify: [
    ...[['wood', 4, 30], ['rubber', 2, 30], ['steel', 10, 20]].map(([pair, m, F]) => ({
      quantity: { en: `Velocity after 2 s: ${PAIRS[pair].en}, m = ${m} kg, F = ${F} N`, vi: `Vận tốc sau 2 s: ${PAIRS[pair].vi}, m = ${m} kg, F = ${F} N` },
      params: { F, m, pair, face: 'flat' }, until: 2, measure: (s) => s.v,
      expected: (p) => ((p.F - PAIRS[p.pair].k * p.m * G) / p.m) * 2, unit: 'm/s', formula: 'v = (F − μt·mg)·t/m',
    })),
    {
      quantity: { en: 'Static friction when F = 10 N < μs·N', vi: 'Ma sát nghỉ khi F = 10 N < μn·N' },
      params: { F: 10, m: 4, pair: 'wood', face: 'flat' }, until: 1, measure: (s) => s.fr, expected: (p) => p.F, unit: 'N', formula: 'Fms nghỉ = F',
    },
    {
      quantity: { en: 'Kinetic friction, block standing up', vi: 'Ma sát trượt khi dựng đứng khối gỗ' },
      params: { F: 30, m: 4, pair: 'wood', face: 'side' }, until: 1, measure: (s) => s.fr, expected: (p) => PAIRS[p.pair].k * p.m * G, unit: 'N', formula: 'F = μt·mg',
    },
  ],
};
export default sim;
