/* Thẩm định của giáo viên / chuyên gia. */
import { db } from '../lib/db';

export const myReviews = (reviewerId: string) => db.expertReview.findMany({ where: { reviewerId } });
export type MyReviews = Awaited<ReturnType<typeof myReviews>>;

export const allReviews = () =>
  db.expertReview.findMany({ include: { reviewer: { select: { name: true, subject: true } } }, orderBy: { updatedAt: 'desc' } });
export type AllReviews = Awaited<ReturnType<typeof allReviews>>;
