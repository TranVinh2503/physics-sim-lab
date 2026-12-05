/* Miễn dịch và vắc xin (Sinh học 11 – Bài 12): đáp ứng miễn dịch nguyên phát và thứ phát.
   - Đáp ứng lần đầu: sau ~1 tuần mới có nhiều kháng thể (đỉnh ~ngày 10–14), lượng thấp.
   - Đáp ứng lần sau (đã có tế bào nhớ – nhờ đã mắc bệnh hoặc tiêm vắc xin): nhanh (~3–5 ngày), mạnh (~10 lần).
   Mầm bệnh P tăng theo hàm mũ và bị kháng thể A tiêu diệt: dP/dt = r·P − k·A·P (r = 1,5/ngày, k = 0,5). P vượt ngưỡng thì có triệu chứng. (mô hình minh hoạ) */
import { draw as D, num, pick } from '../../engine/core';

const R = 1.5, KILL = 0.5, SYMPTOM = 1e3, P0 = 1;
const sig = (x) => 1 / (1 + Math.exp(-x));
/** Kháng thể (đơn vị tương đối) sau một lần tiếp xúc kháng nguyên, t ngày kể từ lần tiếp xúc. */
export const primary = (t) => (t < 0 ? 0 : 10 * sig((t - 10) / 1.5) * (t > 20 ? Math.exp(-(t - 20) / 30) : 1));
export const secondary = (t) => (t < 0 ? 0 : 100 * sig((t - 4) / 0.8) * (t > 12 ? Math.exp(-(t - 12) / 60) : 1));
/** Kháng thể ở ngày d. vac: tiêm vắc xin ngày 0; infDay: ngày nhiễm mầm bệnh. */
export const antibody = (d, vac, infDay) => Math.max(vac ? primary(d) : 0, (vac ? secondary : primary)(d - infDay));
/** Mô phỏng mầm bệnh theo ngày (bước 0,05 ngày). */
export function course(vac, infDay, days) {
  const out = []; let P = 0, sick = 0, peak = 0;
  const N = Math.round(days / 0.05), iInf = Math.round(infDay / 0.05);
  for (let i = 0; i <= N; i++) {
    const d = i * 0.05;
    if (i === iInf) P = P0;
    const A = antibody(d, vac, infDay);
    if (P > 0) { P += (R - KILL * A) * P * 0.05; if (P < 0.01) P = 0; }
    if (P > SYMPTOM) sick += 0.05;
    peak = Math.max(peak, P);
    out.push([d, A, P]);
  }
  return { out, sickDays: sick, peak };
}

const sim = {
  id: 'immune',
  subject: 'biology',
  grade: 11,
  topic: 'bio-animal',
  thumbT: 12,
  title: { en: 'Immunity and vaccines', vi: 'Miễn dịch và vắc xin' },
  summary: {
    en: 'Compare the immune response with and without a vaccine. Why does a vaccinated person often not get sick?',
    vi: 'So sánh đáp ứng miễn dịch khi có và không có vắc xin. Vì sao người đã tiêm vắc xin thường không bị bệnh?',
  },
  controls: [
    { type: 'check', key: 'vac', label: { en: 'Vaccinated on day 0', vi: 'Đã tiêm vắc xin (ngày 0)' }, value: false, reset: true },
    { type: 'slider', key: 'inf', label: { en: 'Day of infection', vi: 'Ngày nhiễm mầm bệnh' }, min: 20, max: 120, step: 10, value: 40, unit: '', reset: true },
  ],
  hint: { en: 'Run once without the vaccine, then tick “Vaccinated” and compare the days of illness.', vi: 'Chạy một lần khi chưa tiêm, rồi đánh dấu "Đã tiêm vắc xin" và so sánh số ngày bị bệnh.' },

  init(p) { const days = p.inf + 40; return { day: 0, days, ...course(p.vac, p.inf, days) }; },
  step(s, dt) { s.day = Math.min(s.days, s.day + dt * 6); }, // 1 giây chạy = 6 ngày
  done: (s) => s.day >= s.days,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6f7fb');
    const lg = (x) => Math.log10(Math.max(x, 0.01)); // trục log
    const shown = s.out.filter(([d]) => d <= s.day);
    const gx = 70, gw = W - gx - 40, gh = H - 150;
    D.plot(ctx, gx, 50, gw, gh, {
      xMax: s.days, yMin: -2, yMax: 6, xLabel: pick({ en: 'day', vi: 'ngày' }), yLabel: 'log', title: pick({ en: 'blue: antibodies · red: pathogen', vi: 'xanh: kháng thể · đỏ: mầm bệnh' }),
      series: [
        { pts: [[0, lg(SYMPTOM)], [s.days, lg(SYMPTOM)]], color: 'rgba(192,48,42,.35)', width: 1.2 },
        { pts: shown.map(([d, A]) => [d, lg(A)]), color: '#2f7bc8', width: 2.6 },
        { pts: shown.filter(([, , P]) => P > 0).map(([d, , P]) => [d, lg(P)]), color: '#c0302a', width: 2.2 },
      ],
    });
    const X = (d) => gx + (d / s.days) * gw;
    D.text(ctx, pick({ en: 'symptom threshold', vi: 'ngưỡng gây triệu chứng' }), gx + gw - 4, 50 + gh * (1 - (lg(SYMPTOM) + 2) / 8) - 10, { align: 'right', size: 11, color: '#c0302a', weight: 700 });
    if (p.vac) D.text(ctx, '💉 ' + pick({ en: 'vaccine', vi: 'tiêm vắc xin' }), X(0) + 6, H - 70, { size: 12, weight: 700, color: '#2f7bc8' });
    D.text(ctx, '🦠 ' + pick({ en: 'infection', vi: 'nhiễm bệnh' }), X(p.inf), H - 70, { size: 12, weight: 700, color: '#c0302a', align: 'center' });
    const now = s.out.find(([d]) => d >= s.day) || s.out[s.out.length - 1];
    D.text(ctx, `${pick({ en: 'Day', vi: 'Ngày' })} ${Math.round(s.day)}`, W - 40, 28, { align: 'right', weight: 800, size: 14 });
    if (now[2] > SYMPTOM) D.text(ctx, pick({ en: '🤒 Sick', vi: '🤒 Đang bị bệnh' }), W - 120, 28, { align: 'right', weight: 800, color: '#c0302a' });
  },

  readouts: (s) => [
    { label: { en: 'Days with symptoms', vi: 'Số ngày có triệu chứng' }, value: s.day >= s.days ? s.sickDays : NaN, unit: '', d: 1 },
    { label: { en: 'Peak pathogen (log₁₀)', vi: 'Mầm bệnh cao nhất (log₁₀)' }, value: Math.log10(Math.max(s.peak, 1)), unit: '', d: 1 },
    { label: { en: 'Antibodies now', vi: 'Kháng thể hiện tại' }, value: (s.out.find(([d]) => d >= s.day) || [0, 0])[1], unit: pick({ en: 'units', vi: 'đơn vị' }), d: 1 },
  ],

  describe(s, p) {
    if (s.day < p.inf) return p.vac
      ? { en: 'The vaccine (weakened or inactivated antigen) triggers a primary response and leaves memory cells, without causing disease.', vi: 'Vắc xin (kháng nguyên đã làm yếu hoặc bất hoạt) kích thích đáp ứng lần đầu và tạo tế bào nhớ, mà không gây bệnh.' }
      : { en: 'No contact with the pathogen yet: there are no specific antibodies.', vi: 'Chưa tiếp xúc mầm bệnh: chưa có kháng thể đặc hiệu.' };
    if (s.day < s.days) return p.vac
      ? { en: 'Memory cells respond fast and strongly: antibodies rise within days and kill the pathogen before it multiplies much.', vi: 'Tế bào nhớ đáp ứng nhanh và mạnh: kháng thể tăng sau vài ngày, tiêu diệt mầm bệnh trước khi chúng kịp nhân lên nhiều.' }
      : { en: 'First contact: antibodies take about a week to rise, so the pathogen multiplies and causes symptoms.', vi: 'Tiếp xúc lần đầu: kháng thể cần khoảng 1 tuần mới tăng, nên mầm bệnh nhân lên nhiều và gây triệu chứng.' };
    return s.sickDays > 0
      ? { en: `Sick for about ${num(s.sickDays, 0, 'en')} days. Now memory cells remain: a second infection would be stopped quickly.`, vi: `Bị bệnh khoảng ${num(s.sickDays, 0, 'vi')} ngày. Sau đó cơ thể có tế bào nhớ: lần nhiễm sau sẽ được ngăn chặn nhanh.` }
      : { en: 'No symptoms: the secondary response stopped the pathogen in time. This is how vaccines protect us.', vi: 'Không có triệu chứng: đáp ứng lần sau đã kịp ngăn mầm bệnh. Đó là cách vắc xin bảo vệ cơ thể.' };
  },

  ideas: [
    { en: 'Specific immunity: B cells make antibodies; T cells destroy infected cells.', vi: 'Miễn dịch đặc hiệu: tế bào B tạo kháng thể; tế bào T tiêu diệt tế bào bị nhiễm.' },
    { en: 'The primary response is slow and weak; the secondary response (memory cells) is fast and strong.', vi: 'Đáp ứng lần đầu chậm và yếu; đáp ứng lần sau (nhờ tế bào nhớ) nhanh và mạnh.' },
    { en: 'A vaccine contains harmless antigens that train the immune system without causing disease.', vi: 'Vắc xin chứa kháng nguyên vô hại, giúp hệ miễn dịch "học" cách nhận diện mà không gây bệnh.' },
    { en: 'When many people are vaccinated, the disease spreads less (community immunity).', vi: 'Khi nhiều người được tiêm, bệnh khó lây lan trong cộng đồng (miễn dịch cộng đồng).' },
  ],
  vocab: [
    { en: 'immunity', ipa: '/ɪˈmjuː.nə.ti/', vi: 'miễn dịch', ex: { en: 'Vaccines give immunity.', vi: 'Vắc xin tạo miễn dịch.' } },
    { en: 'antibody', ipa: '/ˈæn.tiˌbɒd.i/', vi: 'kháng thể', ex: { en: 'Antibodies bind to antigens.', vi: 'Kháng thể liên kết với kháng nguyên.' } },
    { en: 'antigen', ipa: '/ˈæn.tɪ.dʒən/', vi: 'kháng nguyên', ex: { en: 'The virus surface has antigens.', vi: 'Bề mặt virus có kháng nguyên.' } },
    { en: 'vaccine', ipa: '/ˈvæk.siːn/', vi: 'vắc xin', ex: { en: 'This vaccine protects against measles.', vi: 'Vắc xin này phòng bệnh sởi.' } },
    { en: 'pathogen', ipa: '/ˈpæθ.ə.dʒən/', vi: 'mầm bệnh', ex: { en: 'Bacteria and viruses can be pathogens.', vi: 'Vi khuẩn, virus có thể là mầm bệnh.' } },
    { en: 'memory cell', ipa: '/ˈmem.ər.i sel/', vi: 'tế bào nhớ', ex: { en: 'Memory cells remember the antigen.', vi: 'Tế bào nhớ "ghi nhớ" kháng nguyên.' } },
  ],
  quiz: [
    {
      q: { en: 'Why is the secondary response faster than the primary one?', vi: 'Vì sao đáp ứng lần sau nhanh hơn đáp ứng lần đầu?' },
      options: [{ en: 'Memory cells already recognise the antigen', vi: 'Đã có tế bào nhớ nhận diện kháng nguyên' }, { en: 'The pathogen is weaker', vi: 'Mầm bệnh yếu hơn' }, { en: 'There are no antibodies', vi: 'Không có kháng thể' }],
      answer: 0,
    },
    {
      q: { en: 'A vaccine contains…', vi: 'Vắc xin chứa…' },
      options: [{ en: 'harmless antigens (weakened, killed or parts of the pathogen)', vi: 'kháng nguyên vô hại (mầm bệnh đã làm yếu, bất hoạt hoặc một phần của chúng)' }, { en: 'ready-made antibiotics', vi: 'kháng sinh' }, { en: 'white blood cells', vi: 'bạch cầu' }],
      answer: 0,
    },
    {
      q: { en: 'On a log scale, the secondary antibody peak is about 10× the primary one. This means…', vi: 'Đỉnh kháng thể lần sau cao gấp khoảng 10 lần lần đầu. Điều này có nghĩa…' },
      options: [{ en: 'the body fights the pathogen much more strongly', vi: 'cơ thể chống mầm bệnh mạnh hơn nhiều' }, { en: 'the person is sicker', vi: 'người đó bệnh nặng hơn' }, { en: 'the vaccine failed', vi: 'vắc xin không có tác dụng' }],
      answer: 0,
    },
  ],
};
export default sim;
