/* /api/reviews: phiếu thẩm định của giáo viên / chuyên gia. */
import { Router } from 'express';
import { z } from 'zod';
import { REVIEW_CRITERIA } from '@bpl/shared/content/surveys';
import { simById } from '@bpl/shared/sims';
import { db } from '../lib/db';
import { HttpError, validate } from '../lib/http';
import { requireStaff } from '../middleware/auth';
import { allReviews, myReviews } from '../services/review';
import { publicUser } from '../services/teacher';

export const reviewRoutes = Router();
const anyStaff = requireStaff(['ADMIN', 'TEACHER', 'REVIEWER']);

/** Phiếu của chính người đang đăng nhập (kèm thông tin người đó để hiện lời chào). */
reviewRoutes.get('/mine', anyStaff, async (_req, res) => {
  res.json({ user: publicUser(res.locals.user), reviews: await myReviews(res.locals.user.id) });
});

/** Tổng hợp mọi phiếu: chỉ giáo viên / quản trị. */
reviewRoutes.get('/', requireStaff(), async (_req, res) => {
  res.json(await allReviews());
});

reviewRoutes.post('/', anyStaff, async (req, res) => {
  const { target, scores, notes, comment } = validate(req.body, z.object({
    target: z.string(), scores: z.record(z.number().int().min(1).max(5)), notes: z.record(z.string().max(3000)), comment: z.string().max(5000).optional(),
  }));
  if (target !== 'overall' && !simById[target]) throw new HttpError(400, 'Đối tượng thẩm định không hợp lệ');
  const ids = new Set(REVIEW_CRITERIA.map((c) => c.id));
  const clean = Object.fromEntries(Object.entries(scores).filter(([k]) => ids.has(k)));
  if (!Object.keys(clean).length) throw new HttpError(400, 'Thầy/cô chưa chấm tiêu chí nào.');
  const reviewerId = res.locals.user.id;
  await db.expertReview.upsert({
    where: { reviewerId_target: { reviewerId, target } },
    create: { reviewerId, target, scores: clean, notes, comment: comment || null },
    update: { scores: clean, notes, comment: comment || null },
  });
  res.json({ ok: true });
});
