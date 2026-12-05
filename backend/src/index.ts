/* Điểm khởi động máy chủ backend. */
import { createApp } from './app';
import { config } from './config';

createApp().listen(config.port, () => {
  console.log(`Backend đang chạy: http://localhost:${config.port}/api/health`);
});
