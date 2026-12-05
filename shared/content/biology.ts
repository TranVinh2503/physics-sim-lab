/* Khung chương trình Sinh học 10, 11 – bộ sách Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam).
   Tên bài lấy từ mục lục trên mạng; cần giáo viên Sinh học đối chiếu lại với SGK đang dùng ở trường. */
import type { Chapter, Grade } from './curriculum';

const L = (no: number, vi: string, en: string, sims: string[] = [], kind?: 'theory' | 'practice') => ({ no, title: { vi, en }, sims, kind });

export const bioGrade10: Chapter[] = [
  { no: 'MĐ', title: { vi: 'Mở đầu', en: 'Introduction' }, lessons: [
    L(1, 'Giới thiệu khái quát môn Sinh học', 'Introduction to biology', [], 'theory'),
    L(2, 'Phương pháp nghiên cứu và học tập môn Sinh học', 'Methods of studying biology', [], 'theory'),
    L(3, 'Các cấp độ tổ chức của thế giới sống', 'Levels of organisation of life', [], 'theory'),
  ] },
  { no: '1', title: { vi: 'Thành phần hoá học của tế bào', en: 'Chemical composition of the cell' }, lessons: [
    L(4, 'Các nguyên tố hoá học và nước', 'Chemical elements and water', [], 'theory'),
    L(5, 'Các phân tử sinh học', 'Biological molecules', [], 'theory'),
    L(6, 'Thực hành: Nhận biết một số phân tử sinh học', 'Practical: identifying biological molecules', [], 'practice'),
  ] },
  { no: '2', title: { vi: 'Cấu trúc tế bào', en: 'Cell structure' }, lessons: [
    L(7, 'Tế bào nhân sơ', 'Prokaryotic cells', ['surface-volume', 'cell-explorer']),
    L(8, 'Tế bào nhân thực', 'Eukaryotic cells', ['cell-explorer']),
    L(9, 'Thực hành: Quan sát tế bào', 'Practical: observing cells', ['cell-explorer'], 'practice'),
  ] },
  { no: '3', title: { vi: 'Trao đổi chất qua màng và truyền tin tế bào', en: 'Transport across membranes and cell signalling' }, lessons: [
    L(10, 'Trao đổi chất qua màng tế bào', 'Transport across the cell membrane', ['osmosis']),
    L(11, 'Thực hành: Thí nghiệm co và phản co nguyên sinh', 'Practical: plasmolysis and deplasmolysis', ['osmosis'], 'practice'),
    L(12, 'Truyền tin tế bào', 'Cell signalling', [], 'theory'),
  ] },
  { no: '4', title: { vi: 'Chuyển hoá năng lượng trong tế bào', en: 'Energy metabolism in the cell' }, lessons: [
    L(13, 'Khái quát về chuyển hoá vật chất và năng lượng', 'Overview of metabolism', ['enzyme']),
    L(14, 'Phân giải và tổng hợp các chất trong tế bào', 'Breakdown and synthesis in the cell', ['photosynthesis', 'respiration']),
    L(15, 'Thực hành: Ảnh hưởng của một số yếu tố đến hoạt tính của enzyme', 'Practical: factors affecting enzyme activity', ['enzyme'], 'practice'),
  ] },
  { no: '5', title: { vi: 'Chu kì tế bào và phân bào', en: 'Cell cycle and cell division' }, lessons: [
    L(16, 'Chu kì tế bào và nguyên phân', 'The cell cycle and mitosis', ['mitosis']),
    L(17, 'Giảm phân', 'Meiosis', ['meiosis']),
    L(18, 'Thực hành: Làm và quan sát tiêu bản nguyên phân, giảm phân', 'Practical: observing mitosis and meiosis', ['mitosis', 'meiosis'], 'practice'),
    L(19, 'Công nghệ tế bào', 'Cell technology', [], 'theory'),
  ] },
  { no: '6', title: { vi: 'Sinh học vi sinh vật', en: 'Microbiology' }, lessons: [
    L(20, 'Sự đa dạng và phương pháp nghiên cứu vi sinh vật', 'Diversity of microorganisms', [], 'theory'),
    L(21, 'Trao đổi chất, sinh trưởng và sinh sản ở vi sinh vật', 'Metabolism, growth and reproduction of microorganisms', ['microbe-growth', 'respiration']),
    L(22, 'Vai trò và ứng dụng của vi sinh vật', 'Roles and uses of microorganisms', [], 'theory'),
    L(23, 'Thực hành: Một số phương pháp nghiên cứu vi sinh vật, làm sản phẩm lên men', 'Practical: studying microbes, making fermented products', ['respiration'], 'practice'),
  ] },
  { no: '7', title: { vi: 'Virus', en: 'Viruses' }, lessons: [
    L(24, 'Khái quát về virus', 'Introduction to viruses', ['virus']),
    L(25, 'Một số bệnh do virus và thành tựu nghiên cứu ứng dụng virus', 'Viral diseases and uses of viruses', [], 'theory'),
    L(26, 'Thực hành: Điều tra một số bệnh do virus', 'Practical: surveying viral diseases', [], 'practice'),
  ] },
];

export const bioGrade11: Chapter[] = [
  { no: '1', title: { vi: 'Trao đổi chất và chuyển hoá năng lượng ở sinh vật', en: 'Metabolism and energy in organisms' }, lessons: [
    L(1, 'Khái quát về trao đổi chất và chuyển hoá năng lượng', 'Overview of metabolism and energy conversion', [], 'theory'),
    L(2, 'Trao đổi nước và khoáng ở thực vật', 'Water and mineral exchange in plants', ['transpiration', 'osmosis']),
    L(3, 'Thực hành: Trao đổi nước và khoáng ở thực vật', 'Practical: water and minerals in plants', ['transpiration'], 'practice'),
    L(4, 'Quang hợp ở thực vật', 'Photosynthesis in plants', ['photosynthesis']),
    L(5, 'Thực hành: Quang hợp ở thực vật', 'Practical: photosynthesis', ['photosynthesis'], 'practice'),
    L(6, 'Hô hấp ở thực vật', 'Respiration in plants', [], 'theory'),
    L(7, 'Thực hành: Hô hấp ở thực vật', 'Practical: plant respiration', [], 'practice'),
    L(8, 'Dinh dưỡng và tiêu hoá ở động vật', 'Nutrition and digestion in animals', ['enzyme']),
    L(9, 'Hô hấp ở động vật', 'Respiration in animals', ['breathing']),
    L(10, 'Tuần hoàn ở động vật', 'Circulation in animals', ['heart']),
    L(11, 'Thực hành: Một số thí nghiệm về tuần hoàn', 'Practical: circulation experiments', ['heart'], 'practice'),
    L(12, 'Miễn dịch ở người và động vật', 'Immunity in humans and animals', ['immune']),
    L(13, 'Bài tiết và cân bằng nội môi', 'Excretion and homeostasis', ['glucose']),
  ] },
  { no: '2', title: { vi: 'Cảm ứng ở sinh vật', en: 'Responses in organisms' }, lessons: [
    L(14, 'Khái quát về cảm ứng ở sinh vật', 'Overview of responses', [], 'theory'),
    L(15, 'Cảm ứng ở thực vật', 'Responses in plants', ['tropism']),
    L(16, 'Thực hành: Cảm ứng ở thực vật', 'Practical: plant responses', ['tropism'], 'practice'),
    L(17, 'Cảm ứng ở động vật', 'Responses in animals', ['nerve']),
    L(18, 'Tập tính ở động vật', 'Animal behaviour', [], 'theory'),
  ] },
  { no: '3', title: { vi: 'Sinh trưởng và phát triển ở sinh vật', en: 'Growth and development' }, lessons: [
    L(19, 'Khái quát về sinh trưởng và phát triển ở sinh vật', 'Overview of growth and development', [], 'theory'),
    L(20, 'Sinh trưởng và phát triển ở thực vật', 'Growth and development in plants', ['tropism']),
    L(21, 'Thực hành: Bấm ngọn, tỉa cành, xử lí kích thích tố, tính tuổi cây', 'Practical: pruning, hormones, tree age', [], 'practice'),
    L(22, 'Sinh trưởng và phát triển ở động vật', 'Growth and development in animals', [], 'theory'),
    L(23, 'Thực hành: Quan sát biến thái ở động vật', 'Practical: metamorphosis', [], 'practice'),
  ] },
  { no: '4', title: { vi: 'Sinh sản ở sinh vật', en: 'Reproduction' }, lessons: [
    L(24, 'Khái quát về sinh sản ở sinh vật', 'Overview of reproduction', [], 'theory'),
    L(25, 'Sinh sản ở thực vật', 'Reproduction in plants', [], 'theory'),
    L(26, 'Thực hành: Nhân giống vô tính và thụ phấn cho cây', 'Practical: propagation and pollination', [], 'practice'),
    L(27, 'Sinh sản ở động vật', 'Reproduction in animals', [], 'theory'),
  ] },
  { no: '5', title: { vi: 'Mối quan hệ giữa các quá trình sinh lí và ngành nghề liên quan', en: 'Body systems working together; related careers' }, lessons: [
    L(28, 'Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật', 'How physiological processes are linked', ['glucose']),
    L(29, 'Một số ngành nghề liên quan đến sinh học cơ thể', 'Careers in organism biology', [], 'theory'),
  ] },
];

export const bioGrades: Grade[] = [
  { grade: 10, label: { en: 'Grade 10', vi: 'Lớp 10' }, book: { en: 'Biology 10 · Ket noi tri thuc', vi: 'Sinh học 10 · Kết nối tri thức' }, chapters: bioGrade10 },
  { grade: 11, label: { en: 'Grade 11', vi: 'Lớp 11' }, book: { en: 'Biology 11 · Ket noi tri thuc', vi: 'Sinh học 11 · Kết nối tri thức' }, chapters: bioGrade11 },
];
