/* Lực cản và lực nâng (Bài 19): người nhảy dù. Lực cản F = k·v², k = ½ρC·S tăng mạnh khi bung dù.
   m·a = m·g − k·v². Tốc độ giới hạn v_gh = √(mg/k). Tích phân RK4. */
import { draw as D, num, pick, n } from '../engine/core';

const G = 9.8, K_BODY = 0.25, K_CHUTE = 18, T_MAX = 60;

const sim = {
  id: 'drag',
  grade: 10,
  topic: 'mech',
  title: { en: 'Drag force: the skydiver', vi: 'Lực cản: người nhảy dù' },
  summary: {
    en: 'Jump from a plane, reach terminal velocity, then open the parachute and watch the drag force change.',
    vi: 'Nhảy khỏi máy bay, đạt tốc độ giới hạn, rồi bung dù và quan sát lực cản thay đổi.',
  },
  autoplay: false,
  runLabel: { en: 'Jump', vi: 'Nhảy' },
  controls: [
    { type: 'slider', key: 'm', label: { en: 'Mass (with gear)', vi: 'Khối lượng (cả dụng cụ)' }, min: 50, max: 120, step: 5, value: 80, unit: 'kg', reset: true },
    { type: 'slider', key: 'tOpen', label: { en: 'Open the parachute at', vi: 'Bung dù tại thời điểm' }, min: 5, max: 40, step: 1, value: 20, unit: 's', reset: true },
  ],

  init: () => ({ t: 0, v: 0, y: 0, vt: [[0, 0]], open: false }),
  done: (s) => s.t >= T_MAX,

  step(s, dt, p) {
    s.t += dt;
    s.open = s.t >= p.tOpen;
    const k = s.open ? K_CHUTE : K_BODY;
    const a = (v) => G - (k / p.m) * v * Math.abs(v);
    const k1 = a(s.v), k2 = a(s.v + (dt / 2) * k1), k3 = a(s.v + (dt / 2) * k2), k4 = a(s.v + dt * k3);
    s.y += s.v * dt;
    s.v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    if (s.t - s.vt[s.vt.length - 1][0] > 0.1) s.vt.push([s.t, s.v]);
  },

  draw(ctx, W, H, s, p) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#9fd0ff'); sky.addColorStop(1, '#e8f4ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const sx = Math.min(W * 0.22, 170), sy = H * 0.42;
    // mây trôi lên để tạo cảm giác rơi
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 5; i++) {
      const y = ((i * 140 - s.y * 4) % (H + 120) + H + 120) % (H + 120) - 60;
      ctx.beginPath(); ctx.ellipse(30 + ((i * 97) % (sx * 2)), y, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (s.open) {
      ctx.fillStyle = '#ef4b4b';
      ctx.beginPath(); ctx.arc(sx, sy - 70, 52, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1;
      [-50, -20, 20, 50].forEach((dx) => { ctx.beginPath(); ctx.moveTo(sx + dx, sy - 70); ctx.lineTo(sx, sy - 14); ctx.stroke(); });
    }
    ctx.fillStyle = '#2b3550';
    ctx.beginPath(); ctx.arc(sx, sy - 10, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(sx - 6, sy - 2, 12, 26);
    const k = s.open ? K_CHUTE : K_BODY, Fd = k * s.v * s.v, P = p.m * G, sc = 70 / P;
    D.arrow(ctx, sx + 26, sy, sx + 26, sy + P * sc, '#5a3fd6', 3.5);
    D.text(ctx, `P = ${n(P, 0)} N`, sx + 32, sy + P * sc + 10, { color: '#5a3fd6', weight: 700, size: 12 });
    if (Fd > 1) {
      D.arrow(ctx, sx - 26, sy, sx - 26, sy - Math.min(Fd * sc, 200), '#e0453a', 3.5);
      D.text(ctx, `${pick({ en: 'Drag', vi: 'Lực cản' })} ${n(Fd, 0)} N`, sx - 32, sy - Math.min(Fd * sc, 200) - 10, { color: '#e0453a', weight: 700, size: 12, align: 'right' });
    }
    const vMax = Math.sqrt((p.m * G) / K_BODY) * 1.1;
    const gx = sx * 2 + 70;
    D.plot(ctx, gx, 50, W - gx - 30, H - 110, {
      xMax: T_MAX, yMax: vMax, xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Speed – time', vi: 'Tốc độ – thời gian' }),
      series: [{ pts: s.vt, color: '#2f5bea', width: 2.6 }], marker: s.t > 0 ? [s.t, s.v] : null,
    });
  },

  readouts: (s, p) => {
    const k = s.open ? K_CHUTE : K_BODY;
    return [
      { label: { en: 'Time', vi: 'Thời gian' }, value: s.t, unit: 's' },
      { label: { en: 'Speed v', vi: 'Tốc độ v' }, value: s.v, unit: 'm/s' },
      { label: { en: 'Drag force k·v²', vi: 'Lực cản k·v²' }, value: k * s.v * s.v, unit: 'N', d: 0 },
      { label: { en: 'Weight mg', vi: 'Trọng lượng mg' }, value: p.m * G, unit: 'N', d: 0 },
      { label: { en: 'Acceleration', vi: 'Gia tốc' }, value: G - (k / p.m) * s.v * s.v, unit: 'm/s²' },
      { label: { en: 'Terminal velocity now', vi: 'Tốc độ giới hạn hiện tại' }, value: Math.sqrt((p.m * G) / k), unit: 'm/s' },
    ];
  },

  describe(s, p) {
    const k = s.open ? K_CHUTE : K_BODY, Fd = k * s.v * s.v, P = p.m * G, e = (x, d = 0) => num(x, d, 'en'), v = (x, d = 0) => num(x, d, 'vi');
    if (s.t === 0) return { en: 'Press Jump. At first only gravity acts, so the skydiver speeds up.', vi: 'Bấm Nhảy. Lúc đầu chỉ có trọng lực nên người nhảy dù tăng tốc.' };
    if (s.open && Fd > P * 1.05) return { en: `The parachute is open: drag (${e(Fd)} N) is now bigger than the weight (${e(P)} N), so the skydiver slows down.`, vi: `Dù đã bung: lực cản (${v(Fd)} N) lớn hơn trọng lượng (${v(P)} N) nên người nhảy dù chậm dần.` };
    if (Math.abs(Fd - P) < P * 0.03) return { en: `Drag balances the weight. The net force is zero, so the speed stays at the terminal velocity: ${e(s.v, 1)} m/s.`, vi: `Lực cản cân bằng với trọng lượng. Hợp lực bằng 0 nên tốc độ giữ ở tốc độ giới hạn: ${v(s.v, 1)} m/s.` };
    return { en: `Drag grows with speed (${e(Fd)} N). The acceleration is getting smaller.`, vi: `Lực cản tăng theo tốc độ (${v(Fd)} N). Gia tốc ngày càng nhỏ.` };
  },

  ideas: [
    { en: 'Drag (fluid resistance) acts opposite to the motion through air or water. It grows with speed and with the frontal area.', vi: 'Lực cản của chất lưu ngược chiều chuyển động trong không khí hoặc nước; tăng theo tốc độ và diện tích mặt cản.' },
    { en: 'When drag equals weight, the net force is zero and the object falls at constant terminal velocity.', vi: 'Khi lực cản bằng trọng lượng, hợp lực bằng 0 và vật rơi đều với tốc độ giới hạn.' },
    { en: 'Opening a parachute increases the area, so the terminal velocity becomes much smaller.', vi: 'Bung dù làm tăng diện tích mặt cản nên tốc độ giới hạn giảm mạnh.' },
    { en: 'Lift is a force from a fluid perpendicular to the motion, e.g. on an aeroplane wing or the buoyant force in water.', vi: 'Lực nâng là lực do chất lưu tác dụng vuông góc với hướng chuyển động, ví dụ lên cánh máy bay; trong nước còn có lực đẩy Archimedes.' },
  ],
  vocab: [
    { en: 'drag', ipa: '/dræɡ/', vi: 'lực cản (của chất lưu)', ex: { en: 'Drag slows the skydiver down.', vi: 'Lực cản làm người nhảy dù chậm lại.' } },
    { en: 'parachute', ipa: '/ˈpær.ə.ʃuːt/', vi: 'cái dù', ex: { en: 'She opened her parachute at 1000 m.', vi: 'Cô ấy bung dù ở độ cao 1000 m.' } },
    { en: 'terminal velocity', ipa: '/ˌtɜː.mɪ.nəl vəˈlɒs.ə.ti/', vi: 'tốc độ giới hạn', ex: { en: 'At terminal velocity, the speed stops increasing.', vi: 'Ở tốc độ giới hạn, tốc độ ngừng tăng.' } },
    { en: 'lift', ipa: '/lɪft/', vi: 'lực nâng', ex: { en: 'The wings produce lift.', vi: 'Đôi cánh tạo ra lực nâng.' } },
    { en: 'fluid', ipa: '/ˈfluː.ɪd/', vi: 'chất lưu (chất lỏng và chất khí)', ex: { en: 'Air and water are both fluids.', vi: 'Không khí và nước đều là chất lưu.' } },
    { en: 'streamlined', ipa: '/ˈstriːm.laɪnd/', vi: 'có dạng khí động học (thuôn)', ex: { en: 'A streamlined car has less drag.', vi: 'Xe có dạng thuôn chịu lực cản nhỏ hơn.' } },
  ],
  quiz: [
    {
      q: { en: 'At terminal velocity, the net force on the skydiver is…', vi: 'Khi đạt tốc độ giới hạn, hợp lực tác dụng lên người nhảy dù…' },
      options: [{ en: 'zero', vi: 'bằng 0' }, { en: 'equal to the weight', vi: 'bằng trọng lượng' }, { en: 'pointing up', vi: 'hướng lên' }],
      answer: 0, explain: { en: 'Drag = weight, so the velocity is constant.', vi: 'Lực cản = trọng lượng nên vận tốc không đổi.' },
    },
    {
      q: { en: 'Right after the parachute opens, the skydiver…', vi: 'Ngay sau khi bung dù, người nhảy dù…' },
      options: [{ en: 'goes upwards', vi: 'bay ngược lên' }, { en: 'slows down while still falling', vi: 'vẫn rơi nhưng chậm dần' }, { en: 'speeds up', vi: 'rơi nhanh hơn' }],
      answer: 1, explain: { en: 'Drag becomes larger than weight, so the acceleration points up, but the velocity is still down.', vi: 'Lực cản lớn hơn trọng lượng nên gia tốc hướng lên, nhưng vận tốc vẫn hướng xuống.' },
    },
    {
      q: { en: 'Why are fast cars and fish streamlined?', vi: 'Vì sao xe đua và cá có hình dạng thuôn?' },
      options: [{ en: 'To reduce drag', vi: 'Để giảm lực cản' }, { en: 'To increase weight', vi: 'Để tăng trọng lượng' }, { en: 'To increase friction', vi: 'Để tăng ma sát' }],
      answer: 0, explain: { en: 'A streamlined shape lets the fluid flow around it more easily.', vi: 'Hình dạng thuôn giúp chất lưu chảy quanh vật dễ dàng hơn.' },
    },
  ],
  verify: [
    ...[60, 80, 110].map((m) => ({
      quantity: { en: `Terminal velocity (closed), m = ${m} kg`, vi: `Tốc độ giới hạn (chưa bung dù), m = ${m} kg` },
      params: { m, tOpen: 40 }, until: 38, measure: (s) => s.v, expected: (p) => Math.sqrt((p.m * G) / K_BODY), unit: 'm/s', formula: 'v = √(mg/k)',
    })),
    {
      quantity: { en: 'Terminal velocity with parachute, m = 80 kg', vi: 'Tốc độ giới hạn khi đã bung dù, m = 80 kg' },
      params: { m: 80, tOpen: 10 }, until: 40, measure: (s) => s.v, expected: (p) => Math.sqrt((p.m * G) / K_CHUTE), unit: 'm/s', formula: 'v = √(mg/k_dù)',
    },
  ],
};
export default sim;
