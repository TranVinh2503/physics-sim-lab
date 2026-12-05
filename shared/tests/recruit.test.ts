import { describe, it, expect } from 'vitest';
import { checkRecruit, normPhone, ALL_ITEMS, FREQ, type RecruitPayload } from '../content/recruit';

/** Một phiếu điền đủ mọi câu bắt buộc. */
function full(join: RecruitPayload['join'] = 'no'): RecruitPayload {
  const answers: Record<string, string | string[]> = {};
  for (const it of ALL_ITEMS) {
    if (it.type === 'multi') answers[it.id] = [it.options[0]];
    else if (it.type === 'freq') answers[it.id] = FREQ[2];
    else if (it.type === 'single') answers[it.id] = it.options[0];
  }
  return { answers, join };
}

describe('Phiếu khảo sát + đăng kí thực nghiệm', () => {
  it('phiếu đủ, không tham gia: hợp lệ, không lưu liên hệ', () => {
    const r = checkRecruit({ ...full('no'), contact: { fullName: 'A B', className: '10a1', phone: '0912345678', sessions: [], parentInformed: true } });
    expect(r.errors).toEqual([]);
    expect(r.clean?.contact).toBeUndefined();
  });
  it('thiếu câu bắt buộc → báo lỗi', () => {
    const p = full('no'); delete p.answers.grade;
    expect(checkRecruit(p).errors.join(' ')).toContain('khối lớp');
  });
  it('chọn quá 3 cách hỗ trợ → báo lỗi', () => {
    const p = full('no'); p.answers.want = ['Bài giải mẫu chi tiết', 'Hình vẽ, sơ đồ', 'Video bài giảng', 'Thí nghiệm thật'];
    expect(checkRecruit(p).errors.join(' ')).toContain('tối đa 3');
  });
  it('đồng ý tham gia: bắt buộc họ tên, lớp, SĐT, xác nhận phụ huynh; chuẩn hoá lớp và SĐT', () => {
    const bad = checkRecruit({ ...full('yes'), contact: { fullName: 'An', className: 'abc', phone: '123', sessions: [], parentInformed: false } });
    expect(bad.errors.length).toBe(4);
    const ok = checkRecruit({ ...full('yes'), contact: { fullName: ' Nguyễn  Văn An ', className: '10 a1', phone: '+84 912.345.678', sessions: ['Buổi sáng', 'lạ'], parentInformed: true } });
    expect(ok.errors).toEqual([]);
    expect(ok.clean?.contact).toMatchObject({ fullName: 'Nguyễn Văn An', className: '10A1', phone: '0912345678', sessions: ['Buổi sáng'] });
  });
  it('lựa chọn không có trong danh sách bị bỏ', () => {
    const p = full('no'); p.answers.used = ['SGK, vở ghi', 'gian lận'];
    expect(checkRecruit(p).clean?.answers.used).toEqual(['SGK, vở ghi']);
  });
  it('chuẩn hoá số điện thoại', () => {
    expect(normPhone('091 234 5678')).toBe('0912345678');
    expect(normPhone('84912345678')).toBe('0912345678');
    expect(normPhone('12345')).toBeNull();
  });
});
