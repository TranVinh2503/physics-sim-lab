/* Cấu hình đọc từ biến môi trường (file backend/.env khi chạy trên máy). */
const secret = process.env.AUTH_SECRET || '';
if (secret.length < 32) throw new Error('AUTH_SECRET phải dài ít nhất 32 ký tự (xem backend/.env.example)');

export const config = {
  port: Number(process.env.PORT || 4000),
  authSecret: new TextEncoder().encode(secret),
  /** Cookie chỉ gửi qua HTTPS khi chạy production, trừ khi INSECURE_COOKIE=1 (mạng LAN chỉ có http). */
  secureCookie: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIE !== '1',
};
