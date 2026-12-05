/* Sự rơi tự do (Bài 10, 11): hai vật cùng kích thước, khác khối lượng, thả cùng lúc.
   Chân không: y = h − ½gt² (nghiệm chính xác). Có không khí: lực cản F = k·v² (k như nhau vì cùng hình dạng),
   a = g − (k/m)·v², tích phân RK4. */
import { draw as D, num, pick, n } from '../engine/core';

const K_AIR = 0.0089; // ½·ρ·Cd·A với quả cầu đường kính 20 cm, Cd = 0,47
const COLORS = ['#2f5bea', '#ef4b4b'];

function accel(v, m, g, air) { return g - (air ? (K_AIR / m) * v * Math.abs(v) : 0); }

const sim = {
  id: 'free-fall',
  grade: 10,
  topic: 'mech',
  title: { en: 'Free fall', vi: 'Sự rơi tự do' },
  summary: {
    en: 'Drop a light ball and a heavy ball together, with or without air, and compare how they fall.',
    vi: 'Thả cùng lúc quả bóng nhẹ và quả bóng nặng, có hoặc không có không khí, rồi so sánh cách chúng rơi.',
  },
  autoplay: false,
  runLabel: { en: 'Drop', vi: 'Thả' },
  controls: [
    { type: 'slider', key: 'h', label: { en: 'Height h', vi: 'Độ cao h' }, min: 5, max: 100, step: 5, value: 20, unit: 'm', reset: true },
    { type: 'slider', key: 'mA', label: { en: 'Mass of ball A', vi: 'Khối lượng bóng A' }, min: 0.1, max: 10, step: 0.1, value: 1, unit: 'kg', reset: true },
    { type: 'slider', key: 'mB', label: { en: 'Mass of ball B', vi: 'Khối lượng bóng B' }, min: 0.1, max: 10, step: 0.1, value: 5, unit: 'kg', reset: true },
    {
      type: 'choice', key: 'g', label: { en: 'Where are you?', vi: 'Bạn đang ở đâu?' }, value: 9.8, reset: true,
      options: [
        { value: 9.8, label: { en: 'Earth (g = 9.8)', vi: 'Trái Đất (g = 9,8)' } },
        { value: 1.6, label: { en: 'Moon (g = 1.6)', vi: 'Mặt Trăng (g = 1,6)' } },
      ],
    },
    { type: 'check', key: 'air', label: { en: 'Air resistance', vi: 'Có lực cản không khí' }, value: false, reset: true },
    { type: 'check', key: 'strobe', label: { en: 'Strobe photo (every 0.2 s)', vi: 'Ảnh hoạt nghiệm (mỗi 0,2 s)' }, value: true },
  ],

  init(p) {
    return {
      t: 0, g: p.g, h: p.h, air: !!p.air,
      balls: [p.mA, p.mB].map((m) => ({ m, y: p.h, v: 0, landed: false, tLand: 0, marks: [] })),
      nextMark: 0.2, vt: [[], []],
    };
  },
  done: (s) => s.balls.every((b) => b.landed),

  step(s, dt) {
    s.t += dt;
    s.balls.forEach((b, i) => {
      if (b.landed) return;
      if (!s.air) {
        b.v = s.g * s.t;
        b.y = s.h - 0.5 * s.g * s.t * s.t;
      } else {
        // RK4 cho hệ y' = −v, v' = a(v)
        const a = (v) => accel(v, b.m, s.g, true);
        const k1v = a(b.v), k1y = -b.v;
        const k2v = a(b.v + (dt / 2) * k1v), k2y = -(b.v + (dt / 2) * k1v);
        const k3v = a(b.v + (dt / 2) * k2v), k3y = -(b.v + (dt / 2) * k2v);
        const k4v = a(b.v + dt * k3v), k4y = -(b.v + dt * k3v);
        b.v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        b.y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      }
      if (b.y <= 0) {
        // nội suy thời điểm chạm đất trong bước cuối
        const over = -b.y / Math.max(b.v, 1e-9);
        b.tLand = s.air ? s.t - over : Math.sqrt((2 * s.h) / s.g);
        if (!s.air) b.v = s.g * b.tLand;
        b.y = 0;
        b.landed = true;
      }
      const pts = s.vt[i];
      if (!pts.length || s.t - pts[pts.length - 1][0] > 0.03) pts.push([b.landed ? b.tLand : s.t, b.v]);
    });
    if (s.t >= s.nextMark) {
      s.balls.forEach((b) => { if (!b.landed) b.marks.push(b.y); });
      s.nextMark += 0.2;
    }
  },

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, s.air ? '#eef6ff' : '#f6f5fb');
    const top = 34, ground = H - 40, sceneW = Math.min(W * 0.46, 360);
    const Y = (y) => ground - (y / s.h) * (ground - top);
    // nền đất
    ctx.fillStyle = '#e3ecd9';
    ctx.fillRect(0, ground, sceneW, H - ground);
    ctx.strokeStyle = '#7c8a6a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(sceneW, ground); ctx.stroke();
    // thước đo độ cao
    const st = D.niceStep(s.h, 6);
    for (let y = 0; y <= s.h + 1e-9; y += st) {
      ctx.fillStyle = '#9aa3b5'; ctx.fillRect(38, Y(y) - 0.5, 8, 1);
      D.text(ctx, n(y, 0), 34, Y(y), { align: 'right', size: 10, color: '#7a8299' });
    }
    ctx.fillStyle = '#c7cede'; ctx.fillRect(44, top, 2, ground - top);
    D.text(ctx, 'h (m)', 8, top - 18, { size: 11, weight: 700, color: '#4b5470' });
    if (!s.air) D.text(ctx, pick({ en: 'Vacuum', vi: 'Chân không' }), sceneW - 10, top - 16, { align: 'right', size: 12, weight: 700, color: '#6b5fb5' });

    const xs = [sceneW * 0.45, sceneW * 0.78];
    s.balls.forEach((b, i) => {
      if (p.strobe) b.marks.forEach((y) => {
        ctx.fillStyle = COLORS[i] + '40';
        ctx.beginPath(); ctx.arc(xs[i], Y(y), 11, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = COLORS[i];
      ctx.beginPath(); ctx.arc(xs[i], Math.min(Y(b.y), ground - 12) , 12, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, `${i ? 'B' : 'A'} · ${n(b.m, 1)} kg`, xs[i], top - 16, { align: 'center', weight: 700, color: COLORS[i], size: 12 });
      if (b.landed) D.text(ctx, `t = ${n(b.tLand, 2)} s`, xs[i], ground + 20, { align: 'center', weight: 700, color: COLORS[i], size: 12, bg: 'rgba(255,255,255,.9)' });
    });

    // đồ thị v–t
    const gx = sceneW + 70, gw = W - gx - 24, gy = 46, gh = H - 120;
    if (gw > 120) {
      const tEnd = Math.max(...s.balls.map((b) => (b.landed ? b.tLand : 0)), Math.sqrt((2 * s.h) / s.g) * (s.air ? 1.3 : 1.05), 0.5);
      const vMax = Math.max(Math.sqrt(2 * s.g * s.h) * 1.1, 1);
      D.plot(ctx, gx, gy, gw, gh, {
        xMax: tEnd, yMax: vMax, xLabel: 't (s)', yLabel: 'v (m/s)', title: pick({ en: 'Speed – time graph', vi: 'Đồ thị tốc độ – thời gian' }),
        series: s.vt.map((pts, i) => ({ pts, color: COLORS[i], width: 2.6 })),
      });
    }
  },

  readouts: (s) => [
    { label: { en: 'Time t', vi: 'Thời gian t' }, value: s.t, unit: 's' },
    { label: { en: 'Speed of A', vi: 'Tốc độ bóng A' }, value: s.balls[0].v, unit: 'm/s' },
    { label: { en: 'Speed of B', vi: 'Tốc độ bóng B' }, value: s.balls[1].v, unit: 'm/s' },
    { label: { en: 'Fall time of A', vi: 'Thời gian rơi của A' }, value: s.balls[0].landed ? s.balls[0].tLand : NaN, unit: 's' },
    { label: { en: 'Fall time of B', vi: 'Thời gian rơi của B' }, value: s.balls[1].landed ? s.balls[1].tLand : NaN, unit: 's' },
    { label: { en: 'Theory (vacuum) √(2h/g)', vi: 'Lí thuyết (chân không) √(2h/g)' }, value: Math.sqrt((2 * s.h) / s.g), unit: 's' },
  ],

  describe(s, p) {
    const e = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
    const [A, B] = s.balls;
    if (s.t === 0)
      return s.air
        ? { en: `Air resistance is on. Both balls have the same size, but B is ${e(p.mB / p.mA, 1)} times as heavy as A. Press Drop.`, vi: `Đang có lực cản không khí. Hai quả bóng cùng kích thước, nhưng B nặng gấp ${v(p.mB / p.mA, 1)} lần A. Bấm Thả.` }
        : { en: 'There is no air here (a vacuum). Predict: which ball will hit the ground first? Then press Drop.', vi: 'Ở đây không có không khí (chân không). Hãy dự đoán: quả bóng nào chạm đất trước? Rồi bấm Thả.' };
    if (A.landed && B.landed) {
      const diff = Math.abs(A.tLand - B.tLand);
      if (diff < 0.005)
        return { en: `Both balls hit the ground at the same time: ${e(A.tLand)} s. In free fall, every object has the same acceleration g, whatever its mass.`, vi: `Hai quả bóng chạm đất cùng lúc: ${v(A.tLand)} s. Khi rơi tự do, mọi vật có cùng gia tốc g, không phụ thuộc khối lượng.` };
      const first = A.tLand < B.tLand ? 'A' : 'B';
      return { en: `Ball ${first} landed ${e(diff)} s earlier. Air resistance slows the light ball more, because the same drag force is a bigger share of its weight.`, vi: `Bóng ${first} chạm đất sớm hơn ${v(diff)} s. Lực cản không khí làm bóng nhẹ chậm lại nhiều hơn, vì cùng một lực cản chiếm phần lớn hơn so với trọng lượng của nó.` };
    }
    return s.air
      ? { en: `Falling with air resistance. A: ${e(A.v, 1)} m/s, B: ${e(B.v, 1)} m/s. The drag force grows as the speed grows.`, vi: `Đang rơi có lực cản. A: ${v(A.v, 1)} m/s, B: ${v(B.v, 1)} m/s. Lực cản tăng khi tốc độ tăng.` }
      : { en: `Both balls speed up by ${e(s.g, 1)} m/s every second. Their speeds are always equal: ${e(A.v, 1)} m/s.`, vi: `Cả hai quả bóng đều tăng tốc thêm ${v(s.g, 1)} m/s sau mỗi giây. Tốc độ của chúng luôn bằng nhau: ${v(A.v, 1)} m/s.` };
  },

  ideas: [
    { en: 'Free fall is motion under gravity only. It is a straight-line motion with constant acceleration g.', vi: 'Rơi tự do là chuyển động chỉ dưới tác dụng của trọng lực. Đó là chuyển động thẳng nhanh dần đều với gia tốc g.' },
    { en: 'v = g·t and h = ½·g·t², so the fall time is t = √(2h/g).', vi: 'v = g·t và h = ½·g·t², nên thời gian rơi là t = √(2h/g).' },
    { en: 'In a vacuum, light and heavy objects fall together. Near the Earth, g ≈ 9.8 m/s².', vi: 'Trong chân không, vật nhẹ và vật nặng rơi nhanh như nhau. Gần mặt đất, g ≈ 9,8 m/s².' },
    { en: 'In air, drag grows with speed. A lighter object of the same shape reaches its terminal speed sooner and falls more slowly.', vi: 'Trong không khí, lực cản tăng theo tốc độ. Vật nhẹ hơn (cùng hình dạng) sớm đạt tốc độ giới hạn và rơi chậm hơn.' },
  ],

  vocab: [
    { en: 'free fall', ipa: '/ˌfriː ˈfɔːl/', vi: 'sự rơi tự do', ex: { en: 'In free fall, only gravity acts on the object.', vi: 'Khi rơi tự do, chỉ có trọng lực tác dụng lên vật.' } },
    { en: 'gravity', ipa: '/ˈɡræv.ə.ti/', vi: 'trọng lực; lực hấp dẫn', ex: { en: 'Gravity pulls every object towards the Earth.', vi: 'Trọng lực kéo mọi vật về phía Trái Đất.' } },
    { en: 'acceleration', ipa: '/əkˌsel.əˈreɪ.ʃən/', vi: 'gia tốc', ex: { en: 'The acceleration of a falling ball is about 9.8 m/s².', vi: 'Gia tốc của quả bóng đang rơi khoảng 9,8 m/s².' } },
    { en: 'air resistance', ipa: '/eə rɪˈzɪs.təns/', vi: 'lực cản không khí', ex: { en: 'Air resistance slows down a falling feather.', vi: 'Lực cản không khí làm chiếc lông chim rơi chậm lại.' } },
    { en: 'vacuum', ipa: '/ˈvæk.juːm/', vi: 'chân không', ex: { en: 'In a vacuum, a feather and a hammer fall together.', vi: 'Trong chân không, chiếc lông chim và cái búa rơi cùng nhau.' } },
    { en: 'terminal velocity', ipa: '/ˌtɜː.mɪ.nəl vəˈlɒs.ə.ti/', vi: 'tốc độ giới hạn (tốc độ cuối)', ex: { en: 'A skydiver reaches terminal velocity after a few seconds.', vi: 'Người nhảy dù đạt tốc độ giới hạn sau vài giây.' } },
    { en: 'mass', ipa: '/mæs/', vi: 'khối lượng', ex: { en: 'Ball B has a larger mass than ball A.', vi: 'Bóng B có khối lượng lớn hơn bóng A.' } },
    { en: 'height', ipa: '/haɪt/', vi: 'độ cao', ex: { en: 'We drop both balls from the same height.', vi: 'Ta thả hai quả bóng từ cùng một độ cao.' } },
  ],

  quiz: [
    {
      q: { en: 'In a vacuum, a 1 kg ball and a 5 kg ball are dropped together. Which lands first?', vi: 'Trong chân không, thả cùng lúc bóng 1 kg và bóng 5 kg. Quả nào chạm đất trước?' },
      options: [{ en: 'The 5 kg ball', vi: 'Bóng 5 kg' }, { en: 'The 1 kg ball', vi: 'Bóng 1 kg' }, { en: 'They land together', vi: 'Chạm đất cùng lúc' }],
      answer: 2,
      explain: { en: 'Without air, both have the same acceleration g, so they fall together.', vi: 'Không có không khí, hai vật có cùng gia tốc g nên rơi như nhau.' },
    },
    {
      q: { en: 'A ball falls freely from rest (g = 10 m/s²). What is its speed after 2 s?', vi: 'Một quả bóng rơi tự do không vận tốc đầu (g = 10 m/s²). Tốc độ sau 2 s là bao nhiêu?' },
      options: [{ en: '5 m/s', vi: '5 m/s' }, { en: '10 m/s', vi: '10 m/s' }, { en: '20 m/s', vi: '20 m/s' }, { en: '40 m/s', vi: '40 m/s' }],
      answer: 2,
      explain: { en: 'v = g·t = 10 × 2 = 20 m/s.', vi: 'v = g·t = 10 × 2 = 20 m/s.' },
    },
    {
      q: { en: 'If the height is made 4 times larger, the fall time becomes…', vi: 'Nếu tăng độ cao lên 4 lần, thời gian rơi sẽ…' },
      options: [{ en: '2 times longer', vi: 'tăng 2 lần' }, { en: '4 times longer', vi: 'tăng 4 lần' }, { en: '16 times longer', vi: 'tăng 16 lần' }, { en: 'the same', vi: 'không đổi' }],
      answer: 0,
      explain: { en: 't = √(2h/g), so 4h gives √4 = 2 times the time.', vi: 't = √(2h/g), nên độ cao 4h cho thời gian gấp √4 = 2 lần.' },
    },
    {
      q: { en: 'With air resistance, two balls of the same size but different masses are dropped. Which lands first?', vi: 'Có lực cản không khí, thả hai quả bóng cùng kích thước nhưng khác khối lượng. Quả nào chạm đất trước?' },
      options: [{ en: 'The heavier ball', vi: 'Quả nặng hơn' }, { en: 'The lighter ball', vi: 'Quả nhẹ hơn' }, { en: 'They land together', vi: 'Chạm đất cùng lúc' }],
      answer: 0,
      explain: { en: 'The same drag force reduces the acceleration of the lighter ball more.', vi: 'Cùng một lực cản làm giảm gia tốc của quả nhẹ nhiều hơn.' },
    },
  ],

  poe: {
    setup: { h: 20, mA: 1, mB: 5, g: 9.8, air: false },
    situation: { en: 'Two balls of the same size are dropped at the same moment from a height of 20 m. Ball A has a mass of 1 kg and ball B 5 kg. Ignore air resistance.', vi: 'Hai quả bóng cùng kích thước được thả cùng lúc từ độ cao 20 m. Bóng A có khối lượng 1 kg, bóng B 5 kg. Bỏ qua sức cản không khí.' },
    predict: {
      q: { en: 'Which ball hits the ground first?', vi: 'Quả bóng nào chạm đất trước?' },
      options: [{ en: 'Ball B (5 kg)', vi: 'Bóng B (5 kg)' }, { en: 'Ball A (1 kg)', vi: 'Bóng A (1 kg)' }, { en: 'Both at the same time', vi: 'Cả hai chạm đất cùng lúc' }],
      answer: 2,
    },
    observe: { en: 'Press Drop. Watch the two balls and the speed–time graph. Then turn on air resistance and drop again.', vi: 'Bấm Thả. Quan sát hai quả bóng và đồ thị tốc độ – thời gian. Sau đó bật lực cản không khí và thả lại.' },
    explanation: { en: 'In free fall, all objects have the same acceleration g, so they reach the ground together, whatever their mass. Only air resistance makes the lighter ball fall more slowly.', vi: 'Khi rơi tự do, mọi vật có cùng gia tốc g nên chạm đất cùng lúc, không phụ thuộc khối lượng. Chỉ khi có lực cản không khí thì quả nhẹ mới rơi chậm hơn.' },
    transfer: {
      q: { en: 'On the Moon (no air), an astronaut drops a hammer and a feather from the same height. What happens?', vi: 'Trên Mặt Trăng (không có không khí), nhà du hành thả một cái búa và một chiếc lông chim từ cùng độ cao. Điều gì xảy ra?' },
      options: [{ en: 'The hammer lands first', vi: 'Cái búa chạm đất trước' }, { en: 'The feather floats away', vi: 'Lông chim bay lơ lửng' }, { en: 'They land at the same time', vi: 'Chúng chạm đất cùng lúc' }],
      answer: 2,
    },
  },

  verify: [
    ...[5, 20, 45, 80].map((h) => ({
      quantity: { en: `Fall time, h = ${h} m (vacuum)`, vi: `Thời gian rơi, h = ${h} m (chân không)` },
      params: { h, mA: 1, mB: 5, g: 9.8, air: false },
      until: 'done', measure: (s) => s.balls[0].tLand, expected: (p) => Math.sqrt((2 * p.h) / p.g), unit: 's',
      formula: 't = √(2h/g)',
    })),
    {
      quantity: { en: 'Landing speed, h = 45 m (vacuum)', vi: 'Tốc độ chạm đất, h = 45 m (chân không)' },
      params: { h: 45, mA: 2, mB: 5, g: 9.8, air: false },
      until: 'done', measure: (s) => s.balls[0].v, expected: (p) => Math.sqrt(2 * p.g * p.h), unit: 'm/s', formula: 'v = √(2gh)',
    },
    {
      quantity: { en: 'Fall time on the Moon, h = 20 m', vi: 'Thời gian rơi trên Mặt Trăng, h = 20 m' },
      params: { h: 20, mA: 1, mB: 1, g: 1.6, air: false },
      until: 'done', measure: (s) => s.balls[0].tLand, expected: (p) => Math.sqrt((2 * p.h) / p.g), unit: 's', formula: 't = √(2h/g)',
    },
    {
      quantity: { en: 'Terminal speed with drag, m = 0.5 kg', vi: 'Tốc độ giới hạn khi có lực cản, m = 0,5 kg' },
      params: { h: 3000, mA: 0.5, mB: 0.5, g: 9.8, air: true },
      until: 20, measure: (s) => s.balls[0].v, expected: (p) => Math.sqrt((p.mA * p.g) / K_AIR), unit: 'm/s', formula: 'v = √(mg/k)',
    },
  ],
};
export default sim;
