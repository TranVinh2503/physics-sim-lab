/* Phiếu khảo sát (Likert 5 mức) và phiếu thẩm định của giáo viên.
   - attitude: hỏi cả trước và sau thực nghiệm (cùng câu hỏi) để so sánh.
   - experience: chỉ hỏi sau thực nghiệm: SUS (System Usability Scale, bản dịch tiếng Việt) + đánh giá sản phẩm + câu hỏi mở. */

export const LIKERT = ['Rất không đồng ý', 'Không đồng ý', 'Trung lập', 'Đồng ý', 'Rất đồng ý'];

export type LikertItem = { id: string; text: string; construct: string; reverse?: boolean };
export type OpenItem = { id: string; text: string };
export type Survey = { id: string; title: string; intro: string; likert: LikertItem[]; open: OpenItem[] };

export const CONSTRUCTS: Record<string, string> = {
  interest: 'Hứng thú với môn Vật lí',
  understanding: 'Tự đánh giá khả năng hiểu bài',
  selfstudy: 'Tự học',
  confidence: 'Tự tin giải bài tập',
  english: 'Tự tin với tiếng Anh Vật lí',
  barrier: 'Rào cản ngôn ngữ (câu đảo chiều)',
  sus: 'Khả năng sử dụng (SUS)',
  product: 'Đánh giá sản phẩm',
};

const attitudeItems: LikertItem[] = [
  { id: 'AT1', construct: 'interest', text: 'Em cảm thấy môn Vật lí thú vị.' },
  { id: 'AT2', construct: 'interest', text: 'Em mong chờ đến giờ học Vật lí.' },
  { id: 'AT3', construct: 'interest', text: 'Em thích tìm hiểu vì sao các hiện tượng tự nhiên xảy ra.' },
  { id: 'AT4', construct: 'understanding', text: 'Em có thể giải thích các hiện tượng Vật lí trong đời sống.' },
  { id: 'AT5', construct: 'understanding', text: 'Em hiểu bản chất của các công thức Vật lí chứ không chỉ học thuộc.' },
  { id: 'AT6', construct: 'selfstudy', text: 'Em chủ động tìm hiểu kiến thức Vật lí ngoài giờ học.' },
  { id: 'AT7', construct: 'selfstudy', text: 'Em có thể tự học một bài Vật lí mới khi có tài liệu phù hợp.' },
  { id: 'AT8', construct: 'confidence', text: 'Em tự tin khi giải các bài tập Vật lí mới.' },
  { id: 'AT9', construct: 'confidence', text: 'Em tự tin dự đoán kết quả của một thí nghiệm Vật lí đơn giản.' },
  { id: 'AT10', construct: 'english', text: 'Em tự tin khi đọc đề bài Vật lí bằng tiếng Anh.' },
  { id: 'AT11', construct: 'english', text: 'Em biết nghĩa của nhiều thuật ngữ Vật lí bằng tiếng Anh.' },
  { id: 'AT12', construct: 'barrier', reverse: true, text: 'Em gặp khó khăn khi tiếp cận tài liệu Vật lí bằng tiếng Anh.' },
];

export const SURVEYS: Record<string, Survey> = {
  'attitude-pre': {
    id: 'attitude-pre', title: 'Khảo sát đầu vào', open: [],
    intro: 'Không có câu trả lời đúng hay sai. Em hãy chọn mức độ đúng nhất với bản thân em lúc này.',
    likert: attitudeItems,
  },
  'attitude-post': {
    id: 'attitude-post', title: 'Khảo sát sau thực nghiệm (phần 1)', open: [],
    intro: 'Các câu hỏi giống phần khảo sát đầu vào. Em hãy trả lời theo cảm nhận hiện tại sau khi học trên hệ thống.',
    likert: attitudeItems,
  },
  experience: {
    id: 'experience', title: 'Khảo sát trải nghiệm hệ thống (phần 2)',
    intro: 'Em hãy đánh giá trang web vừa sử dụng. Câu trả lời giúp nhóm nghiên cứu cải tiến sản phẩm.',
    likert: [
      { id: 'SUS1', construct: 'sus', text: 'Em nghĩ em sẽ muốn sử dụng hệ thống này thường xuyên.' },
      { id: 'SUS2', construct: 'sus', text: 'Em thấy hệ thống phức tạp một cách không cần thiết.' },
      { id: 'SUS3', construct: 'sus', text: 'Em thấy hệ thống dễ sử dụng.' },
      { id: 'SUS4', construct: 'sus', text: 'Em nghĩ em cần người hỗ trợ kĩ thuật mới dùng được hệ thống này.' },
      { id: 'SUS5', construct: 'sus', text: 'Em thấy các chức năng của hệ thống được kết hợp với nhau hợp lí.' },
      { id: 'SUS6', construct: 'sus', text: 'Em thấy hệ thống có quá nhiều điểm không nhất quán.' },
      { id: 'SUS7', construct: 'sus', text: 'Em nghĩ hầu hết mọi người sẽ học cách dùng hệ thống này rất nhanh.' },
      { id: 'SUS8', construct: 'sus', text: 'Em thấy hệ thống rất rườm rà, khó thao tác.' },
      { id: 'SUS9', construct: 'sus', text: 'Em cảm thấy rất tự tin khi sử dụng hệ thống.' },
      { id: 'SUS10', construct: 'sus', text: 'Em cần học nhiều thứ trước khi có thể bắt đầu dùng hệ thống.' },
      { id: 'PR1', construct: 'product', text: 'Mô phỏng giúp em hình dung hiện tượng Vật lí rõ hơn so với chỉ đọc sách.' },
      { id: 'PR2', construct: 'product', text: 'Hoạt động Dự đoán – Quan sát – Giải thích giúp em nhận ra chỗ mình hiểu sai.' },
      { id: 'PR3', construct: 'product', text: 'Chế độ song ngữ giúp em học thêm thuật ngữ tiếng Anh.' },
      { id: 'PR4', construct: 'product', text: 'Nội dung tiếng Anh không làm em khó hiểu bài Vật lí hơn.' },
      { id: 'PR5', construct: 'product', text: 'Chức năng nghe phát âm từ vựng hữu ích với em.' },
      { id: 'PR6', construct: 'product', text: 'Em muốn tiếp tục dùng hệ thống này để tự học các bài khác.' },
    ],
    open: [
      { id: 'O1', text: 'Điều em thích nhất ở hệ thống là gì?' },
      { id: 'O2', text: 'Em gặp khó khăn gì khi sử dụng hệ thống?' },
      { id: 'O3', text: 'Em muốn hệ thống cải tiến hoặc bổ sung điều gì?' },
    ],
  },
};

/* ---------- phiếu thẩm định của giáo viên/chuyên gia ---------- */
export type Criterion = { id: string; text: string; group: 'physics' | 'english' | 'pedagogy' | 'tech' };
export const REVIEW_CRITERIA: Criterion[] = [
  { id: 'C1', group: 'physics', text: 'Tính chính xác của kiến thức Vật lí (khái niệm, công thức, giải thích)' },
  { id: 'C2', group: 'physics', text: 'Tính chính xác của mô phỏng (hiện tượng, số liệu, đồ thị, đơn vị)' },
  { id: 'C3', group: 'physics', text: 'Bám sát chương trình Vật lí 10 (SGK Kết nối tri thức)' },
  { id: 'C4', group: 'english', text: 'Tính chính xác của thuật ngữ và phiên âm tiếng Anh' },
  { id: 'C5', group: 'english', text: 'Chất lượng câu tiếng Anh và bản dịch song ngữ' },
  { id: 'C6', group: 'pedagogy', text: 'Mức độ phù hợp với trình độ học sinh THPT' },
  { id: 'C7', group: 'pedagogy', text: 'Tính trực quan, dễ quan sát của mô phỏng' },
  { id: 'C8', group: 'pedagogy', text: 'Khả năng hỗ trợ giáo viên giảng dạy trên lớp' },
  { id: 'C9', group: 'pedagogy', text: 'Khả năng hỗ trợ học sinh tự học' },
  { id: 'C10', group: 'tech', text: 'Khả năng triển khai thực tế tại trường (thiết bị, mạng, thao tác)' },
];
export const REVIEW_GROUPS = { physics: 'Kiến thức Vật lí', english: 'Tiếng Anh', pedagogy: 'Sư phạm', tech: 'Kĩ thuật – triển khai' };
export const REVIEW_SCALE = ['1 – Không đạt', '2 – Cần sửa nhiều', '3 – Đạt, cần sửa', '4 – Tốt', '5 – Rất tốt'];
