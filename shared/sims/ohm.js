/* Định luật Ohm cho toàn mạch: I = E / (R + r), U = I·R. Electron chạy ngược chiều dòng điện quy ước. */
import {draw as D, num, pick, lang, clamp} from '../engine/core';

  const calc = (p) => {
    const I = p.closed ? p.E / (p.R + p.r) : 0;
    return { I, U: I * p.R, P: I * I * p.R, lost: I * p.r };
  };

  const sim = {
    id: 'ohm',
    grade: 11,
    topic: 'elec',
    title: { en: "Ohm's law for a complete circuit", vi: 'Định luật Ohm cho toàn mạch' },
    summary: {
      en: 'Build a simple circuit. Change the emf and the resistances and watch the electrons and the meters.',
      vi: 'Lắp một mạch điện đơn giản. Thay đổi suất điện động, điện trở và quan sát electron cùng các đồng hồ đo.',
    },
    autoplay: true,
    controls: [
      { type: 'slider', key: 'E', label: { en: 'Battery emf E', vi: 'Suất điện động E' }, min: 0, max: 12, step: 0.5, value: 6, unit: 'V' },
      { type: 'slider', key: 'R', label: { en: 'Resistance R', vi: 'Điện trở mạch ngoài R' }, min: 1, max: 50, step: 1, value: 10, unit: 'Ω' },
      { type: 'slider', key: 'r', label: { en: 'Internal resistance r', vi: 'Điện trở trong r' }, min: 0, max: 5, step: 0.5, value: 1, unit: 'Ω' },
      { type: 'check', key: 'closed', label: { en: 'Close the switch', vi: 'Đóng khóa K' }, value: true },
      { type: 'check', key: 'conv', label: { en: 'Show conventional current', vi: 'Hiện chiều dòng điện quy ước' }, value: true },
    ],

    init: () => ({ t: 0, off: 0 }),

    step(s, dt, p) {
      s.t += dt;
      s.off += calc(p).I * 90 * dt; // electron đi ngược chiều dòng quy ước
    },

    draw(ctx, W, H, s, p) {
      D.bg(ctx, W, H, '#fbf9f3');
      const { I, U, P } = calc(p);
      const narrow = W < 600;
      const x1 = narrow ? W * 0.1 : W * 0.17, x2 = narrow ? W * 0.7 : W * 0.78, y1 = H * 0.2, y2 = H * 0.8;
      const per = 2 * (x2 - x1 + y2 - y1);

      // dây dẫn
      ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.rect(x1, y1, x2 - x1, y2 - y1); ctx.stroke();

      // điểm trên chu vi (chiều kim đồng hồ từ góc trên trái)
      const at = (d) => {
        d = ((d % per) + per) % per;
        const w = x2 - x1, h = y2 - y1;
        if (d < w) return [x1 + d, y1];
        if (d < w + h) return [x2, y1 + d - w];
        if (d < 2 * w + h) return [x2 - (d - w - h), y2];
        return [x1, y2 - (d - 2 * w - h)];
      };

      // pin (cạnh trái), cực dương phía trên
      const by = (y1 + y2) / 2;
      ctx.fillStyle = '#fbf9f3';
      ctx.fillRect(x1 - 30, by - 16, 60, 32);
      ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x1 - 26, by - 8); ctx.lineTo(x1 + 26, by - 8); ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(x1 - 13, by + 8); ctx.lineTo(x1 + 13, by + 8); ctx.stroke();
      D.text(ctx, '+', x1 + 34, by - 14, { size: 16, weight: 700, color: '#c0302a' });
      D.text(ctx, '−', x1 + 34, by + 14, { size: 16, weight: 700, color: '#2f5bea' });
      const lx = narrow ? x1 + 50 : x1 - 40, la = narrow ? 'left' : 'right';
      D.text(ctx, `E = ${num(p.E, 1, lang())} V`, lx, by - 12, { align: la, weight: 700 });
      D.text(ctx, `r = ${num(p.r, 1, lang())} Ω`, lx, by + 12, { align: la, color: '#5d6680' });

      // điện trở (cạnh phải) phát sáng theo công suất
      const rh = 90, glow = Math.min(P / 14, 1);
      ctx.fillStyle = `rgba(255,${Math.round(220 - glow * 140)},${Math.round(150 - glow * 140)},${0.35 + glow * 0.65})`;
      ctx.fillRect(x2 - 16, by - rh / 2, 32, rh);
      ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 3;
      ctx.strokeRect(x2 - 16, by - rh / 2, 32, rh);
      D.text(ctx, `R = ${num(p.R, 0)} Ω`, x2 - 26, by, { align: 'right', weight: 700 });

      // vôn kế mắc song song với R
      const vx = x2 + 62;
      ctx.strokeStyle = '#7a8299'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x2, by - rh / 2 - 14); ctx.lineTo(vx, by - rh / 2 - 14); ctx.lineTo(vx, by - 24);
      ctx.moveTo(vx, by + 24); ctx.lineTo(vx, by + rh / 2 + 14); ctx.lineTo(x2, by + rh / 2 + 14);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(vx, by, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      D.text(ctx, 'V', vx, by - 6, { align: 'center', weight: 700, size: 15 });
      D.text(ctx, num(U, 2, lang()), vx, by + 10, { align: 'center', size: 11, color: '#1f8a4c', weight: 700 });

      // khóa K (cạnh trên)
      const kx = (x1 + x2) / 2;
      ctx.fillStyle = '#fbf9f3';
      ctx.fillRect(kx - 30, y1 - 6, 60, 12);
      ctx.fillStyle = '#3c4257';
      ctx.beginPath(); ctx.arc(kx - 28, y1, 5, 0, Math.PI * 2); ctx.arc(kx + 28, y1, 5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(kx - 28, y1);
      p.closed ? ctx.lineTo(kx + 28, y1) : ctx.lineTo(kx + 20, y1 - 26);
      ctx.stroke();
      D.text(ctx, 'K', kx, y1 - 30, { align: 'center', weight: 700 });

      // ampe kế (cạnh dưới)
      const ax = (x1 + x2) / 2;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3c4257'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ax, y2, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      D.text(ctx, 'A', ax, y2 - 7, { align: 'center', weight: 700, size: 15 });
      D.text(ctx, num(I, 3, lang()), ax, y2 + 10, { align: 'center', size: 11, color: '#2f5bea', weight: 700 });

      // electron (chấm xanh) đi ngược chiều kim đồng hồ
      const skip = (pt) =>
        (Math.abs(pt[0] - ax) < 28 && Math.abs(pt[1] - y2) < 4) ||
        (Math.abs(pt[0] - x1) < 4 && Math.abs(pt[1] - by) < 18) ||
        (Math.abs(pt[0] - x2) < 4 && Math.abs(pt[1] - by) < rh / 2);
      for (let d = 0; d < per; d += 24) {
        const pt = at(d - s.off);
        if (skip(pt)) continue;
        ctx.fillStyle = '#2f5bea';
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 3.6, 0, Math.PI * 2); ctx.fill();
      }

      // mũi tên dòng điện quy ước (chiều kim đồng hồ: từ cực + ra mạch ngoài)
      if (p.conv && I > 0) {
        [[x1 + (x2 - x1) * 0.25, y1, 1, 0], [x2, y1 + (y2 - y1) * 0.18, 0, 1], [x1 + (x2 - x1) * 0.25, y2, -1, 0], [x1, y1 + (y2 - y1) * 0.18, 0, -1]].forEach(([x, y, dx, dy]) => {
          D.arrow(ctx, x - dx * 16, y - dy * 16, x + dx * 16, y + dy * 16, '#e0a01e', 3);
        });
        D.text(ctx, `I = ${num(I, 2, lang())} A`, x1 + (x2 - x1) * 0.25, y1 - 18, { align: 'center', color: '#b5650d', weight: 700 });
      }

      // chú thích
      D.text(ctx, '● ' + pick({ en: 'electrons', vi: 'electron' }), 14, H - 30, { color: '#2f5bea', size: 12, weight: 600 });
      if (p.conv) D.text(ctx, '→ ' + pick({ en: 'conventional current', vi: 'chiều dòng điện quy ước' }), 14, H - 12, { color: '#b5650d', size: 12, weight: 600 });
    },

    readouts(s, p) {
      const { I, U, P, lost } = calc(p);
      return [
        { label: { en: 'Current I', vi: 'Cường độ dòng điện I' }, value: I, unit: 'A', d: 3 },
        { label: { en: 'Voltage across R: U', vi: 'Hiệu điện thế mạch ngoài U' }, value: U, unit: 'V' },
        { label: { en: 'Voltage lost inside: I·r', vi: 'Độ giảm thế trong pin I·r' }, value: lost, unit: 'V' },
        { label: { en: 'Power in R: P = I²R', vi: 'Công suất trên R: P = I²R' }, value: P, unit: 'W' },
        { label: { en: 'Total resistance R + r', vi: 'Điện trở toàn mạch R + r' }, value: p.R + p.r, unit: 'Ω', d: 1 },
        { label: { en: 'emf E', vi: 'Suất điện động E' }, value: p.E, unit: 'V', d: 1 },
      ];
    },

    describe(s, p) {
      const { I, U } = calc(p);
      const n = (x, d = 2) => num(x, d, 'en'), v = (x, d = 2) => num(x, d, 'vi');
      if (!p.closed)
        return {
          en: 'The switch is open, so the circuit is not complete and no current flows (I = 0).',
          vi: 'Khóa K đang mở nên mạch hở, không có dòng điện chạy qua (I = 0).',
        };
      if (p.E === 0)
        return { en: 'The emf is zero, so there is nothing to push the charges round the circuit.', vi: 'Suất điện động bằng 0 nên không có gì đẩy các điện tích chạy trong mạch.' };
      const o = {
        en: `Current I = E / (R + r) = ${n(p.E, 1)} / (${n(p.R, 0)} + ${n(p.r, 1)}) = ${n(I, 3)} A. The voltage across R is U = I·R = ${n(U)} V.`,
        vi: `Cường độ dòng điện I = E / (R + r) = ${v(p.E, 1)} / (${v(p.R, 0)} + ${v(p.r, 1)}) = ${v(I, 3)} A. Hiệu điện thế mạch ngoài U = I·R = ${v(U)} V.`,
      };
      if (p.r > 0) {
        o.en += ' U is less than E because some voltage is lost on the internal resistance.';
        o.vi += ' U nhỏ hơn E vì một phần hiệu điện thế bị giảm trên điện trở trong.';
      }
      return o;
    },

    ideas: [
      { en: "Ohm's law for a complete circuit: I = E / (R + r).", vi: 'Định luật Ohm cho toàn mạch: I = E / (R + r).' },
      { en: 'Terminal voltage: U = I·R = E − I·r.', vi: 'Hiệu điện thế mạch ngoài: U = I·R = E − I·r.' },
      { en: 'Electrons move from the − terminal to the + terminal outside the battery; conventional current goes the other way.', vi: 'Ở mạch ngoài, electron đi từ cực âm sang cực dương; chiều dòng điện quy ước thì ngược lại.' },
      { en: 'Power dissipated in R: P = U·I = I²·R.', vi: 'Công suất tỏa nhiệt trên R: P = U·I = I²·R.' },
    ],

    vocab: [
      { en: 'electric circuit', ipa: '/iˈlek.trɪk ˈsɜː.kɪt/', vi: 'mạch điện', ex: { en: 'A complete circuit is a closed loop.', vi: 'Mạch điện kín là một vòng khép kín.' } },
      { en: 'current', ipa: '/ˈkʌr.ənt/', vi: 'dòng điện, cường độ dòng điện', ex: { en: 'The current in the circuit is 0.5 amperes.', vi: 'Cường độ dòng điện trong mạch là 0,5 ampe.' } },
      { en: 'voltage', ipa: '/ˈvəʊl.tɪdʒ/', vi: 'hiệu điện thế (điện áp)', ex: { en: 'The voltmeter shows the voltage across the resistor.', vi: 'Vôn kế chỉ hiệu điện thế giữa hai đầu điện trở.' } },
      { en: 'resistance', ipa: '/rɪˈzɪs.təns/', vi: 'điện trở (đại lượng)', ex: { en: 'A larger resistance gives a smaller current.', vi: 'Điện trở càng lớn thì dòng điện càng nhỏ.' } },
      { en: 'resistor', ipa: '/rɪˈzɪs.tər/', vi: 'điện trở (linh kiện)', ex: { en: 'The resistor gets warm when current flows.', vi: 'Điện trở nóng lên khi có dòng điện chạy qua.' } },
      { en: 'electromotive force (emf)', ipa: '/iˌlek.trəʊˈməʊ.tɪv fɔːs/', vi: 'suất điện động', ex: { en: 'The emf of this battery is 6 volts.', vi: 'Suất điện động của pin này là 6 vôn.' } },
      { en: 'internal resistance', ipa: '/ɪnˈtɜː.nəl rɪˈzɪs.təns/', vi: 'điện trở trong', ex: { en: 'Every real battery has some internal resistance.', vi: 'Mọi nguồn điện thực đều có điện trở trong.' } },
      { en: 'switch', ipa: '/swɪtʃ/', vi: 'khóa K, công tắc', ex: { en: 'Close the switch to complete the circuit.', vi: 'Đóng khóa K để mạch kín.' } },
      { en: 'ammeter', ipa: '/ˈæm.iː.tər/', vi: 'ampe kế', ex: { en: 'An ammeter is connected in series.', vi: 'Ampe kế được mắc nối tiếp.' } },
      { en: 'voltmeter', ipa: '/ˈvəʊlt.miː.tər/', vi: 'vôn kế', ex: { en: 'A voltmeter is connected in parallel.', vi: 'Vôn kế được mắc song song.' } },
    ],

    quiz: [
      {
        q: { en: 'A 6 V battery with no internal resistance is connected to a 3 Ω resistor. The current is…', vi: 'Pin 6 V (bỏ qua điện trở trong) nối với điện trở 3 Ω. Cường độ dòng điện là…' },
        options: [{ en: '2 A', vi: '2 A' }, { en: '18 A', vi: '18 A' }, { en: '0.5 A', vi: '0,5 A' }, { en: '3 A', vi: '3 A' }],
        answer: 0,
        explain: { en: 'I = E / R = 6 / 3 = 2 A.', vi: 'I = E / R = 6 / 3 = 2 A.' },
      },
      {
        q: { en: 'E = 12 V, r = 1 Ω and R = 5 Ω. What is the current?', vi: 'E = 12 V, r = 1 Ω, R = 5 Ω. Cường độ dòng điện bằng bao nhiêu?' },
        options: [{ en: '2.4 A', vi: '2,4 A' }, { en: '2 A', vi: '2 A' }, { en: '12 A', vi: '12 A' }, { en: '1 A', vi: '1 A' }],
        answer: 1,
        explain: { en: 'I = E / (R + r) = 12 / (5 + 1) = 2 A.', vi: 'I = E / (R + r) = 12 / (5 + 1) = 2 A.' },
      },
      {
        q: { en: 'Which instrument measures current?', vi: 'Dụng cụ nào dùng để đo cường độ dòng điện?' },
        options: [{ en: 'Voltmeter', vi: 'Vôn kế' }, { en: 'Ammeter', vi: 'Ampe kế' }, { en: 'Thermometer', vi: 'Nhiệt kế' }, { en: 'Barometer', vi: 'Áp kế' }],
        answer: 1,
        explain: { en: 'An ammeter measures current in amperes and is connected in series.', vi: 'Ampe kế đo cường độ dòng điện (đơn vị ampe) và được mắc nối tiếp.' },
      },
      {
        q: { en: 'When the switch is open, the current in the circuit is…', vi: 'Khi khóa K mở, cường độ dòng điện trong mạch…' },
        options: [{ en: 'maximum', vi: 'lớn nhất' }, { en: 'equal to E / R', vi: 'bằng E / R' }, { en: 'zero', vi: 'bằng 0' }, { en: 'negative', vi: 'âm' }],
        answer: 2,
        explain: { en: 'An open switch breaks the loop, so charges cannot flow round the circuit.', vi: 'Khóa K mở làm mạch hở nên điện tích không thể chạy vòng quanh mạch.' },
      },
    ],
  };
export default sim;
