/* Khúc xạ ánh sáng: n₁·sin i = n₂·sin r, phản xạ toàn phần khi n₁ > n₂ và i ≥ i_gh. Kéo tia tới trên hình để đổi góc. */
import {draw as D, num, pick, deg, lang, clamp} from '../engine/core';

  const media = [
    { value: 1.0, label: { en: 'Air (n = 1.00)', vi: 'Không khí (n = 1,00)' }, name: { en: 'Air', vi: 'Không khí' }, color: '#eef6ff' },
    { value: 1.33, label: { en: 'Water (n = 1.33)', vi: 'Nước (n = 1,33)' }, name: { en: 'Water', vi: 'Nước' }, color: '#cfe6fb' },
    { value: 1.5, label: { en: 'Glass (n = 1.50)', vi: 'Thủy tinh (n = 1,50)' }, name: { en: 'Glass', vi: 'Thủy tinh' }, color: '#c9ece1' },
    { value: 2.42, label: { en: 'Diamond (n = 2.42)', vi: 'Kim cương (n = 2,42)' }, name: { en: 'Diamond', vi: 'Kim cương' }, color: '#e3d9fb' },
  ];
  const med = (n) => media.find((m) => m.value === n) || media[0];

  function optics(p) {
    const i = p.i * deg, s = (p.n1 * Math.sin(i)) / p.n2;
    const tir = s > 1;
    const r = tir ? NaN : Math.asin(s);
    const ic = p.n1 > p.n2 ? Math.asin(p.n2 / p.n1) : NaN;
    let R = 1;
    if (!tir) {
      // Fresnel, ánh sáng không phân cực
      const ci = Math.cos(i), cr = Math.cos(r);
      const rs = (p.n1 * ci - p.n2 * cr) / (p.n1 * ci + p.n2 * cr);
      const rp = (p.n1 * cr - p.n2 * ci) / (p.n1 * cr + p.n2 * ci);
      R = (rs * rs + rp * rp) / 2;
    }
    return { i, r, tir, ic, R };
  }

  const sim = {
    id: 'refraction',
    grade: 9,
    topic: 'optics',
    title: { en: 'Refraction of light', vi: 'Khúc xạ ánh sáng' },
    summary: {
      en: 'Shine a light ray into water, glass or diamond. Discover Snell’s law and total internal reflection.',
      vi: 'Chiếu tia sáng vào nước, thủy tinh, kim cương. Khám phá định luật khúc xạ và hiện tượng phản xạ toàn phần.',
    },
    static: true,
    hint: { en: 'Tip: drag the light source in the picture to change the angle.', vi: 'Mẹo: kéo nguồn sáng trên hình để đổi góc tới.' },
    controls: [
      { type: 'choice', key: 'n1', label: { en: 'Medium 1 (top)', vi: 'Môi trường 1 (phía trên)' }, value: 1.0, options: media },
      { type: 'choice', key: 'n2', label: { en: 'Medium 2 (bottom)', vi: 'Môi trường 2 (phía dưới)' }, value: 1.5, options: media },
      { type: 'slider', key: 'i', label: { en: 'Angle of incidence i', vi: 'Góc tới i' }, min: 0, max: 89, step: 1, value: 40, unit: '°' },
      { type: 'check', key: 'refl', label: { en: 'Show reflected ray', vi: 'Hiện tia phản xạ' }, value: true },
    ],

    init: () => ({}),
    step() {},

    drag(x, y, W, H) {
      const ox = W / 2, oy = H / 2;
      if (y >= oy - 4) return null;
      const a = Math.atan2(ox - x, oy - y) / deg;
      return { i: Math.round(clamp(Math.abs(a), 0, 89)) };
    },

    draw(ctx, W, H, s, p) {
      const o = optics(p), ox = W / 2, oy = H / 2, L = Math.min(W, H) * 0.46;
      const m1 = med(p.n1), m2 = med(p.n2);
      ctx.fillStyle = m1.color; ctx.fillRect(0, 0, W, oy);
      ctx.fillStyle = m2.color; ctx.fillRect(0, oy, W, H - oy);
      ctx.strokeStyle = '#7d8aa5'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
      D.text(ctx, `${pick(m1.name)}  n₁ = ${num(p.n1, 2, lang())}`, 14, oy - 16, { weight: 700, color: '#33405e' });
      D.text(ctx, `${pick(m2.name)}  n₂ = ${num(p.n2, 2, lang())}`, 14, oy + 18, { weight: 700, color: '#33405e' });

      // pháp tuyến
      D.dashed(ctx, ox, oy - L - 10, ox, oy + L + 10, '#5d6680');
      D.text(ctx, pick({ en: 'normal', vi: 'pháp tuyến' }), ox + 6, oy - L - 4, { size: 11, color: '#5d6680' });

      const ray = (x1, y1, x2, y2, alpha, width = 4) => {
        ctx.save();
        ctx.strokeStyle = `rgba(230,40,40,${alpha})`;
        ctx.lineWidth = width;
        ctx.shadowColor = 'rgba(255,60,60,.6)';
        ctx.shadowBlur = 8 * alpha;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
        if (alpha > 0.08) D.arrow(ctx, x1 + (x2 - x1) * 0.45, y1 + (y2 - y1) * 0.45, x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, `rgba(200,30,30,${alpha})`, 2);
      };

      // tia tới
      const sx = ox - L * Math.sin(o.i), sy = oy - L * Math.cos(o.i);
      ray(sx, sy, ox, oy, 1);
      ctx.fillStyle = '#30344a';
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.atan2(oy - sy, ox - sx));
      ctx.fillRect(-26, -9, 30, 18);
      ctx.restore();

      // tia phản xạ
      if (p.refl || o.tir) ray(ox, oy, ox + L * Math.sin(o.i), oy - L * Math.cos(o.i), Math.max(o.R, 0.06));
      // tia khúc xạ
      if (!o.tir) ray(ox, oy, ox + L * Math.sin(o.r), oy + L * Math.cos(o.r), 1 - o.R);

      // cung góc
      const arc = (a0, a1, rad, col, lab, lx, ly) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ox, oy, rad, a0, a1); ctx.stroke();
        D.text(ctx, lab, lx, ly, { color: col, weight: 700, bg: 'rgba(255,255,255,.8)', align: 'center' });
      };
      if (p.i > 0) arc(-Math.PI / 2 - o.i, -Math.PI / 2, 56, '#c0302a', `i = ${num(p.i, 0)}°`, ox - 78 * Math.sin(o.i / 2) - 10, oy - 78 * Math.cos(o.i / 2));
      if (!o.tir && o.r > 0.001) arc(Math.PI / 2 - o.r, Math.PI / 2, 56, '#1f6fd1', `r = ${num(o.r / deg, 1, lang())}°`, ox + 82 * Math.sin(o.r / 2) + 10, oy + 82 * Math.cos(o.r / 2));

      if (o.tir) D.text(ctx, pick({ en: 'TOTAL INTERNAL REFLECTION', vi: 'PHẢN XẠ TOÀN PHẦN' }), ox + 20, oy + 40, { color: '#c0302a', weight: 800, size: 15, bg: 'rgba(255,255,255,.9)' });
      if (!isNaN(o.ic)) {
        const cx = ox - L * 0.7 * Math.sin(o.ic), cy = oy - L * 0.7 * Math.cos(o.ic);
        D.dashed(ctx, ox, oy, cx, cy, 'rgba(224,138,30,.8)', 1.5, [3, 4]);
        // nhãn đặt phía bên phải đường giới hạn để không đè lên nguồn sáng
        D.text(ctx, `i_gh = ${num(o.ic / deg, 1, lang())}°`, cx + 10, cy, { color: '#b5650d', size: 12, weight: 700, bg: 'rgba(255,255,255,.85)' });
      }
    },

    readouts(s, p) {
      const o = optics(p);
      return [
        { label: { en: 'Angle of incidence i', vi: 'Góc tới i' }, value: p.i, unit: '°', d: 0 },
        { label: { en: 'Angle of refraction r', vi: 'Góc khúc xạ r' }, value: o.tir ? NaN : o.r / deg, unit: '°', d: 1 },
        { label: { en: 'Critical angle i_gh', vi: 'Góc giới hạn i_gh' }, value: o.ic / deg, unit: '°', d: 1 },
        { label: { en: 'n₁·sin i', vi: 'n₁·sin i' }, value: p.n1 * Math.sin(o.i), unit: '', d: 3 },
        { label: { en: 'n₂·sin r', vi: 'n₂·sin r' }, value: o.tir ? NaN : p.n2 * Math.sin(o.r), unit: '', d: 3 },
        { label: { en: 'Light reflected', vi: 'Phần ánh sáng phản xạ' }, value: o.R * 100, unit: '%', d: 0 },
      ];
    },

    describe(s, p) {
      const o = optics(p);
      const n = (x, d = 1) => num(x, d, 'en'), v = (x, d = 1) => num(x, d, 'vi');
      if (p.n1 === p.n2)
        return { en: 'Both media have the same refractive index, so the light goes straight through without bending.', vi: 'Hai môi trường có cùng chiết suất nên ánh sáng truyền thẳng, không bị gãy khúc.' };
      if (p.i === 0)
        return { en: 'The ray hits the surface along the normal (i = 0°), so it does not bend: r = 0°.', vi: 'Tia sáng chiếu vuông góc với mặt phân cách (i = 0°) nên không bị lệch: r = 0°.' };
      if (o.tir)
        return {
          en: `Total internal reflection! Light goes from a higher to a lower refractive index, and i = ${p.i}° is larger than the critical angle (${n(o.ic / deg)}°), so all the light is reflected.`,
          vi: `Phản xạ toàn phần! Ánh sáng đi từ môi trường chiết quang hơn sang môi trường kém chiết quang hơn và i = ${p.i}° lớn hơn góc giới hạn (${v(o.ic / deg)}°) nên toàn bộ ánh sáng bị phản xạ.`,
        };
      if (p.n2 > p.n1)
        return {
          en: `Light enters a medium with a higher refractive index (n₂ > n₁), so it bends towards the normal: r = ${n(o.r / deg)}° < i = ${p.i}°.`,
          vi: `Ánh sáng đi vào môi trường chiết quang hơn (n₂ > n₁) nên tia khúc xạ lệch lại gần pháp tuyến: r = ${v(o.r / deg)}° < i = ${p.i}°.`,
        };
      return {
        en: `Light enters a medium with a lower refractive index (n₂ < n₁), so it bends away from the normal: r = ${n(o.r / deg)}° > i = ${p.i}°. Increase i to find total internal reflection.`,
        vi: `Ánh sáng đi vào môi trường kém chiết quang hơn (n₂ < n₁) nên tia khúc xạ lệch xa pháp tuyến: r = ${v(o.r / deg)}° > i = ${p.i}°. Tăng i để thấy hiện tượng phản xạ toàn phần.`,
      };
    },

    ideas: [
      { en: "Snell's law: n₁·sin i = n₂·sin r.", vi: 'Định luật khúc xạ (Snell): n₁·sin i = n₂·sin r.' },
      { en: 'Into a higher n → the ray bends towards the normal. Into a lower n → away from the normal.', vi: 'Vào môi trường chiết suất lớn hơn → tia lệch lại gần pháp tuyến. Vào môi trường chiết suất nhỏ hơn → lệch xa pháp tuyến.' },
      { en: 'Total internal reflection needs n₁ > n₂ and i ≥ i_gh, where sin i_gh = n₂ / n₁.', vi: 'Điều kiện phản xạ toàn phần: n₁ > n₂ và i ≥ i_gh, với sin i_gh = n₂ / n₁.' },
      { en: 'Optical fibres use total internal reflection to carry light.', vi: 'Cáp quang dùng hiện tượng phản xạ toàn phần để dẫn ánh sáng.' },
    ],

    vocab: [
      { en: 'refraction', ipa: '/rɪˈfræk.ʃən/', vi: 'sự khúc xạ', ex: { en: 'Refraction makes a straw look bent in water.', vi: 'Hiện tượng khúc xạ làm chiếc ống hút trông như bị gãy trong nước.' } },
      { en: 'reflection', ipa: '/rɪˈflek.ʃən/', vi: 'sự phản xạ', ex: { en: 'You see your reflection in a mirror.', vi: 'Bạn nhìn thấy ảnh phản xạ của mình trong gương.' } },
      { en: 'incident ray', ipa: '/ˈɪn.sɪ.dənt reɪ/', vi: 'tia tới', ex: { en: 'The incident ray hits the surface at point O.', vi: 'Tia tới chiếu đến mặt phân cách tại điểm O.' } },
      { en: 'refracted ray', ipa: '/rɪˈfræk.tɪd reɪ/', vi: 'tia khúc xạ', ex: { en: 'The refracted ray bends towards the normal.', vi: 'Tia khúc xạ lệch lại gần pháp tuyến.' } },
      { en: 'normal', ipa: '/ˈnɔː.məl/', vi: 'pháp tuyến', ex: { en: 'The normal is perpendicular to the surface.', vi: 'Pháp tuyến vuông góc với mặt phân cách.' } },
      { en: 'angle of incidence', ipa: '/ˈæŋ.ɡəl əv ˈɪn.sɪ.dəns/', vi: 'góc tới', ex: { en: 'The angle of incidence is measured from the normal.', vi: 'Góc tới được đo so với pháp tuyến.' } },
      { en: 'angle of refraction', ipa: '/ˈæŋ.ɡəl əv rɪˈfræk.ʃən/', vi: 'góc khúc xạ', ex: { en: 'In glass, the angle of refraction is smaller than the angle of incidence.', vi: 'Trong thủy tinh, góc khúc xạ nhỏ hơn góc tới.' } },
      { en: 'refractive index', ipa: '/rɪˈfræk.tɪv ˈɪn.deks/', vi: 'chiết suất', ex: { en: 'The refractive index of water is about 1.33.', vi: 'Chiết suất của nước khoảng 1,33.' } },
      { en: 'total internal reflection', ipa: '/ˈtəʊ.təl ɪnˈtɜː.nəl rɪˈflek.ʃən/', vi: 'phản xạ toàn phần', ex: { en: 'Diamonds sparkle because of total internal reflection.', vi: 'Kim cương lấp lánh nhờ hiện tượng phản xạ toàn phần.' } },
      { en: 'critical angle', ipa: '/ˈkrɪt.ɪ.kəl ˈæŋ.ɡəl/', vi: 'góc giới hạn (phản xạ toàn phần)', ex: { en: 'The critical angle for glass to air is about 42°.', vi: 'Góc giới hạn từ thủy tinh ra không khí khoảng 42°.' } },
    ],

    quiz: [
      {
        q: { en: 'Light goes from air into water. The refracted ray bends…', vi: 'Ánh sáng đi từ không khí vào nước. Tia khúc xạ lệch…' },
        options: [{ en: 'towards the normal', vi: 'lại gần pháp tuyến' }, { en: 'away from the normal', vi: 'xa pháp tuyến' }, { en: 'not at all', vi: 'không lệch' }, { en: 'back into the air', vi: 'trở lại không khí' }],
        answer: 0,
        explain: { en: 'Water has a higher refractive index than air, so r < i.', vi: 'Nước có chiết suất lớn hơn không khí nên r < i.' },
      },
      {
        q: { en: 'Total internal reflection can happen when light goes…', vi: 'Phản xạ toàn phần có thể xảy ra khi ánh sáng đi…' },
        options: [{ en: 'from air into glass', vi: 'từ không khí vào thủy tinh' }, { en: 'from glass into air', vi: 'từ thủy tinh ra không khí' }, { en: 'from air into water', vi: 'từ không khí vào nước' }, { en: 'in any direction', vi: 'theo chiều bất kì' }],
        answer: 1,
        explain: { en: 'It needs n₁ > n₂: light must go from a higher to a lower refractive index.', vi: 'Cần n₁ > n₂: ánh sáng phải đi từ môi trường chiết suất lớn sang chiết suất nhỏ.' },
      },
      {
        q: { en: "Which equation is Snell's law?", vi: 'Biểu thức nào là định luật khúc xạ ánh sáng?' },
        options: [{ en: 'n₁·sin i = n₂·sin r', vi: 'n₁·sin i = n₂·sin r' }, { en: 'n₁·cos i = n₂·cos r', vi: 'n₁·cos i = n₂·cos r' }, { en: 'n₁·i = n₂·r', vi: 'n₁·i = n₂·r' }, { en: 'n₁·sin r = n₂·sin i', vi: 'n₁·sin r = n₂·sin i' }],
        answer: 0,
        explain: { en: 'Check the readouts: n₁·sin i and n₂·sin r are always equal.', vi: 'Xem bảng số liệu: n₁·sin i và n₂·sin r luôn bằng nhau.' },
      },
      {
        q: { en: 'A ray hits the surface along the normal (i = 0°). The angle of refraction is…', vi: 'Tia sáng chiếu vuông góc với mặt phân cách (i = 0°). Góc khúc xạ bằng…' },
        options: [{ en: '0°', vi: '0°' }, { en: '45°', vi: '45°' }, { en: '90°', vi: '90°' }, { en: 'the critical angle', vi: 'góc giới hạn' }],
        answer: 0,
        explain: { en: 'sin r = (n₁/n₂)·sin 0° = 0, so r = 0°: the ray goes straight through.', vi: 'sin r = (n₁/n₂)·sin 0° = 0 nên r = 0°: tia sáng truyền thẳng.' },
      },
    ],
  };
export default sim;
