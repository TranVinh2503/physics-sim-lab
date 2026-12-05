/* Chuyển động tròn đều, lực hướng tâm (Bài 31, 32): vật nối dây quay tròn bán kính r với tốc độ v.
   ω = v/r, T = 2π/ω, a_ht = v²/r, F_ht = m·v²/r. Có thể cắt dây: vật bay theo tiếp tuyến (định luật 1 Newton). */
import { draw as D, num, pick, n } from '../engine/core';

const sim = {
  id: 'circular',
  grade: 10,
  topic: 'mech',
  title: { en: 'Uniform circular motion and centripetal force', vi: 'Chuyển động tròn đều và lực hướng tâm' },
  summary: {
    en: 'Swing a ball on a string in a circle. See the velocity, the centripetal acceleration and what happens when the string breaks.',
    vi: 'Quay một quả bóng buộc dây theo đường tròn. Quan sát vận tốc, gia tốc hướng tâm và điều xảy ra khi dây đứt.',
  },
  controls: [
    { type: 'slider', key: 'r', label: { en: 'Radius r', vi: 'Bán kính r' }, min: 0.5, max: 2, step: 0.1, value: 1.2, unit: 'm', reset: true },
    { type: 'slider', key: 'v', label: { en: 'Speed v', vi: 'Tốc độ v' }, min: 1, max: 8, step: 0.5, value: 4, unit: 'm/s', reset: true },
    { type: 'slider', key: 'm', label: { en: 'Mass m', vi: 'Khối lượng m' }, min: 0.1, max: 2, step: 0.1, value: 0.5, unit: 'kg', reset: true },
    { type: 'check', key: 'cut', label: { en: 'Cut the string', vi: 'Cắt dây' }, value: false },
  ],
  hint: { en: 'Tick "Cut the string" while it spins and watch the path.', vi: 'Đánh dấu "Cắt dây" khi vật đang quay và quan sát đường đi của vật.' },

  init: (p) => ({ t: 0, th: 0, free: false, x: p.r, y: 0, vx: 0, vy: p.v, trail: [] }),

  step(s, dt, p) {
    s.t += dt;
    if (p.cut && !s.free) {
      s.free = true;
      s.x = p.r * Math.cos(s.th); s.y = p.r * Math.sin(s.th);
      s.vx = -p.v * Math.sin(s.th); s.vy = p.v * Math.cos(s.th);
      s.trail = [[s.x, s.y]];
    }
    if (!p.cut && s.free) { s.free = false; s.th = 0; s.trail = []; }
    if (s.free) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      const l = s.trail[s.trail.length - 1];
      if (Math.hypot(s.x - l[0], s.y - l[1]) > 0.05) s.trail.push([s.x, s.y]);
    } else s.th = (s.th + (p.v / p.r) * dt) % (2 * Math.PI);
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f7fd');
    const cx = W * 0.4, cy = H / 2, k = Math.min(H * 0.38 / 2, W * 0.28 / 2);
    const X = (x) => cx + x * k, Y = (y) => cy - y * k;
    ctx.strokeStyle = '#d7dcea'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, p.r * k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#3b4256'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    const bx = s.free ? s.x : p.r * Math.cos(s.th), by = s.free ? s.y : p.r * Math.sin(s.th);
    if (!s.free) { ctx.strokeStyle = '#7a5129'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X(bx), Y(by)); ctx.stroke(); }
    else {
      ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 2.5; ctx.beginPath();
      s.trail.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke();
    }
    ctx.fillStyle = '#ef4b4b'; ctx.beginPath(); ctx.arc(X(bx), Y(by), 8 + p.m * 4, 0, Math.PI * 2); ctx.fill();
    const vx = s.free ? s.vx : -p.v * Math.sin(s.th), vy = s.free ? s.vy : p.v * Math.cos(s.th);
    D.arrow(ctx, X(bx), Y(by), X(bx) + vx * 12, Y(by) - vy * 12, '#2f5bea', 3);
    D.text(ctx, 'v', X(bx) + vx * 12 + 8, Y(by) - vy * 12, { color: '#2f5bea', weight: 800 });
    if (!s.free) {
      const a = (p.v * p.v) / p.r, L = Math.min(a * 2.2, p.r * k * 0.85), ux = -Math.cos(s.th), uy = -Math.sin(s.th);
      D.arrow(ctx, X(bx), Y(by), X(bx) + ux * L, Y(by) - uy * L, '#d63b8f', 3);
      D.text(ctx, 'a_ht', X(bx) + ux * L + 6, Y(by) - uy * L - 10, { color: '#d63b8f', weight: 800, size: 12 });
    } else D.text(ctx, pick({ en: 'No string → no centripetal force → straight line along the tangent', vi: 'Không còn dây → không còn lực hướng tâm → bay thẳng theo tiếp tuyến' }), 16, H - 20, { weight: 700, color: '#b5650d' });
  },

  readouts: (s, p) => [
    { label: { en: 'Angular speed ω = v/r', vi: 'Tốc độ góc ω = v/r' }, value: p.v / p.r, unit: 'rad/s' },
    { label: { en: 'Period T = 2π/ω', vi: 'Chu kì T = 2π/ω' }, value: (2 * Math.PI * p.r) / p.v, unit: 's' },
    { label: { en: 'Frequency f = 1/T', vi: 'Tần số f = 1/T' }, value: p.v / (2 * Math.PI * p.r), unit: 'Hz' },
    { label: { en: 'Centripetal acceleration v²/r', vi: 'Gia tốc hướng tâm v²/r' }, value: s.free ? 0 : (p.v * p.v) / p.r, unit: 'm/s²' },
    { label: { en: 'Centripetal force m·v²/r', vi: 'Lực hướng tâm m·v²/r' }, value: s.free ? 0 : (p.m * p.v * p.v) / p.r, unit: 'N' },
  ],

  describe(s, p) {
    const e = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
    if (s.free) return { en: 'The string is cut. No force acts towards the centre any more, so the ball flies off in a straight line along the tangent, in the direction of its velocity at that moment.', vi: 'Dây đã bị cắt. Không còn lực hướng vào tâm nên quả bóng bay thẳng theo phương tiếp tuyến, đúng hướng vận tốc của nó tại thời điểm đó.' };
    return { en: `The speed stays ${e(p.v)} m/s, but the direction of the velocity keeps changing. The string pulls the ball towards the centre with ${e((p.m * p.v * p.v) / p.r)} N.`, vi: `Tốc độ luôn bằng ${v(p.v)} m/s, nhưng hướng vận tốc liên tục thay đổi. Sợi dây kéo quả bóng về phía tâm với lực ${v((p.m * p.v * p.v) / p.r)} N.` };
  },

  ideas: [
    { en: 'In uniform circular motion the speed is constant but the velocity (its direction) changes all the time.', vi: 'Trong chuyển động tròn đều, tốc độ không đổi nhưng vận tốc (hướng) thay đổi liên tục.' },
    { en: 'ω = v/r = 2π/T = 2πf. Angles are measured in radians.', vi: 'ω = v/r = 2π/T = 2πf. Góc đo bằng radian.' },
    { en: 'Centripetal acceleration a = v²/r = ω²r points to the centre. It needs a centripetal force F = m·v²/r.', vi: 'Gia tốc hướng tâm a = v²/r = ω²r hướng vào tâm. Cần một lực hướng tâm F = m·v²/r.' },
    { en: 'The centripetal force is not a new kind of force: tension, friction or gravity can provide it.', vi: 'Lực hướng tâm không phải một loại lực mới: lực căng, lực ma sát hay lực hấp dẫn có thể đóng vai trò lực hướng tâm.' },
  ],
  vocab: [
    { en: 'circular motion', ipa: '/ˌsɜː.kjə.lər ˈməʊ.ʃən/', vi: 'chuyển động tròn', ex: { en: 'The Moon is in nearly circular motion around the Earth.', vi: 'Mặt Trăng chuyển động gần như tròn quanh Trái Đất.' } },
    { en: 'centripetal force', ipa: '/senˌtrɪp.ɪ.təl ˈfɔːs/', vi: 'lực hướng tâm', ex: { en: 'Friction provides the centripetal force for a turning car.', vi: 'Lực ma sát đóng vai trò lực hướng tâm khi ô tô vào cua.' } },
    { en: 'angular speed', ipa: '/ˌæŋ.ɡjə.lə ˈspiːd/', vi: 'tốc độ góc', ex: { en: 'The angular speed is 3 radians per second.', vi: 'Tốc độ góc là 3 radian trên giây.' } },
    { en: 'period', ipa: '/ˈpɪə.ri.əd/', vi: 'chu kì', ex: { en: 'The period is the time for one full turn.', vi: 'Chu kì là thời gian quay hết một vòng.' } },
    { en: 'tangent', ipa: '/ˈtæn.dʒənt/', vi: 'tiếp tuyến', ex: { en: 'The ball flies off along the tangent.', vi: 'Quả bóng bay ra theo phương tiếp tuyến.' } },
    { en: 'radius', ipa: '/ˈreɪ.di.əs/', vi: 'bán kính', ex: { en: 'The radius of the circle is 1.2 m.', vi: 'Bán kính đường tròn là 1,2 m.' } },
    { en: 'radian', ipa: '/ˈreɪ.di.ən/', vi: 'radian', ex: { en: 'One full turn is 2π radians.', vi: 'Một vòng tròn bằng 2π radian.' } },
  ],
  quiz: [
    {
      q: { en: 'In uniform circular motion, which quantity changes?', vi: 'Trong chuyển động tròn đều, đại lượng nào thay đổi?' },
      options: [{ en: 'Speed', vi: 'Tốc độ' }, { en: 'Direction of velocity', vi: 'Hướng của vận tốc' }, { en: 'Radius', vi: 'Bán kính' }],
      answer: 1, explain: { en: 'The speed is constant; the velocity always points along the tangent, which turns.', vi: 'Tốc độ không đổi; vận tốc luôn theo phương tiếp tuyến nên hướng của nó quay theo.' },
    },
    {
      q: { en: 'v = 4 m/s, r = 2 m. The centripetal acceleration is…', vi: 'v = 4 m/s, r = 2 m. Gia tốc hướng tâm là…' },
      options: [{ en: '2 m/s²', vi: '2 m/s²' }, { en: '8 m/s²', vi: '8 m/s²' }, { en: '16 m/s²', vi: '16 m/s²' }],
      answer: 1, explain: { en: 'a = v²/r = 16/2 = 8 m/s².', vi: 'a = v²/r = 16/2 = 8 m/s².' },
    },
    {
      q: { en: 'If the speed doubles (same r), the centripetal force becomes…', vi: 'Nếu tốc độ tăng gấp đôi (r không đổi), lực hướng tâm…' },
      options: [{ en: '2 times larger', vi: 'tăng 2 lần' }, { en: '4 times larger', vi: 'tăng 4 lần' }, { en: 'the same', vi: 'không đổi' }],
      answer: 1, explain: { en: 'F = mv²/r, so F ∝ v².', vi: 'F = mv²/r nên F tỉ lệ với v².' },
    },
  ],
  poe: {
    setup: { r: 1.2, v: 3, m: 0.5, cut: false },
    situation: { en: 'A ball on a string moves in a horizontal circle. Suddenly the string breaks.', vi: 'Một quả bóng buộc dây chuyển động tròn trên mặt phẳng nằm ngang. Đột nhiên sợi dây bị đứt.' },
    predict: {
      q: { en: 'What path does the ball follow right after the string breaks?', vi: 'Ngay sau khi dây đứt, quả bóng chuyển động theo đường nào?' },
      options: [{ en: 'It keeps moving in a circle', vi: 'Tiếp tục chuyển động tròn' }, { en: 'It flies straight outwards, away from the centre', vi: 'Bay thẳng ra xa tâm theo phương bán kính' }, { en: 'It moves in a straight line along the tangent', vi: 'Chuyển động thẳng theo phương tiếp tuyến' }, { en: 'It spirals outwards', vi: 'Đi theo đường xoắn ốc ra ngoài' }],
      answer: 2,
    },
    observe: { en: 'Let the ball spin, then tick "Cut the string". Watch the orange path. Untick to try again at a different point.', vi: 'Để quả bóng quay, sau đó đánh dấu "Cắt dây". Quan sát đường màu cam. Bỏ đánh dấu để thử lại ở vị trí khác.' },
    explanation: { en: 'Once the string breaks, no force acts in the plane of motion. By Newton\'s first law the ball keeps the velocity it had at that instant: a straight line along the tangent.', vi: 'Khi dây đứt, không còn lực nào tác dụng trong mặt phẳng chuyển động. Theo định luật 1 Newton, quả bóng giữ nguyên vận tốc tại thời điểm đó: chuyển động thẳng theo phương tiếp tuyến.' },
    transfer: {
      q: { en: 'Sparks fly from a spinning grinding wheel. In which direction do they leave the wheel?', vi: 'Tia lửa bắn ra từ một đá mài đang quay. Chúng rời bánh đá theo hướng nào?' },
      options: [{ en: 'Along the tangent', vi: 'Theo phương tiếp tuyến' }, { en: 'Straight out along the radius', vi: 'Theo phương bán kính, hướng ra ngoài' }, { en: 'Towards the centre', vi: 'Hướng vào tâm' }],
      answer: 0,
    },
  },
  verify: [[1.2, 4], [0.5, 2], [2, 8]].map(([r, v]) => ({
    quantity: { en: `Angle turned in 1 s: r = ${r} m, v = ${v} m/s`, vi: `Góc quay được sau 1 s: r = ${String(r).replace('.', ',')} m, v = ${v} m/s` },
    params: { r, v, m: 0.5, cut: false }, until: 1,
    measure: (s) => s.th, expected: (p) => (p.v / p.r) % (2 * Math.PI), unit: 'rad', formula: 'φ = ω·t = (v/r)·t',
  })).concat([{
    quantity: { en: 'Tangential flight: distance 0.5 s after cutting (v = 4 m/s)', vi: 'Bay theo tiếp tuyến: quãng đường 0,5 s sau khi cắt dây (v = 4 m/s)' },
    params: { r: 1.2, v: 4, m: 0.5, cut: true }, until: 0.5,
    measure: (s, p) => Math.hypot(s.x - p.r, s.y), expected: (p) => p.v * 0.5, unit: 'm', formula: 's = v·t',
  }]),
};
export default sim;
