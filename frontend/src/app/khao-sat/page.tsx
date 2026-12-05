import type { Metadata } from 'next';
import { RECRUIT_INTRO, RECRUIT_TITLE } from '@bpl/shared/content/recruit';
import { RecruitForm } from '@/components/recruit/RecruitForm';

export const metadata: Metadata = { title: RECRUIT_TITLE, description: 'Phiếu khảo sát việc học Vật lí của học sinh Trường THPT Mông Dương.' };

/** Link công khai gửi học sinh: không cần đăng nhập. */
export default function Page() {
  return (
    <main className="wrap rq-page">
      <div className="rq-head">
        <span className="kicker">Trường THPT Mông Dương · Tổ Vật lí</span>
        <h1>{RECRUIT_TITLE}</h1>
        <p>{RECRUIT_INTRO}</p>
        <p className="rq-hint">Các câu có dấu <b className="rq-req">*</b> là bắt buộc.</p>
      </div>
      <RecruitForm />
    </main>
  );
}
