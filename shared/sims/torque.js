/* Moment lực, cân bằng của vật rắn (Bài 21): đòn bập bênh có trục quay ở giữa, hai vật ở hai bên.
   M = F·d. Cân bằng khi M₁ = M₂ (quy tắc moment). Không cân bằng: đòn quay về phía moment lớn hơn. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8, MAX_TILT = 0.28;
const net = (p) => p.m2 * G * p.d2 - p.m1 * G * p.d1; // > 0: quay theo chiều kim đồng hồ (bên phải đi xuống)

const sim = {
  id: 'torque',
  grade: 10,
  topic: 'mech',
  title: { en: 'Moment of a force: the seesaw', vi: 'Moment lực: đòn bập bênh' },
  summary: {
    en: 'Place two masses on a seesaw. Use the principle of moments to make it balance.',
    vi: 'Đặt hai vật lên bập bênh. Dùng quy tắc moment lực để làm nó cân bằng.',
  },
  controls: [
    { type: 'slider', key: 'm1', label: { en: 'Left mass m₁', vi: 'Khối lượng bên trái m₁' }, min: 1, max: 10, step: 1, value: 6, unit: 'kg' },
    { type: 'slider', key: 'd1', label: { en: 'Left distance d₁', vi: 'Cánh tay đòn trái d₁' }, min: 0.5, max: 3, step: 0.25, value: 1, unit: 'm' },
    { type: 'slider', key: 'm2', label: { en: 'Right mass m₂', vi: 'Khối lượng bên phải m₂' }, min: 1, max: 10, step: 1, value: 3, unit: 'kg' },
    { type: 'slider', key: 'd2', label: { en: 'Right distance d₂', vi: 'Cánh tay đòn phải d₂' }, min: 0.5, max: 3, step: 0.25, value: 2.5, unit: 'm' },
  ],
  init: () => ({ tilt: 0 }),
  step(s, dt, p) {
    const M = net(p), target = Math.abs(M) < 1e-6 ? 0 : Math.sign(M) * MAX_TILT;
    s.tilt += (target - s.tilt) * Math.min(1, dt * 4);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f8fc');
    const cx = W / 2, cy = H * 0.62, k = Math.min(W / 7.4, 110);
    ctx.fillStyle = '#e3ecd9'; ctx.fillRect(0, cy + 70, W, H);
    ctx.fillStyle = '#6b7280';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 34, cy + 72); ctx.lineTo(cx + 34, cy + 72); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.tilt);
    ctx.fillStyle = '#b07a43'; ctx.fillRect(-3.2 * k, -8, 6.4 * k, 12);
    for (let d = -3; d <= 3; d += 0.5) { ctx.fillStyle = '#7a5129'; ctx.fillRect(d * k - 0.5, -8, 1, Number.isInteger(d) ? 12 : 6); }
    const box = (d, m, c) => {
      const sz = 22 + m * 3.5;
      ctx.fillStyle = c; ctx.fillRect(d * k - sz / 2, -8 - sz, sz, sz);
      D.text(ctx, `${m} kg`, d * k, -8 - sz / 2, { align: 'center', color: '#fff', weight: 700, size: 12 });
    };
    box(-p.d1, p.m1, '#2f5bea'); box(p.d2, p.m2, '#e0453a');
    ctx.restore();
    // lực và cánh tay đòn (vẽ trong hệ không quay, gần đúng)
    const lx = cx - p.d1 * k * Math.cos(s.tilt), rx = cx + p.d2 * k * Math.cos(s.tilt);
    const ly = cy - p.d1 * k * Math.sin(s.tilt), ry = cy + p.d2 * k * Math.sin(s.tilt);
    D.arrow(ctx, lx, ly, lx, ly + p.m1 * G * 1.2, '#2f5bea', 3);
    D.arrow(ctx, rx, ry, rx, ry + p.m2 * G * 1.2, '#e0453a', 3);
    D.dashed(ctx, cx, cy + 92, lx, cy + 92, '#2f5bea'); D.text(ctx, `d₁ = ${n(p.d1, 2)} m`, (cx + lx) / 2, cy + 106, { align: 'center', color: '#2f5bea', weight: 700, size: 12 });
    D.dashed(ctx, cx, cy + 92, rx, cy + 92, '#e0453a'); D.text(ctx, `d₂ = ${n(p.d2, 2)} m`, (cx + rx) / 2, cy + 106, { align: 'center', color: '#e0453a', weight: 700, size: 12 });
    const M1 = p.m1 * G * p.d1, M2 = p.m2 * G * p.d2;
    D.text(ctx, `M₁ = ${n(M1, 1)} N·m`, 20, 26, { color: '#2f5bea', weight: 800, size: 15 });
    D.text(ctx, `M₂ = ${n(M2, 1)} N·m`, W - 20, 26, { color: '#e0453a', weight: 800, size: 15, align: 'right' });
    D.text(ctx, Math.abs(M1 - M2) < 1e-6 ? pick({ en: 'Balanced ✓', vi: 'Cân bằng ✓' }) : pick({ en: 'Not balanced', vi: 'Chưa cân bằng' }), cx, 26, { align: 'center', weight: 800, color: Math.abs(M1 - M2) < 1e-6 ? '#1f8a4c' : '#b5650d', size: 15 });
  },

  readouts: (s, p) => [
    { label: { en: 'Left moment M₁ = F₁·d₁', vi: 'Moment trái M₁ = F₁·d₁' }, value: p.m1 * G * p.d1, unit: 'N·m' },
    { label: { en: 'Right moment M₂ = F₂·d₂', vi: 'Moment phải M₂ = F₂·d₂' }, value: p.m2 * G * p.d2, unit: 'N·m' },
    { label: { en: 'Net moment', vi: 'Moment tổng hợp' }, value: Math.abs(net(p)), unit: 'N·m' },
    { label: { en: 'd₂ needed to balance', vi: 'd₂ cần để cân bằng' }, value: (p.m1 * p.d1) / p.m2, unit: 'm' },
  ],

  describe(s, p) {
    const M = net(p), e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    if (Math.abs(M) < 1e-6) return { en: `Balanced: m₁·d₁ = m₂·d₂ (${p.m1} × ${e(p.d1)} = ${p.m2} × ${e(p.d2)}). A light mass far away can balance a heavy mass close by.`, vi: `Cân bằng: m₁·d₁ = m₂·d₂ (${p.m1} × ${v(p.d1)} = ${p.m2} × ${v(p.d2)}). Vật nhẹ ở xa có thể cân bằng vật nặng ở gần.` };
    const side = M > 0 ? { en: 'right', vi: 'phải' } : { en: 'left', vi: 'trái' };
    return { en: `The ${side.en} moment is larger, so the seesaw turns down on the ${side.en}. To balance, put the right mass at d₂ = ${e((p.m1 * p.d1) / p.m2)} m.`, vi: `Moment bên ${side.vi} lớn hơn nên bập bênh nghiêng xuống bên ${side.vi}. Để cân bằng, đặt vật bên phải ở d₂ = ${v((p.m1 * p.d1) / p.m2)} m.` };
  },

  ideas: [
    { en: 'The moment of a force about an axis: M = F·d, where d is the perpendicular distance from the axis to the line of the force.', vi: 'Moment lực đối với một trục quay: M = F·d, trong đó d là khoảng cách từ trục quay đến giá của lực (cánh tay đòn).' },
    { en: 'Principle of moments: an object with a fixed axis is balanced when clockwise moments = anticlockwise moments.', vi: 'Quy tắc moment: vật có trục quay cố định cân bằng khi tổng moment làm vật quay theo chiều kim đồng hồ bằng tổng moment làm vật quay ngược chiều.' },
    { en: 'A rigid body is in equilibrium when the net force is zero and the net moment is zero.', vi: 'Vật rắn cân bằng khi hợp lực bằng 0 và tổng moment lực bằng 0.' },
  ],
  vocab: [
    { en: 'moment', ipa: '/ˈməʊ.mənt/', vi: 'moment lực', ex: { en: 'The moment of the force is 20 N·m.', vi: 'Moment của lực là 20 N·m.' } },
    { en: 'torque', ipa: '/tɔːk/', vi: 'moment xoắn (moment lực)', ex: { en: 'A longer spanner gives more torque.', vi: 'Cờ lê dài hơn tạo ra moment lớn hơn.' } },
    { en: 'pivot', ipa: '/ˈpɪv.ət/', vi: 'trục quay; điểm tựa', ex: { en: 'The seesaw turns about the pivot.', vi: 'Bập bênh quay quanh điểm tựa.' } },
    { en: 'lever arm', ipa: '/ˈliː.vər ɑːm/', vi: 'cánh tay đòn', ex: { en: 'Doubling the lever arm doubles the moment.', vi: 'Tăng gấp đôi cánh tay đòn thì moment tăng gấp đôi.' } },
    { en: 'clockwise', ipa: '/ˈklɒk.waɪz/', vi: 'theo chiều kim đồng hồ', ex: { en: 'The right mass turns the beam clockwise.', vi: 'Vật bên phải làm thanh quay theo chiều kim đồng hồ.' } },
    { en: 'rigid body', ipa: '/ˌrɪdʒ.ɪd ˈbɒd.i/', vi: 'vật rắn', ex: { en: 'A beam can be treated as a rigid body.', vi: 'Thanh dầm có thể coi là vật rắn.' } },
  ],
  quiz: [
    {
      q: { en: 'A 30 N force acts 0.2 m from a pivot (perpendicular). The moment is…', vi: 'Lực 30 N tác dụng cách trục quay 0,2 m (vuông góc). Moment lực bằng…' },
      options: [{ en: '6 N·m', vi: '6 N·m' }, { en: '15 N·m', vi: '15 N·m' }, { en: '150 N·m', vi: '150 N·m' }],
      answer: 0, explain: { en: 'M = F·d = 30 × 0.2 = 6 N·m.', vi: 'M = F·d = 30 × 0,2 = 6 N·m.' },
    },
    {
      q: { en: '6 kg sits 1 m left of the pivot. Where must 3 kg sit to balance?', vi: 'Vật 6 kg cách trục 1 m về bên trái. Vật 3 kg phải đặt ở đâu để cân bằng?' },
      options: [{ en: '0.5 m right', vi: 'Bên phải 0,5 m' }, { en: '2 m right', vi: 'Bên phải 2 m' }, { en: '3 m right', vi: 'Bên phải 3 m' }],
      answer: 1, explain: { en: '6 × 1 = 3 × d → d = 2 m.', vi: '6 × 1 = 3 × d → d = 2 m.' },
    },
    {
      q: { en: 'Why is a door handle placed far from the hinges?', vi: 'Vì sao tay nắm cửa được đặt xa bản lề?' },
      options: [{ en: 'A longer lever arm needs a smaller force', vi: 'Cánh tay đòn dài hơn thì cần lực nhỏ hơn' }, { en: 'It looks better', vi: 'Cho đẹp' }, { en: 'To increase friction', vi: 'Để tăng ma sát' }],
      answer: 0, explain: { en: 'For the same moment, F = M/d is smaller when d is larger.', vi: 'Với cùng một moment, F = M/d nhỏ hơn khi d lớn hơn.' },
    },
  ],
  verify: [[6, 1, 3], [5, 1.5, 2], [8, 0.75, 4]].map(([m1, d1, m2]) => ({
    quantity: { en: `Balancing distance: ${m1} kg at ${d1} m vs ${m2} kg`, vi: `Vị trí cân bằng: ${m1} kg ở ${String(d1).replace('.', ',')} m và ${m2} kg` },
    params: { m1, d1, m2, d2: (m1 * d1) / m2 }, until: 3, measure: (s) => s.tilt, expected: () => 0, unit: 'rad', formula: 'm₁d₁ = m₂d₂ → không nghiêng',
  })),
};
export default sim;
