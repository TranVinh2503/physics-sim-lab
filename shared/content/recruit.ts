/* Phiếu khảo sát việc học Vật lí + đăng kí tham gia thực nghiệm (gửi link cho học sinh, không cần đăng nhập).
   - Phần 1–4: thông tin chung, nội dung đã học / thấy khó / muốn luyện tập (để chọn bài thực nghiệm), khó khăn, cách học;
     hỏi trung lập (không dẫn dắt tới kết luận "mô phỏng là cần thiết").
   - Phần 5: em nào đồng ý tham gia thì để lại họ tên, lớp, số điện thoại để giáo viên liên hệ xếp lịch.
   Một nội dung dùng chung cho trang học sinh (frontend) và kiểm tra dữ liệu ở máy chủ (backend). */

export type RecruitItem =
  | { id: string; type: 'single'; q: string; options: string[]; required?: boolean }
  | { id: string; type: 'multi'; q: string; options: string[]; max?: number; required?: boolean }
  | { id: string; type: 'freq'; q: string; required?: boolean }
  | { id: string; type: 'text'; q: string; hint?: string; required?: boolean };

export type RecruitSection = { title: string; intro?: string; items: RecruitItem[] };

/** Thang mức độ thường xuyên cho câu kiểu "freq". */
export const FREQ = ['Không bao giờ', 'Hiếm khi', 'Thỉnh thoảng', 'Thường xuyên', 'Rất thường xuyên'];

/** Các nội dung Vật lí 10 (SGK Kết nối tri thức) đang có mô phỏng trên hệ thống: để học sinh chọn, giúp giáo viên chọn bài thực nghiệm. */
export const TOPICS = [
  'Độ dịch chuyển, tốc độ và vận tốc (Bài 4–5)',
  'Đồ thị chuyển động, gia tốc, chuyển động biến đổi đều (Bài 7–9)',
  'Sự rơi tự do (Bài 10–11)',
  'Chuyển động ném (Bài 12)',
  'Tổng hợp, phân tích lực, cân bằng lực (Bài 13)',
  'Định luật 1 và 3 Newton (Bài 14, 16)',
  'Định luật 2 Newton (Bài 15)',
  'Trọng lực, lực căng, lực cản (Bài 17, 19)',
  'Lực ma sát (Bài 18)',
  'Moment lực, cân bằng của vật rắn (Bài 21)',
  'Công, công suất, năng lượng, cơ năng (Bài 23–27)',
  'Động lượng, va chạm (Bài 28–29)',
  'Chuyển động tròn đều (Bài 31–32)',
  'Biến dạng vật rắn, áp suất chất lỏng (Bài 33–34)',
];

export const RECRUIT_TITLE = 'Khảo sát việc học Vật lí';
export const RECRUIT_INTRO =
  'Phiếu này tìm hiểu việc học Vật lí của em để nhà trường chuẩn bị các hoạt động học tập phù hợp. ' +
  'Không có câu trả lời đúng hay sai, câu trả lời không ảnh hưởng đến điểm số. Phiếu mất khoảng 5 phút.';

export const RECRUIT_SECTIONS: RecruitSection[] = [
  {
    title: 'Phần 1. Thông tin chung',
    items: [
      { id: 'grade', type: 'single', q: 'Em đang học khối lớp nào?', options: ['Lớp 10', 'Lớp 11', 'Lớp 12'], required: true },
    ],
  },
  {
    title: 'Phần 2. Các nội dung Vật lí 10',
    intro: 'Các nội dung dưới đây theo SGK Vật lí 10 – Kết nối tri thức.',
    items: [
      { id: 'studied', type: 'multi', q: 'Em đã học những nội dung nào? (chọn nhiều)', options: [...TOPICS, 'Chưa học nội dung nào trong số này'], required: true },
      { id: 'hardest', type: 'multi', q: 'Những nội dung nào em thấy khó nhất? (chọn tối đa 3)', options: TOPICS, max: 3, required: true },
      { id: 'practice', type: 'multi', q: 'Em muốn được luyện tập thêm ở những nội dung nào? (chọn tối đa 3)', options: TOPICS, max: 3, required: true },
    ],
  },
  {
    title: 'Phần 3. Khó khăn khi học Vật lí',
    intro: 'Khi làm bài tập Vật lí, em gặp những khó khăn sau ở mức độ nào?',
    items: [
      { id: 'd_imagine', type: 'freq', q: 'Hình dung hiện tượng được mô tả bằng lời trong đề bài.', required: true },
      { id: 'd_formula', type: 'freq', q: 'Xác định đại lượng và công thức cần dùng để giải bài.', required: true },
      { id: 'd_predict', type: 'freq', q: 'Dự đoán hiện tượng thay đổi thế nào khi thay đổi một điều kiện của bài toán.', required: true },
      { id: 'd_english', type: 'freq', q: 'Hiểu thuật ngữ hoặc đề bài Vật lí viết bằng tiếng Anh.', required: true },
    ],
  },
  {
    title: 'Phần 4. Cách em học Vật lí',
    items: [
      { id: 'used', type: 'multi', q: 'Trong tháng vừa qua, em đã dùng những cách nào khi học Vật lí? (chọn nhiều)', options: ['SGK, vở ghi', 'Giáo viên giảng bài', 'Hỏi bạn bè', 'Video trên mạng', 'Thí nghiệm thật', 'Mô phỏng tương tác trên máy tính/điện thoại', 'Tài liệu tiếng Anh', 'Cách khác'], required: true },
      { id: 'want', type: 'multi', q: 'Em muốn được hỗ trợ thêm bằng những cách nào? (chọn tối đa 3)', options: ['Bài giải mẫu chi tiết', 'Hình vẽ, sơ đồ', 'Video bài giảng', 'Thí nghiệm thật', 'Mô phỏng có thể tự thay đổi thông số', 'Tài liệu song ngữ Việt – Anh', 'Trao đổi thêm với giáo viên, bạn bè', 'Hiện chưa cần hỗ trợ thêm'], max: 3, required: true },
      { id: 'device', type: 'multi', q: 'Em có thể dùng thiết bị nào để học trên máy? (chọn nhiều)', options: ['Máy tính/laptop riêng', 'Máy tính dùng chung trong gia đình', 'Máy tính bảng', 'Điện thoại', 'Chưa có thiết bị phù hợp'], required: true },
      { id: 'hard', type: 'text', q: 'Hãy kể một tình huống cụ thể khiến em thấy khó hiểu khi học Vật lí.', hint: 'Không bắt buộc' },
    ],
  },
];

/** Phần 5: lời mời và đăng kí tham gia. */
export const JOIN_INTRO =
  'Nhà trường dự kiến tổ chức một đợt học thử trong khoảng 1 tuần (5 buổi, mỗi buổi 45 phút) với hệ thống bài tập Vật lí trên máy tính, ' +
  'gồm một bài kiểm tra đầu vào, ba buổi làm bài tập và một bài kiểm tra cuối đợt (Vật lí và tiếng Anh chuyên ngành Vật lí). ' +
  'Kết quả không tính vào điểm học tập. Em có thể dừng tham gia bất cứ lúc nào.';
export const JOIN_OPTIONS = [
  { value: 'yes', label: 'Có, em muốn tham gia' },
  { value: 'maybe', label: 'Chưa chắc, em muốn được biết thêm' },
  { value: 'no', label: 'Không tham gia' },
] as const;
export type JoinChoice = (typeof JOIN_OPTIONS)[number]['value'];
export const JOIN_SESSIONS = ['Buổi sáng', 'Buổi chiều', 'Ngoài giờ học'];
export const CONTACT_NOTE =
  'Thông tin liên hệ chỉ dùng để giáo viên liên lạc sắp xếp lịch, không công bố, và được xoá sau khi kết thúc đợt thực nghiệm. ' +
  'Em nên báo cho phụ huynh biết trước khi tham gia.';

export type RecruitAnswers = Record<string, string | string[]>;
export type RecruitContact = { fullName: string; className: string; phone: string; email?: string; sessions: string[]; parentInformed: boolean };
export type RecruitPayload = { answers: RecruitAnswers; join: JoinChoice; contact?: RecruitContact };

export const ALL_ITEMS = RECRUIT_SECTIONS.flatMap((s) => s.items);

/** Số điện thoại Việt Nam: 10 chữ số bắt đầu bằng 0 (cho phép dấu cách, chấm, gạch; +84 được đổi về 0). */
export function normPhone(s: string): string | null {
  const d = s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9}$/.test(d) ? d : null;
}
/** Tên lớp dạng 10A1, 10 A1, 10a1 → 10A1. */
export const normClass = (s: string) => s.toUpperCase().replace(/\s+/g, '').slice(0, 12);

/** Kiểm tra một phiếu. Trả về danh sách lỗi (rỗng = hợp lệ) và bản đã làm sạch. */
export function checkRecruit(p: RecruitPayload): { errors: string[]; clean?: RecruitPayload } {
  const errors: string[] = [];
  const answers: RecruitAnswers = {};
  for (const it of ALL_ITEMS) {
    const v = p.answers?.[it.id];
    if (it.type === 'text') {
      const t = typeof v === 'string' ? v.trim().slice(0, 1000) : '';
      if (it.required && !t) errors.push(`Chưa trả lời: ${it.q}`);
      if (t) answers[it.id] = t;
    } else if (it.type === 'multi') {
      const arr = Array.isArray(v) ? [...new Set(v.filter((x) => it.options.includes(x)))] : [];
      if (it.required && !arr.length) errors.push(`Chưa chọn: ${it.q}`);
      if (it.max && arr.length > it.max) errors.push(`Chọn tối đa ${it.max}: ${it.q}`);
      if (arr.length) answers[it.id] = arr;
    } else {
      const opts = it.type === 'freq' ? FREQ : it.options;
      const ok = typeof v === 'string' && opts.includes(v);
      if (it.required && !ok) errors.push(`Chưa chọn: ${it.q}`);
      if (ok) answers[it.id] = v as string;
    }
  }
  const join = JOIN_OPTIONS.some((o) => o.value === p.join) ? p.join : null;
  if (!join) errors.push('Chưa chọn có tham gia thực nghiệm hay không.');
  let contact: RecruitContact | undefined;
  if (join === 'yes' || join === 'maybe') {
    const c = p.contact;
    const fullName = (c?.fullName || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    const className = normClass(c?.className || '');
    const phone = normPhone(c?.phone || '');
    const email = (c?.email || '').trim().slice(0, 120);
    if (fullName.split(' ').length < 2) errors.push('Họ và tên chưa đầy đủ.');
    if (!/^\d{1,2}[A-Z0-9]+$/.test(className)) errors.push('Lớp chưa đúng dạng, ví dụ 10A1.');
    if (!phone) errors.push('Số điện thoại chưa đúng (10 chữ số, bắt đầu bằng 0).');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email chưa đúng.');
    if (!c?.parentInformed) errors.push('Em cần xác nhận đã/sẽ báo cho phụ huynh.');
    const sessions = Array.isArray(c?.sessions) ? c!.sessions.filter((x) => JOIN_SESSIONS.includes(x)) : [];
    contact = { fullName, className, phone: phone || '', email: email || undefined, sessions, parentInformed: !!c?.parentInformed };
  }
  return errors.length ? { errors } : { errors, clean: { answers, join: join!, contact } };
}
