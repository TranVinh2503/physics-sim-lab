/* Ứng dụng Express: middleware chung + gắn các nhóm route dưới /api. */
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, jsonReplacer } from './lib/http';
import { loadSession } from './middleware/auth';
import { adminRoutes } from './routes/admin.routes';
import { authRoutes } from './routes/auth.routes';
import { recruitPublic, recruitTeacher } from './routes/recruit.routes';
import { reviewRoutes } from './routes/review.routes';
import { studentRoutes } from './routes/student.routes';
import { teacherRoutes } from './routes/teacher.routes';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.set('json replacer', jsonReplacer);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false })); // form HTML của giáo viên
  app.use(cookieParser());
  app.use(loadSession);

  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  app.use('/api/auth', authRoutes);
  app.use('/api/teacher', recruitTeacher);
  app.use('/api/teacher', teacherRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api', recruitPublic);
  app.use('/api', studentRoutes);

  app.use('/api', (_req, res) => { res.status(404).json({ error: 'Không tìm thấy' }); });
  app.use(errorHandler);
  return app;
}
