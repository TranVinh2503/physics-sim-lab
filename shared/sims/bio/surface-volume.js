/* Kích thước tế bào và tỉ lệ S/V (Bài 7 – Tế bào nhân sơ): thí nghiệm khối thạch.
   Khối thạch cạnh a có chất chỉ thị phenolphthalein, ngâm trong dung dịch NaOH: chất kiềm khuếch tán vào từ mọi mặt,
   phần đã ngấm chuyển màu hồng. Độ sâu ngấm d = k·√t (khuếch tán), nên khối càng nhỏ (S/V = 6/a càng lớn) càng nhanh ngấm hết. */
import { draw as D, num, pick, n } from '../../engine/core';

const K = 0.1; // cm/√phút: độ sâu khuếch tán sau t phút là 0,1·√t cm (mô hình minh hoạ)
const SPEED = 5; // 1 giây chạy = 5 phút thí nghiệm
const depth = (t) => K * Math.sqrt(t);
/** Phần thể tích đã ngấm khi chất khuếch tán vào sâu d từ mọi mặt. */
export const soaked = (a, d) => 1 - Math.pow(Math.max(a - 2 * d, 0) / a, 3);
export const fullTime = (a) => Math.pow(a / 2 / K, 2);

const sim = {
  id: 'surface-volume',
  subject: 'biology',
  grade: 10,
  topic: 'bio-cell',
  thumbT: 3,
  title: { en: 'Cell size: surface area to volume ratio', vi: 'Kích thước tế bào và tỉ lệ diện tích/thể tích' },
  summary: {
    en: 'Soak agar cubes of different sizes in a coloured solution. Why do small cubes – and small cells – exchange substances so much faster?',
    vi: 'Ngâm các khối thạch có kích thước khác nhau vào dung dịch. Vì sao khối nhỏ (và tế bào nhỏ) trao đổi chất nhanh hơn nhiều?',
  },
  controls: [
    { type: 'slider', key: 'a', label: { en: 'Cube edge a', vi: 'Cạnh khối thạch a' }, min: 0.5, max: 3, step: 0.5, value: 1, unit: 'cm', reset: true },
  ],
  hint: { en: 'Try a = 1 cm, then a = 2 cm and a = 3 cm. Compare the time needed to colour the whole cube.', vi: 'Thử a = 1 cm, rồi 2 cm và 3 cm. So sánh thời gian để cả khối đổi màu.' },

  init(p) { return { t: 0, a: p.a }; },
  step(s, dt) { if (soaked(s.a, depth(s.t)) < 1) s.t += dt * SPEED; },
  done: (s) => soaked(s.a, depth(s.t)) >= 1,

  draw(ctx, W, H, s, p) {
    D.bg(ctx, W, H, '#f6faf7');
    const a = p.a, d = Math.min(depth(s.t), a / 2), f = soaked(a, d);
    // mặt cắt ngang của khối (cắt đôi sau khi ngâm)
    const box = Math.min(W * 0.42, H - 110), scale = box / 3.2, side = a * scale, cx = 30 + box / 2, cy = 60 + box / 2;
    D.text(ctx, pick({ en: 'Cross-section of the cube', vi: 'Mặt cắt khối thạch' }), cx, 34, { align: 'center', weight: 700, color: '#2f4f3a' });
    ctx.fillStyle = '#e94f8a'; ctx.fillRect(cx - side / 2, cy - side / 2, side, side);
    const core = Math.max(a - 2 * d, 0) * scale;
    ctx.fillStyle = '#fbf6e4'; ctx.fillRect(cx - core / 2, cy - core / 2, core, core);
    ctx.strokeStyle = '#8a5a7a'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - side / 2, cy - side / 2, side, side);
    D.text(ctx, `a = ${n(a, 1)} cm`, cx, cy + side / 2 + 16, { align: 'center', weight: 700 });
    D.text(ctx, pick({ en: 'pink: substance has diffused in', vi: 'màu hồng: chất đã ngấm vào' }), 30, H - 40, { size: 11, color: '#b23a6c' });
    D.text(ctx, pick({ en: 'pale: not reached yet', vi: 'màu nhạt: chưa ngấm tới' }), 30, H - 22, { size: 11, color: '#8a7a40' });
    // thanh tiến độ
    const bx = cx + box / 2 + 30, bw = Math.max(80, W - bx - 30);
    D.text(ctx, pick({ en: 'Volume reached', vi: 'Thể tích đã ngấm' }), bx, 40, { weight: 700, size: 12 });
    ctx.fillStyle = '#e8edf2'; ctx.fillRect(bx, 52, bw, 14);
    ctx.fillStyle = '#e94f8a'; ctx.fillRect(bx, 52, bw * f, 14);
    D.text(ctx, `${n(f * 100, 0)} %  ·  t = ${n(s.t, 0)} ${pick({ en: 'min', vi: 'phút' })}`, bx, 80, { size: 12, color: '#4b5470' });
    // đồ thị S/V theo cạnh
    if (bw > 150) {
      const pts = []; for (let x = 0.5; x <= 3.001; x += 0.05) pts.push([x, 6 / x]);
      D.plot(ctx, bx + 40, 130, bw - 52, H - 210, {
        xMax: 3, yMax: 12, xLabel: 'a (cm)', yLabel: 'S/V (1/cm)', title: 'S/V = 6/a',
        series: [{ pts, color: '#2f7bc8', width: 2.4 }], marker: [a, 6 / a],
      });
    }
  },

  readouts: (s, p) => [
    { label: { en: 'Surface area S = 6a²', vi: 'Diện tích bề mặt S = 6a²' }, value: 6 * p.a * p.a, unit: 'cm²', d: 1 },
    { label: { en: 'Volume V = a³', vi: 'Thể tích V = a³' }, value: Math.pow(p.a, 3), unit: 'cm³', d: 2 },
    { label: { en: 'Ratio S/V', vi: 'Tỉ lệ S/V' }, value: 6 / p.a, unit: '1/cm', d: 1 },
    { label: { en: 'Volume reached', vi: 'Thể tích đã ngấm' }, value: soaked(p.a, depth(s.t)) * 100, unit: '%', d: 0 },
  ],

  describe(s, p) {
    const f = soaked(p.a, depth(s.t)), T = fullTime(p.a);
    if (f >= 1) return {
      en: `The whole ${num(p.a, 1, 'en')} cm cube has turned pink after about ${num(T, 0, 'en')} min. S/V = ${num(6 / p.a, 1, 'en')}: the smaller the cube, the larger S/V and the faster it fills.`,
      vi: `Cả khối cạnh ${num(p.a, 1, 'vi')} cm đã chuyển hồng sau khoảng ${num(T, 0, 'vi')} phút. S/V = ${num(6 / p.a, 1, 'vi')}: khối càng nhỏ thì S/V càng lớn và ngấm hết càng nhanh.`,
    };
    return {
      en: `The solution diffuses in from all six faces. After ${num(s.t, 0, 'en')} min, ${num(f * 100, 0, 'en')} % of the cube is reached; the centre is reached last.`,
      vi: `Dung dịch khuếch tán vào từ cả sáu mặt. Sau ${num(s.t, 0, 'vi')} phút, ${num(f * 100, 0, 'vi')} % thể tích khối đã ngấm; phần giữa khối ngấm sau cùng.`,
    };
  },

  ideas: [
    { en: 'A cell exchanges substances with its surroundings through its surface (the cell membrane).', vi: 'Tế bào trao đổi chất với môi trường qua bề mặt (màng tế bào).' },
    { en: 'For a cube of edge a: S = 6a², V = a³, so S/V = 6/a. When a doubles, S/V halves.', vi: 'Khối lập phương cạnh a: S = 6a², V = a³ nên S/V = 6/a. Cạnh tăng gấp đôi thì S/V giảm một nửa.' },
    { en: 'Small cells have a large S/V, so substances reach every part of the cell quickly.', vi: 'Tế bào nhỏ có tỉ lệ S/V lớn nên các chất đi đến mọi phần của tế bào nhanh.' },
    { en: 'Prokaryotic cells are very small (about 1–5 µm), so they exchange substances and divide quickly.', vi: 'Tế bào nhân sơ có kích thước rất nhỏ (khoảng 1–5 µm) nên trao đổi chất và sinh sản nhanh.' },
  ],
  vocab: [
    { en: 'surface area', ipa: '/ˈsɜː.fɪs ˌeə.ri.ə/', vi: 'diện tích bề mặt', ex: { en: 'A small cell has a large surface area for its volume.', vi: 'Tế bào nhỏ có diện tích bề mặt lớn so với thể tích.' } },
    { en: 'volume', ipa: '/ˈvɒl.juːm/', vi: 'thể tích', ex: { en: 'Volume grows faster than surface area.', vi: 'Thể tích tăng nhanh hơn diện tích bề mặt.' } },
    { en: 'ratio', ipa: '/ˈreɪ.ʃi.əʊ/', vi: 'tỉ lệ', ex: { en: 'The surface-to-volume ratio is 6/a.', vi: 'Tỉ lệ diện tích/thể tích bằng 6/a.' } },
    { en: 'diffusion', ipa: '/dɪˈfjuː.ʒən/', vi: 'sự khuếch tán', ex: { en: 'Oxygen enters the cell by diffusion.', vi: 'Oxygen vào tế bào bằng khuếch tán.' } },
    { en: 'prokaryotic cell', ipa: '/prəʊˌkær.iˈɒt.ɪk sel/', vi: 'tế bào nhân sơ', ex: { en: 'Bacteria are prokaryotic cells.', vi: 'Vi khuẩn là tế bào nhân sơ.' } },
    { en: 'cell membrane', ipa: '/ˈsel ˌmem.breɪn/', vi: 'màng tế bào', ex: { en: 'Substances pass through the cell membrane.', vi: 'Các chất đi qua màng tế bào.' } },
  ],
  quiz: [
    {
      q: { en: 'A cube has edge 2 cm. Its S/V ratio is…', vi: 'Khối lập phương cạnh 2 cm có tỉ lệ S/V bằng…' },
      options: [{ en: '3 (1/cm)', vi: '3 (1/cm)' }, { en: '6 (1/cm)', vi: '6 (1/cm)' }, { en: '1.5 (1/cm)', vi: '1,5 (1/cm)' }],
      answer: 0, explain: { en: 'S = 24 cm², V = 8 cm³, S/V = 3.', vi: 'S = 24 cm², V = 8 cm³, S/V = 3.' },
    },
    {
      q: { en: 'Why are most cells very small?', vi: 'Vì sao phần lớn tế bào có kích thước rất nhỏ?' },
      options: [{ en: 'To have a large S/V for fast exchange of substances', vi: 'Để có tỉ lệ S/V lớn, trao đổi chất nhanh' }, { en: 'Because they have little water', vi: 'Vì chứa ít nước' }, { en: 'To have a small surface area', vi: 'Để có diện tích bề mặt nhỏ' }],
      answer: 0, explain: { en: 'A large S/V lets substances enter and leave quickly.', vi: 'Tỉ lệ S/V lớn giúp các chất đi vào, đi ra tế bào nhanh.' },
    },
    {
      q: { en: 'If the edge of a cube is tripled, S/V becomes…', vi: 'Nếu cạnh khối tăng gấp 3 thì tỉ lệ S/V…' },
      options: [{ en: '3 times larger', vi: 'tăng 3 lần' }, { en: '3 times smaller', vi: 'giảm 3 lần' }, { en: 'unchanged', vi: 'không đổi' }],
      answer: 1, explain: { en: 'S/V = 6/a.', vi: 'S/V = 6/a.' },
    },
  ],
};
export default sim;
