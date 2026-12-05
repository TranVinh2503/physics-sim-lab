/* Bộ đề kiểm tra trước – sau (thiết kế thực nghiệm một nhóm, pre-test/post-test).
   Hai đề A và B tương đương: cùng ma trận (chủ đề × mức độ), câu B là biến thể đồng dạng của câu A.
   Phần Vật lí viết bằng tiếng Việt để trình độ tiếng Anh không ảnh hưởng điểm kiến thức.
   Phần tiếng Anh chỉ gồm 15 thuật ngữ mục tiêu xuất hiện trong các mô phỏng thực nghiệm.
   ⚠ Đây là bản nháp do nhóm soạn: cần giáo viên Vật lí và giáo viên tiếng Anh thẩm định trước khi dùng. */

export type Item = {
  id: string;
  section: 'physics' | 'english';
  topic: string;
  level: 'biết' | 'hiểu' | 'vận dụng';
  q: string;
  options: string[];
  answer: number;
};

export const TARGET_TERMS = [
  'gravity', 'acceleration', 'velocity', 'displacement', 'projectile motion', 'trajectory', 'force', 'mass',
  'friction', 'kinetic energy', 'potential energy', 'inertia', 'air resistance', 'free fall', 'mechanical energy',
];

const A: Item[] = [
  // ----- Vật lí -----
  { id: 'A-P1', section: 'physics', topic: 'free-fall', level: 'hiểu', q: 'Trong chân không, thả cùng lúc một hòn bi sắt 200 g và một hòn bi sắt 50 g từ cùng độ cao. Kết luận nào đúng?', options: ['Bi 200 g chạm đất trước', 'Bi 50 g chạm đất trước', 'Hai bi chạm đất cùng lúc', 'Không xác định được nếu không biết độ cao'], answer: 2 },
  { id: 'A-P2', section: 'physics', topic: 'free-fall', level: 'vận dụng', q: 'Một vật rơi tự do từ độ cao 20 m, lấy g = 10 m/s². Thời gian rơi của vật là', options: ['1 s', '2 s', '4 s', '0,5 s'], answer: 1 },
  { id: 'A-P3', section: 'physics', topic: 'projectile', level: 'hiểu', q: 'Ném một vật từ mặt đất với cùng tốc độ ban đầu, bỏ qua sức cản. Ném ở góc 30° và ở góc 60° thì', options: ['góc 60° bay xa hơn', 'góc 30° bay xa hơn', 'hai lần có tầm xa bằng nhau', 'góc 60° bay xa gấp đôi'], answer: 2 },
  { id: 'A-P4', section: 'physics', topic: 'projectile', level: 'hiểu', q: 'Trong chuyển động ném xiên (bỏ qua sức cản), tại điểm cao nhất của quỹ đạo', options: ['vận tốc của vật bằng 0', 'vận tốc theo phương ngang bằng 0', 'vận tốc theo phương thẳng đứng bằng 0', 'gia tốc của vật bằng 0'], answer: 2 },
  { id: 'A-P5', section: 'physics', topic: 'inertia', level: 'hiểu', q: 'Một quả bóng đang lăn trên mặt sàn nằm ngang tuyệt đối nhẵn (không ma sát, bỏ qua sức cản không khí). Để quả bóng tiếp tục lăn đều thì', options: ['cần một lực đẩy không đổi theo hướng chuyển động', 'không cần lực nào cả', 'cần một lực tăng dần', 'cần lực ngược hướng chuyển động'], answer: 1 },
  { id: 'A-P6', section: 'physics', topic: 'inertia', level: 'biết', q: 'Hành khách ngồi trên ô tô đang chạy bị nghiêng sang phải khi xe', options: ['đột ngột tăng tốc', 'đột ngột phanh', 'rẽ sang trái', 'rẽ sang phải'], answer: 2 },
  { id: 'A-P7', section: 'physics', topic: 'friction', level: 'hiểu', q: 'Kéo một khối gỗ trượt trên mặt bàn. Nếu chuyển khối gỗ từ đặt nằm sang đặt đứng (diện tích tiếp xúc giảm một nửa) thì lực ma sát trượt', options: ['giảm một nửa', 'tăng gấp đôi', 'không đổi', 'giảm bốn lần'], answer: 2 },
  { id: 'A-P8', section: 'physics', topic: 'friction', level: 'vận dụng', q: 'Một thùng hàng 20 kg trượt trên sàn có hệ số ma sát trượt 0,25. Lấy g = 10 m/s². Lực ma sát trượt có độ lớn', options: ['5 N', '50 N', '80 N', '200 N'], answer: 1 },
  { id: 'A-P9', section: 'physics', topic: 'energy', level: 'hiểu', q: 'Một vật trượt không ma sát từ đỉnh xuống chân một máng nghiêng. Trong quá trình đó', options: ['động năng tăng, cơ năng tăng', 'thế năng giảm, cơ năng giảm', 'động năng tăng, thế năng giảm, cơ năng không đổi', 'động năng và thế năng đều tăng'], answer: 2 },
  { id: 'A-P10', section: 'physics', topic: 'energy', level: 'vận dụng', q: 'Thả một vật từ độ cao 5 m (bỏ qua sức cản, g = 10 m/s²). Tốc độ của vật ngay trước khi chạm đất là', options: ['5 m/s', '10 m/s', '50 m/s', '100 m/s'], answer: 1 },
  // ----- Tiếng Anh -----
  { id: 'A-E1', section: 'english', topic: 'vocab', level: 'biết', q: 'What does "acceleration" mean?', options: ['Vận tốc', 'Gia tốc', 'Quãng đường', 'Khối lượng'], answer: 1 },
  { id: 'A-E2', section: 'english', topic: 'vocab', level: 'biết', q: 'What does "friction" mean?', options: ['Lực ma sát', 'Lực đàn hồi', 'Trọng lực', 'Lực căng'], answer: 0 },
  { id: 'A-E3', section: 'english', topic: 'vocab', level: 'biết', q: '"Thế năng" in English is…', options: ['kinetic energy', 'mechanical energy', 'potential energy', 'momentum'], answer: 2 },
  { id: 'A-E4', section: 'english', topic: 'vocab', level: 'biết', q: '"Quỹ đạo" in English is…', options: ['trajectory', 'displacement', 'projectile', 'gravity'], answer: 0 },
  { id: 'A-E5', section: 'english', topic: 'context', level: 'hiểu', q: 'Choose the correct word: "In a vacuum, there is no ______, so a feather and a hammer fall together."', options: ['momentum', 'air resistance', 'mass', 'velocity'], answer: 1 },
  { id: 'A-E6', section: 'english', topic: 'context', level: 'hiểu', q: 'Choose the correct word: "When a ball rolls down a smooth track, its ______ energy increases."', options: ['potential', 'kinetic', 'mechanical', 'heat'], answer: 1 },
  { id: 'A-E7', section: 'english', topic: 'reading', level: 'hiểu', q: 'Read: "A ball is thrown vertically upward. Its velocity decreases as it moves up because gravity acts downward on it." Why does the velocity of the ball decrease?', options: ['Because the ball loses mass', 'Because gravity pulls it downward', 'Because there is no force on it', 'Because its momentum increases'], answer: 1 },
  { id: 'A-E8', section: 'english', topic: 'reading', level: 'hiểu', q: 'Read: "Displacement is the change in position of an object. Unlike distance, it has both size and direction." Which statement is TRUE?', options: ['Displacement has no direction', 'Distance and displacement are always equal', 'Displacement has a direction', 'Distance is a vector'], answer: 2 },
];

const B: Item[] = [
  { id: 'B-P1', section: 'physics', topic: 'free-fall', level: 'hiểu', q: 'Trong ống chân không, thả cùng lúc một chiếc lông chim và một đồng xu từ cùng độ cao. Kết luận nào đúng?', options: ['Đồng xu chạm đáy trước', 'Lông chim chạm đáy trước', 'Hai vật chạm đáy cùng lúc', 'Lông chim lơ lửng không rơi'], answer: 2 },
  { id: 'B-P2', section: 'physics', topic: 'free-fall', level: 'vận dụng', q: 'Một vật rơi tự do từ độ cao 45 m, lấy g = 10 m/s². Thời gian rơi của vật là', options: ['2 s', '3 s', '4,5 s', '9 s'], answer: 1 },
  { id: 'B-P3', section: 'physics', topic: 'projectile', level: 'hiểu', q: 'Ném một vật từ mặt đất với cùng tốc độ ban đầu, bỏ qua sức cản. Góc ném nào cho tầm xa lớn nhất?', options: ['30°', '45°', '60°', '75°'], answer: 1 },
  { id: 'B-P4', section: 'physics', topic: 'projectile', level: 'hiểu', q: 'Trong chuyển động ném ngang (bỏ qua sức cản), thành phần vận tốc theo phương ngang', options: ['tăng dần', 'giảm dần', 'không đổi', 'bằng 0 khi chạm đất'], answer: 2 },
  { id: 'B-P5', section: 'physics', topic: 'inertia', level: 'hiểu', q: 'Một tàu vũ trụ ở rất xa các thiên thể (coi như không chịu lực nào) tắt động cơ. Sau đó tàu sẽ', options: ['dừng lại ngay', 'chuyển động chậm dần rồi dừng', 'tiếp tục chuyển động thẳng đều', 'chuyển động nhanh dần'], answer: 2 },
  { id: 'B-P6', section: 'physics', topic: 'inertia', level: 'biết', q: 'Hành khách ngồi trên xe buýt bị chúi người về phía trước khi xe', options: ['đột ngột tăng tốc', 'đột ngột phanh', 'rẽ sang trái', 'chạy thẳng đều'], answer: 1 },
  { id: 'B-P7', section: 'physics', topic: 'friction', level: 'hiểu', q: 'Kéo một viên gạch trượt trên nền. Lực ma sát trượt KHÔNG phụ thuộc vào', options: ['vật liệu của hai mặt tiếp xúc', 'áp lực của viên gạch lên nền', 'diện tích tiếp xúc', 'tình trạng (nhẵn hay nhám) của bề mặt'], answer: 2 },
  { id: 'B-P8', section: 'physics', topic: 'friction', level: 'vận dụng', q: 'Một khối gỗ 5 kg trượt trên sàn có hệ số ma sát trượt 0,4. Lấy g = 10 m/s². Lực ma sát trượt có độ lớn', options: ['2 N', '12,5 N', '20 N', '50 N'], answer: 2 },
  { id: 'B-P9', section: 'physics', topic: 'energy', level: 'hiểu', q: 'Ném một quả bóng thẳng đứng lên trên (bỏ qua sức cản). Trong khi bóng đi lên', options: ['động năng giảm, cơ năng giảm', 'động năng giảm, thế năng tăng, cơ năng không đổi', 'thế năng tăng, cơ năng tăng', 'động năng và thế năng đều giảm'], answer: 1 },
  { id: 'B-P10', section: 'physics', topic: 'energy', level: 'vận dụng', q: 'Thả một vật từ độ cao 20 m (bỏ qua sức cản, g = 10 m/s²). Tốc độ của vật ngay trước khi chạm đất là', options: ['10 m/s', '20 m/s', '200 m/s', '400 m/s'], answer: 1 },
  { id: 'B-E1', section: 'english', topic: 'vocab', level: 'biết', q: 'What does "velocity" mean?', options: ['Vận tốc', 'Gia tốc', 'Độ dịch chuyển', 'Khối lượng'], answer: 0 },
  { id: 'B-E2', section: 'english', topic: 'vocab', level: 'biết', q: 'What does "mass" mean?', options: ['Trọng lượng', 'Khối lượng', 'Lực', 'Áp suất'], answer: 1 },
  { id: 'B-E3', section: 'english', topic: 'vocab', level: 'biết', q: '"Động năng" in English is…', options: ['potential energy', 'kinetic energy', 'mechanical energy', 'force'], answer: 1 },
  { id: 'B-E4', section: 'english', topic: 'vocab', level: 'biết', q: '"Chuyển động ném" in English is…', options: ['free fall', 'projectile motion', 'circular motion', 'trajectory'], answer: 1 },
  { id: 'B-E5', section: 'english', topic: 'context', level: 'hiểu', q: 'Choose the correct word: "A skydiver falls more slowly after opening the parachute because the ______ becomes much larger."', options: ['momentum', 'air resistance', 'mass', 'gravity'], answer: 1 },
  { id: 'B-E6', section: 'english', topic: 'context', level: 'hiểu', q: 'Choose the correct word: "Without friction, the total ______ energy of the ball stays the same."', options: ['kinetic', 'potential', 'mechanical', 'heat'], answer: 2 },
  { id: 'B-E7', section: 'english', topic: 'reading', level: 'hiểu', q: 'Read: "In free fall, only gravity acts on an object, so all objects have the same acceleration." What causes the acceleration in free fall?', options: ['Air resistance', 'Gravity', 'Friction', 'The mass of the object'], answer: 1 },
  { id: 'B-E8', section: 'english', topic: 'reading', level: 'hiểu', q: 'Read: "Friction acts opposite to the motion. It depends on the surfaces and on the normal force." Which statement is TRUE?', options: ['Friction acts in the direction of motion', 'Friction depends on the surfaces', 'Friction does not depend on the normal force', 'Friction makes objects speed up'], answer: 1 },
];

export const FORMS: Record<string, Item[]> = { A, B };
export const PHASES = { PRE: 'Kiểm tra trước (pre-test)', POST: 'Kiểm tra sau (post-test)', DELAYED: 'Kiểm tra ghi nhớ (sau 3–7 ngày)' } as const;

/** Chấm bài: trả về điểm từng phần và vector đúng/sai theo thứ tự câu. */
export function grade(form: string, answers: Record<string, number>) {
  const items = FORMS[form] || [];
  const correct = items.map((it) => (answers[it.id] === it.answer ? 1 : 0) as 0 | 1);
  const sum = (sec: Item['section']) => items.reduce((s, it, i) => s + (it.section === sec ? correct[i] : 0), 0);
  const tot = (sec: Item['section']) => items.filter((it) => it.section === sec).length;
  return { physicsScore: sum('physics'), physicsTotal: tot('physics'), englishScore: sum('english'), englishTotal: tot('english'), correct };
}

/** Xáo thứ tự câu ổn định theo mã học sinh (giảm nhìn bài nhau nhưng mỗi lần mở lại vẫn như cũ). */
export function shuffleFor(seed: string, items: Item[]) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const phys = items.filter((i) => i.section === 'physics'), eng = items.filter((i) => i.section === 'english');
  const sh = (a: Item[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return [...sh(phys), ...sh(eng)];
}
