/* Khung chương trình Vật lí 10, 11, 12 – bộ sách Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam).
   Mỗi bài gắn với mô phỏng tương ứng (nếu bài có nội dung mô phỏng được).
   Lớp 11, 12 và KHTN 9: tên bài cần giáo viên đối chiếu lại với SGK đang dùng ở trường. */
import type { Bi } from '../engine/core';
import { bioGrades } from './biology';

export type Lesson = { no: number; title: Bi; sims: string[]; kind?: 'theory' | 'practice' | 'exercise' };
export type Chapter = { no: string; title: Bi; lessons: Lesson[] };

export const grade10: Chapter[] = [
  {
    no: 'I', title: { en: 'Introduction', vi: 'Mở đầu' },
    lessons: [
      { no: 1, title: { en: 'Getting to know physics', vi: 'Làm quen với vật lí' }, sims: [], kind: 'theory' },
      { no: 2, title: { en: 'Safety rules in physics', vi: 'Các quy tắc an toàn trong phòng thực hành vật lí' }, sims: [], kind: 'theory' },
      { no: 3, title: { en: 'Measurement errors', vi: 'Thực hành tính sai số trong phép đo. Ghi kết quả đo' }, sims: ['measurement'], kind: 'practice' },
    ],
  },
  {
    no: 'II', title: { en: 'Kinematics', vi: 'Động học' },
    lessons: [
      { no: 4, title: { en: 'Displacement and distance', vi: 'Độ dịch chuyển và quãng đường đi được' }, sims: ['displacement'] },
      { no: 5, title: { en: 'Speed and velocity', vi: 'Tốc độ và vận tốc' }, sims: ['velocity'] },
      { no: 6, title: { en: 'Practical: measuring speed', vi: 'Thực hành: Đo tốc độ của vật chuyển động' }, sims: ['measurement'], kind: 'practice' },
      { no: 7, title: { en: 'Displacement–time graphs', vi: 'Đồ thị độ dịch chuyển – thời gian' }, sims: ['motion-graph'] },
      { no: 8, title: { en: 'Changing motion. Acceleration', vi: 'Chuyển động biến đổi. Gia tốc' }, sims: ['uniform-accel'] },
      { no: 9, title: { en: 'Uniformly accelerated motion', vi: 'Chuyển động thẳng biến đổi đều' }, sims: ['uniform-accel'] },
      { no: 10, title: { en: 'Free fall', vi: 'Sự rơi tự do' }, sims: ['free-fall'] },
      { no: 11, title: { en: 'Practical: measuring g', vi: 'Thực hành: Đo gia tốc rơi tự do' }, sims: ['free-fall', 'measurement'], kind: 'practice' },
      { no: 12, title: { en: 'Projectile motion', vi: 'Chuyển động ném' }, sims: ['projectile'] },
    ],
  },
  {
    no: 'III', title: { en: 'Dynamics', vi: 'Động lực học' },
    lessons: [
      { no: 13, title: { en: 'Adding and resolving forces. Equilibrium', vi: 'Tổng hợp và phân tích lực. Cân bằng lực' }, sims: ['forces'] },
      { no: 14, title: { en: "Newton's first law", vi: 'Định luật 1 Newton' }, sims: ['inertia'] },
      { no: 15, title: { en: "Newton's second law", vi: 'Định luật 2 Newton' }, sims: ['newton2'] },
      { no: 16, title: { en: "Newton's third law", vi: 'Định luật 3 Newton' }, sims: ['newton3'] },
      { no: 17, title: { en: 'Weight and tension', vi: 'Trọng lực và lực căng' }, sims: ['tension'] },
      { no: 18, title: { en: 'Friction', vi: 'Lực ma sát' }, sims: ['friction'] },
      { no: 19, title: { en: 'Drag and lift', vi: 'Lực cản và lực nâng' }, sims: ['drag'] },
      { no: 20, title: { en: 'Solving dynamics problems', vi: 'Một số ví dụ về cách giải các bài toán thuộc phần động lực học' }, sims: ['newton2', 'friction'], kind: 'theory' },
      { no: 21, title: { en: 'Moment of a force. Equilibrium of a rigid body', vi: 'Moment lực. Cân bằng của vật rắn' }, sims: ['torque'] },
      { no: 22, title: { en: 'Practical: adding forces', vi: 'Thực hành: Tổng hợp lực' }, sims: ['forces'], kind: 'practice' },
    ],
  },
  {
    no: 'IV', title: { en: 'Energy, work and power', vi: 'Năng lượng, công, công suất' },
    lessons: [
      { no: 23, title: { en: 'Energy. Mechanical work', vi: 'Năng lượng. Công cơ học' }, sims: ['work-power'] },
      { no: 24, title: { en: 'Power', vi: 'Công suất' }, sims: ['work-power'] },
      { no: 25, title: { en: 'Kinetic and potential energy', vi: 'Động năng, thế năng' }, sims: ['energy'] },
      { no: 26, title: { en: 'Mechanical energy and its conservation', vi: 'Cơ năng và định luật bảo toàn cơ năng' }, sims: ['energy'] },
      { no: 27, title: { en: 'Efficiency', vi: 'Hiệu suất' }, sims: ['energy'] },
    ],
  },
  {
    no: 'V', title: { en: 'Momentum', vi: 'Động lượng' },
    lessons: [
      { no: 28, title: { en: 'Momentum', vi: 'Động lượng' }, sims: ['collision'] },
      { no: 29, title: { en: 'Conservation of momentum', vi: 'Định luật bảo toàn động lượng' }, sims: ['collision', 'newton3'] },
      { no: 30, title: { en: 'Practical: momentum in collisions', vi: 'Thực hành: Xác định động lượng của vật trước và sau va chạm' }, sims: ['collision'], kind: 'practice' },
    ],
  },
  {
    no: 'VI', title: { en: 'Circular motion', vi: 'Chuyển động tròn' },
    lessons: [
      { no: 31, title: { en: 'Kinematics of uniform circular motion', vi: 'Động học của chuyển động tròn đều' }, sims: ['circular'] },
      { no: 32, title: { en: 'Centripetal force and acceleration', vi: 'Lực hướng tâm và gia tốc hướng tâm' }, sims: ['circular'] },
    ],
  },
  {
    no: 'VII', title: { en: 'Deformation of solids. Liquid pressure', vi: 'Biến dạng của vật rắn. Áp suất chất lỏng' },
    lessons: [
      { no: 33, title: { en: 'Deformation of solids', vi: 'Biến dạng của vật rắn' }, sims: ['spring'] },
      { no: 34, title: { en: 'Density. Liquid pressure', vi: 'Khối lượng riêng. Áp suất chất lỏng' }, sims: ['pressure'] },
    ],
  },
];

const L = (no: number, vi: string, en: string, sims: string[] = [], kind?: Lesson['kind']): Lesson => ({ no, title: { vi, en }, sims, ...(kind ? { kind } : {}) });

export const grade11: Chapter[] = [
  {
    no: 'I', title: { en: 'Oscillations', vi: 'Dao động' },
    lessons: [
      L(1, 'Dao động điều hoà', 'Simple harmonic motion', ['pendulum']),
      L(2, 'Mô tả dao động điều hoà', 'Describing simple harmonic motion', ['pendulum']),
      L(3, 'Vận tốc, gia tốc trong dao động điều hoà', 'Velocity and acceleration in SHM', ['pendulum']),
      L(4, 'Bài tập về dao động điều hoà', 'Problems on SHM', [], 'exercise'),
      L(5, 'Động năng. Thế năng. Sự chuyển hoá năng lượng trong dao động điều hoà', 'Energy in simple harmonic motion', ['pendulum']),
      L(6, 'Dao động tắt dần. Dao động cưỡng bức. Hiện tượng cộng hưởng', 'Damped and forced oscillations. Resonance', ['pendulum']),
      L(7, 'Bài tập về sự chuyển hoá năng lượng trong dao động điều hoà', 'Problems on energy in SHM', [], 'exercise'),
    ],
  },
  {
    no: 'II', title: { en: 'Waves', vi: 'Sóng' },
    lessons: [
      L(8, 'Mô tả sóng', 'Describing waves', ['waves']),
      L(9, 'Sóng ngang. Sóng dọc. Sự truyền năng lượng của sóng cơ', 'Transverse and longitudinal waves. Energy transfer', ['waves']),
      L(10, 'Thực hành: Đo tần số của sóng âm', 'Practical: measuring the frequency of sound', [], 'practice'),
      L(11, 'Sóng điện từ', 'Electromagnetic waves', [], 'theory'),
      L(12, 'Giao thoa sóng', 'Interference of waves'),
      L(13, 'Sóng dừng', 'Standing waves'),
      L(14, 'Bài tập về sóng', 'Problems on waves', ['waves'], 'exercise'),
      L(15, 'Thực hành: Đo tốc độ truyền âm', 'Practical: measuring the speed of sound', [], 'practice'),
    ],
  },
  {
    no: 'III', title: { en: 'Electric field', vi: 'Điện trường' },
    lessons: [
      L(16, 'Lực tương tác giữa hai điện tích', 'Force between two charges'),
      L(17, 'Khái niệm điện trường', 'The electric field'),
      L(18, 'Điện trường đều', 'Uniform electric field'),
      L(19, 'Thế năng điện', 'Electric potential energy'),
      L(20, 'Điện thế', 'Electric potential'),
      L(21, 'Tụ điện', 'Capacitors'),
    ],
  },
  {
    no: 'IV', title: { en: 'Electric current and circuits', vi: 'Dòng điện, mạch điện' },
    lessons: [
      L(22, 'Cường độ dòng điện', 'Electric current'),
      L(23, 'Điện trở. Định luật Ohm', "Resistance. Ohm's law", ['ohm']),
      L(24, 'Nguồn điện', 'Sources of emf', ['ohm']),
      L(25, 'Năng lượng và công suất điện', 'Electrical energy and power', ['ohm']),
      L(26, 'Thực hành: Đo suất điện động và điện trở trong của pin điện hoá', 'Practical: measuring the emf and internal resistance of a cell', ['ohm'], 'practice'),
    ],
  },
];

export const grade12: Chapter[] = [
  {
    no: 'I', title: { en: 'Thermal physics', vi: 'Vật lí nhiệt' },
    lessons: [
      L(1, 'Cấu trúc của chất. Sự chuyển thể', 'Structure of matter. Changes of state'),
      L(2, 'Nội năng. Định luật I của nhiệt động lực học', 'Internal energy. First law of thermodynamics'),
      L(3, 'Nhiệt độ. Thang nhiệt độ – nhiệt kế', 'Temperature. Scales and thermometers'),
      L(4, 'Nhiệt dung riêng', 'Specific heat capacity'),
      L(5, 'Nhiệt nóng chảy riêng', 'Specific latent heat of fusion'),
      L(6, 'Nhiệt hoá hơi riêng', 'Specific latent heat of vaporisation'),
      L(7, 'Bài tập về vật lí nhiệt', 'Problems on thermal physics', [], 'exercise'),
    ],
  },
  {
    no: 'II', title: { en: 'Ideal gases', vi: 'Khí lí tưởng' },
    lessons: [
      L(8, 'Mô hình động học phân tử chất khí', 'Kinetic model of gases', ['gas']),
      L(9, 'Định luật Boyle', "Boyle's law", ['gas']),
      L(10, 'Định luật Charles', "Charles's law", ['gas']),
      L(11, 'Phương trình trạng thái của khí lí tưởng', 'Ideal gas equation', ['gas']),
      L(12, 'Áp suất khí theo mô hình động học phân tử. Quan hệ giữa động năng phân tử và nhiệt độ', 'Gas pressure in the kinetic model. Molecular kinetic energy and temperature', ['gas']),
      L(13, 'Bài tập về khí lí tưởng', 'Problems on ideal gases', [], 'exercise'),
    ],
  },
  {
    no: 'III', title: { en: 'Magnetic field', vi: 'Từ trường' },
    lessons: [
      L(14, 'Từ trường', 'Magnetic field'),
      L(15, 'Lực từ tác dụng lên dây dẫn mang dòng điện. Cảm ứng từ', 'Magnetic force on a current. Magnetic flux density'),
      L(16, 'Từ thông. Hiện tượng cảm ứng điện từ', 'Magnetic flux. Electromagnetic induction'),
      L(17, 'Máy phát điện xoay chiều', 'AC generators'),
      L(18, 'Ứng dụng hiện tượng cảm ứng điện từ', 'Applications of electromagnetic induction'),
      L(19, 'Điện từ trường. Mô hình sóng điện từ', 'Electromagnetic field. Model of EM waves'),
      L(20, 'Bài tập về từ trường', 'Problems on magnetic fields', [], 'exercise'),
    ],
  },
  {
    no: 'IV', title: { en: 'Nuclear physics', vi: 'Vật lí hạt nhân' },
    lessons: [
      L(21, 'Cấu trúc hạt nhân', 'Structure of the nucleus'),
      L(22, 'Phản ứng hạt nhân và năng lượng liên kết', 'Nuclear reactions and binding energy'),
      L(23, 'Hiện tượng phóng xạ', 'Radioactivity'),
      L(24, 'Công nghiệp hạt nhân', 'Nuclear industry', [], 'theory'),
      L(25, 'Bài tập về vật lí hạt nhân', 'Problems on nuclear physics', [], 'exercise'),
    ],
  },
];

/** Ôn tập kiến thức nền từ KHTN 9 (Kết nối tri thức) dùng cho các bài quang học ở THPT. */
export const grade9: Chapter[] = [
  {
    no: 'II', title: { en: 'Light', vi: 'Ánh sáng' },
    lessons: [
      L(5, 'Khúc xạ ánh sáng', 'Refraction of light', ['refraction']),
      L(6, 'Phản xạ toàn phần', 'Total internal reflection', ['refraction']),
    ],
  },
];

export type Grade = { grade: number; label: Bi; book: Bi; chapters: Chapter[] };
export const grades: Grade[] = [
  { grade: 10, label: { en: 'Grade 10', vi: 'Lớp 10' }, book: { en: 'Physics 10 · Ket noi tri thuc', vi: 'Vật lí 10 · Kết nối tri thức' }, chapters: grade10 },
  { grade: 11, label: { en: 'Grade 11', vi: 'Lớp 11' }, book: { en: 'Physics 11 · Ket noi tri thuc', vi: 'Vật lí 11 · Kết nối tri thức' }, chapters: grade11 },
  { grade: 12, label: { en: 'Grade 12', vi: 'Lớp 12' }, book: { en: 'Physics 12 · Ket noi tri thuc', vi: 'Vật lí 12 · Kết nối tri thức' }, chapters: grade12 },
  { grade: 9, label: { en: 'Review: Science 9', vi: 'Ôn tập KHTN 9' }, book: { en: 'Natural Science 9 · Ket noi tri thuc', vi: 'Khoa học tự nhiên 9 · Kết nối tri thức' }, chapters: grade9 },
];

/** Các bài trong SGK (mọi khối, mọi môn) có dùng mô phỏng này. */
export const lessonsOf = (simId: string) =>
  [...grades, ...bioGrades].flatMap((g) => g.chapters.flatMap((c) => c.lessons.filter((l) => l.sims.includes(simId)).map((l) => ({ ...l, chapter: c.no, grade: g.grade }))));
