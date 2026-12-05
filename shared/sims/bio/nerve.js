/* Điện thế nghỉ, điện thế hoạt động và lan truyền xung thần kinh (Sinh học 11 – Bài 17).
   Điện thế nghỉ −70 mV; ngưỡng −55 mV. Kích thích làm khử cực ΔV: dưới ngưỡng chỉ có biến đổi nhỏ rồi tắt;
   đạt ngưỡng thì xuất hiện điện thế hoạt động "tất cả hoặc không": khử cực tới +30 mV, tái phân cực, quá phân cực −80 mV.
   Lan truyền trên sợi trục dài 10 cm: có bao myelin (nhảy cóc) ≈ 100 m/s; không có myelin ≈ 1 m/s (mô hình minh hoạ). */
import { draw as D, num, pick } from '../../engine/core';

export const REST = -70, THRESH = -55, PEAK = 30;
export const SPEED = { myelin: 100, plain: 1 }; // m/s
const L = 0.1; // m
const SLOW = 50; // 1 giây chạy = 20 ms (thời gian chậm lại 50 lần)
/** Điện thế màng (mV) tại điểm kích thích, t ms sau khi kích thích, độ khử cực ΔV (mV). */
export function vm(t, dv) {
  if (t < 0) return REST;
  if (REST + dv < THRESH) return REST + dv * Math.exp(-t / 1.5); // dưới ngưỡng: tắt dần
  if (t < 1) return REST + dv + (PEAK - REST - dv) * Math.sin((t / 1) * Math.PI / 2); // khử cực
  if (t < 2.5) return PEAK - (PEAK + 80) * ((t - 1) / 1.5); // tái phân cực tới −80
  return REST - 10 * Math.exp(-(t - 2.5) / 1.2); // quá phân cực rồi về nghỉ
}
export const fires = (dv) => REST + dv >= THRESH;
export const travelMs = (type) => (L / SPEED[type]) * 1000;

const sim = {
  id: 'nerve',
  subject: 'biology',
  grade: 11,
  topic: 'bio-animal',
  thumbT: 0.4,
  autoplay: false,
  title: { en: 'Nerve impulses: action potential and conduction', vi: 'Xung thần kinh: điện thế hoạt động và lan truyền' },
  summary: {
    en: 'Stimulate a neuron. Below threshold nothing travels; at threshold an all-or-none action potential races along the axon – much faster with myelin.',
    vi: 'Kích thích một nơron: dưới ngưỡng không có xung; đạt ngưỡng xuất hiện điện thế hoạt động "tất cả hoặc không", lan truyền dọc sợi trục – nhanh hơn nhiều khi có bao myelin.',
  },
  runLabel: { en: 'Stimulate', vi: 'Kích thích' },
  controls: [
    { type: 'slider', key: 'dv', label: { en: 'Stimulus (depolarisation)', vi: 'Cường độ kích thích (khử cực)' }, min: 0, max: 40, step: 1, value: 20, unit: 'mV', reset: true },
    { type: 'choice', key: 'type', label: { en: 'Axon', vi: 'Sợi trục' }, value: 'myelin', reset: true, options: [
      { value: 'myelin', label: { en: 'Myelinated (saltatory)', vi: 'Có bao myelin (nhảy cóc)' } }, { value: 'plain', label: { en: 'Unmyelinated', vi: 'Không có bao myelin' } },
    ] },
  ],
  hint: { en: 'Try 10 mV and 20 mV: does a bigger stimulus give a bigger impulse? Then compare the two axons.', vi: 'Thử 10 mV và 20 mV: kích thích mạnh hơn có cho xung lớn hơn không? Sau đó so sánh hai loại sợi trục.' },

  init() { return { t: 0 }; }, // t: ms kể từ khi kích thích
  step(s, dt) { s.t += (dt * 1000) / SLOW; },
  done: (s, p) => s.t > Math.max(8, (p ? travelMs(p.type) : 0) + 6),

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f5f6fb');
    const ok = fires(p.dv), tTot = travelMs(p.type), pos = ok ? Math.min(1, s.t / tTot) : 0;
    // sợi trục
    const ax0 = 60, ax1 = W - 60, ay = H * 0.3, len = ax1 - ax0;
    ctx.fillStyle = '#f0e2c8'; ctx.beginPath(); ctx.arc(ax0 - 10, ay, 34, 0, Math.PI * 2); ctx.fill(); // thân nơron
    ctx.fillStyle = '#e8d5ae'; ctx.fillRect(ax0, ay - 9, len, 18);
    if (p.type === 'myelin') for (let x = ax0 + 6; x < ax1 - 30; x += 58) { ctx.fillStyle = '#f7f1e3'; ctx.strokeStyle = '#d7c39a'; ctx.beginPath(); ctx.roundRect(x, ay - 15, 50, 30, 12); ctx.fill(); ctx.stroke(); }
    D.text(ctx, '⚡', ax0 - 10, ay - 46, { align: 'center', size: 20 });
    if (ok && s.t <= tTot + 2) { // vùng khử cực (đảo cực) đang lan
      const x = ax0 + pos * len;
      const glow = ctx.createRadialGradient(x, ay, 2, x, ay, 34); glow.addColorStop(0, 'rgba(255,90,60,.9)'); glow.addColorStop(1, 'rgba(255,90,60,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, ay, 34, 0, Math.PI * 2); ctx.fill();
      D.text(ctx, '+ + +', x, ay - 26, { align: 'center', size: 11, weight: 800, color: '#c0302a' });
    }
    D.text(ctx, '10 cm', ax1, ay + 34, { align: 'right', size: 11, color: '#6b7280' });
    D.text(ctx, `${pick({ en: 'impulse at', vi: 'xung đã tới' })} ${num(pos * 10, 1, 'vi')} cm · ${num(Math.min(s.t, tTot), 1, 'vi')} ms`, ax0 + 30, ay + 34, { size: 12, weight: 700, color: ok ? '#c0302a' : '#9aa3b5' });
    // đồ thị điện thế tại điểm kích thích
    const pts = []; for (let t = 0; t <= Math.min(s.t, 8); t += 0.05) pts.push([t, vm(t, p.dv)]);
    D.plot(ctx, 90, H * 0.5, W - 130, H * 0.4, {
      xMax: 8, yMin: -90, yMax: 40, xLabel: 't (ms)', yLabel: 'mV', title: pick({ en: 'Membrane potential at the stimulated point', vi: 'Điện thế màng tại điểm kích thích' }),
      series: [{ pts: [[0, THRESH], [8, THRESH]], color: 'rgba(233,139,58,.6)', width: 1.2 }, { pts, color: '#2f7bc8', width: 2.6 }],
    });
    D.text(ctx, pick({ en: 'threshold −55 mV', vi: 'ngưỡng −55 mV' }), W - 46, H * 0.5 + H * 0.4 * (1 - (THRESH + 90) / 130) - 10, { align: 'right', size: 11, color: '#c06a1a', weight: 700 });
  },

  readouts: (_s, p) => [
    { label: { en: 'Resting potential', vi: 'Điện thế nghỉ' }, value: REST, unit: 'mV', d: 0 },
    { label: { en: 'Action potential?', vi: 'Có điện thế hoạt động?' }, value: fires(p.dv) ? pick({ en: 'yes (peak +30 mV)', vi: 'có (đỉnh +30 mV)' }) : pick({ en: 'no (below threshold)', vi: 'không (dưới ngưỡng)' }), unit: '' },
    { label: { en: 'Conduction speed', vi: 'Tốc độ lan truyền' }, value: SPEED[p.type], unit: 'm/s', d: 0 },
    { label: { en: 'Time to travel 10 cm', vi: 'Thời gian truyền hết 10 cm' }, value: travelMs(p.type), unit: 'ms', d: 0 },
  ],

  describe(s, p) {
    if (!fires(p.dv)) return { en: `A ${p.dv} mV stimulus only reaches ${REST + p.dv} mV, below the −55 mV threshold: a small local change that fades. No impulse travels.`, vi: `Kích thích ${p.dv} mV chỉ đưa điện thế lên ${REST + p.dv} mV, chưa tới ngưỡng −55 mV: chỉ là biến đổi nhỏ tại chỗ rồi mất đi, không có xung lan truyền.` };
    if (s.t < 1) return { en: 'Threshold reached: Na⁺ channels open, Na⁺ rushes in and the inside becomes positive (depolarisation).', vi: 'Đạt ngưỡng: kênh Na⁺ mở, Na⁺ đi vào, mặt trong màng trở nên dương (khử cực, đảo cực).' };
    if (s.t < 3) return { en: 'K⁺ channels open, K⁺ flows out and the membrane returns to negative (repolarisation), briefly below −70 mV.', vi: 'Kênh K⁺ mở, K⁺ đi ra, màng trở lại âm (tái phân cực), có lúc âm hơn −70 mV (quá phân cực).' };
    return p.type === 'myelin'
      ? { en: `With myelin the impulse jumps from node to node: 10 cm in about ${num(travelMs('myelin'), 0, 'en')} ms.`, vi: `Có bao myelin, xung "nhảy cóc" qua các eo Ranvier: đi hết 10 cm chỉ mất khoảng ${num(travelMs('myelin'), 0, 'vi')} ms.` }
      : { en: `Without myelin the impulse spreads point by point: 10 cm takes about ${num(travelMs('plain'), 0, 'en')} ms – 100× slower.`, vi: `Không có myelin, xung lan truyền liên tục từng điểm: đi hết 10 cm mất khoảng ${num(travelMs('plain'), 0, 'vi')} ms – chậm hơn khoảng 100 lần.` };
  },

  ideas: [
    { en: 'Resting potential (about −70 mV): the inside of the membrane is negative compared with the outside.', vi: 'Điện thế nghỉ (khoảng −70 mV): mặt trong màng tích điện âm so với mặt ngoài.' },
    { en: 'Action potential: depolarisation, reversal, repolarisation. It is all-or-none: if threshold is reached, the size is always the same.', vi: 'Điện thế hoạt động gồm mất phân cực, đảo cực, tái phân cực. Tuân theo quy luật "tất cả hoặc không": đạt ngưỡng thì biên độ luôn như nhau.' },
    { en: 'A stronger stimulus does not make a bigger impulse; it makes impulses more frequent.', vi: 'Kích thích mạnh hơn không làm xung lớn hơn mà làm tần số xung tăng.' },
    { en: 'Myelinated axons conduct by saltatory conduction (node to node), much faster and with less energy.', vi: 'Sợi trục có bao myelin dẫn truyền nhảy cóc qua các eo Ranvier: nhanh hơn và tiết kiệm năng lượng hơn.' },
  ],
  vocab: [
    { en: 'neuron', ipa: '/ˈnjʊə.rɒn/', vi: 'nơron (tế bào thần kinh)', ex: { en: 'A neuron carries nerve impulses.', vi: 'Nơron dẫn truyền xung thần kinh.' } },
    { en: 'axon', ipa: '/ˈæk.sɒn/', vi: 'sợi trục', ex: { en: 'The impulse travels along the axon.', vi: 'Xung lan truyền dọc sợi trục.' } },
    { en: 'action potential', ipa: '/ˈæk.ʃən pəˌten.ʃəl/', vi: 'điện thế hoạt động', ex: { en: 'An action potential is all-or-none.', vi: 'Điện thế hoạt động tuân theo quy luật tất cả hoặc không.' } },
    { en: 'threshold', ipa: '/ˈθreʃ.həʊld/', vi: 'ngưỡng', ex: { en: 'The stimulus must reach the threshold.', vi: 'Kích thích phải đạt tới ngưỡng.' } },
    { en: 'myelin sheath', ipa: '/ˈmaɪ.ə.lɪn ʃiːθ/', vi: 'bao myelin', ex: { en: 'The myelin sheath speeds up conduction.', vi: 'Bao myelin làm tăng tốc độ dẫn truyền.' } },
    { en: 'depolarisation', ipa: '/diːˌpəʊ.lər.aɪˈzeɪ.ʃən/', vi: 'sự khử cực (mất phân cực)', ex: { en: 'Na⁺ entry causes depolarisation.', vi: 'Na⁺ đi vào gây khử cực.' } },
  ],
  quiz: [
    {
      q: { en: 'A stimulus of 10 mV (below threshold) and one of 30 mV are applied. The action potentials are…', vi: 'Kích thích 10 mV (dưới ngưỡng) và 30 mV. Điện thế hoạt động thu được…' },
      options: [{ en: 'none for 10 mV; normal size for 30 mV', vi: '10 mV: không có; 30 mV: có, biên độ bình thường' }, { en: 'small for 10 mV, big for 30 mV', vi: '10 mV: nhỏ; 30 mV: lớn' }, { en: 'the same for both', vi: 'như nhau ở cả hai' }],
      answer: 0,
    },
    {
      q: { en: 'Why are myelinated axons faster?', vi: 'Vì sao sợi trục có bao myelin dẫn truyền nhanh hơn?' },
      options: [{ en: 'The impulse jumps between nodes of Ranvier', vi: 'Xung nhảy cóc qua các eo Ranvier' }, { en: 'Myelin carries electricity like a wire', vi: 'Myelin dẫn điện như dây đồng' }, { en: 'The axon is shorter', vi: 'Sợi trục ngắn hơn' }],
      answer: 0,
    },
    {
      q: { en: 'At rest, the inside of the neuron membrane is…', vi: 'Ở trạng thái nghỉ, mặt trong màng nơron…' },
      options: [{ en: 'negative compared with outside', vi: 'tích điện âm so với mặt ngoài' }, { en: 'positive', vi: 'tích điện dương' }, { en: 'neutral', vi: 'không tích điện' }],
      answer: 0,
    },
  ],
};
export default sim;
