import { load, type Jsonify } from '@/lib/api';
import type { ClassDetail } from '@backend/services/teacher';
import PrintButton from '@/components/teacher/PrintButton';
export const metadata = { title: 'Phiếu mã học sinh' };

export default async function Codes({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { students } = await load<Jsonify<ClassDetail>>(`/teacher/classes/${id}`);
  return (
    <>
      <div className="no-print row"><PrintButton /><span className="muted">Cắt theo đường kẻ, phát mỗi học sinh một phiếu. Giáo viên giữ danh sách đối chiếu nếu cần (không nhập tên vào hệ thống).</span></div>
      <div className="code-cards">
        {students.map((s, i) => (
          <div className="code-card" key={s.id}>
            <div className="cc-top">Vật lí Song ngữ · THPT Mông Dương</div>
            <div className="cc-code">{s.code}</div>
            <div className="cc-help">Vào trang web → <b>Đăng nhập</b> → nhập mã trên. STT: {i + 1}</div>
          </div>
        ))}
      </div>
    </>
  );
}
