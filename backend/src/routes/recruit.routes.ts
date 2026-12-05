/* Phiếu khảo sát + đăng kí thực nghiệm.
   POST /api/khao-sat              : công khai (gửi link cho học sinh), có chống gửi tràn và ô bẫy chống máy tự điền.
   GET  /api/teacher/recruits      : giáo viên xem tổng hợp + danh sách đăng kí.
   GET  /api/teacher/recruits.csv  : tải danh sách (?kind=contacts | answers). */
import { Router, type RequestHandler } from 'express';
import { ALL_ITEMS, FREQ, TOPICS, checkRecruit, type RecruitPayload } from '@bpl/shared/content/recruit';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';
import { requireStaff } from '../middleware/auth';

/* ---------- chống gửi tràn: tối đa 150 phiếu / 10 phút / địa chỉ IP (cả khối dùng chung mạng trường vẫn đủ) ---------- */
const WINDOW = 10 * 60 * 1000, LIMIT = 150;
const hits = new Map<string, number[]>();
export const rateLimit: RequestHandler = (req, _res, next) => {
  const ip = req.ip || 'x', now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (list.length >= LIMIT) return next(new HttpError(429, 'Gửi quá nhiều phiếu từ cùng một mạng. Em thử lại sau ít phút.'));
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  next();
};

export const recruitPublic = Router();
recruitPublic.post('/khao-sat', rateLimit, async (req, res) => {
  const body = (req.body || {}) as RecruitPayload & { website?: string };
  if (body.website) { res.json({ ok: true }); return; } // ô bẫy: người thật không thấy ô này
  const { errors, clean } = checkRecruit(body);
  if (!clean) throw new HttpError(400, errors.join(' '));
  const c = clean.contact;
  await db.recruitResponse.create({
    data: {
      answers: clean.answers, join: clean.join,
      fullName: c?.fullName, className: c?.className, phone: c?.phone, email: c?.email,
      sessions: c?.sessions || [], parentInformed: c?.parentInformed || false,
    },
  });
  res.json({ ok: true });
});

/* ---------- giáo viên ---------- */
export const recruitTeacher = Router();
recruitTeacher.use(requireStaff());

async function summary() {
  const rows = await db.recruitResponse.findMany({ orderBy: { createdAt: 'asc' } });
  const count = (vals: (string | undefined)[], opts: string[]) => opts.map((o) => ({ option: o, n: vals.filter((v) => v === o).length }));
  const items = ALL_ITEMS.map((it) => {
    const vals = rows.map((r) => (r.answers as Record<string, string | string[]>)[it.id]);
    if (it.type === 'text') return { id: it.id, type: it.type, q: it.q, texts: vals.filter((v): v is string => typeof v === 'string' && !!v) };
    if (it.type === 'multi') return { id: it.id, type: it.type, q: it.q, counts: it.options.map((o) => ({ option: o, n: vals.filter((v) => Array.isArray(v) && v.includes(o)).length })) };
    return { id: it.id, type: it.type, q: it.q, counts: count(vals as string[], it.type === 'freq' ? FREQ : it.options) };
  });
  const joined = rows.filter((r) => r.join !== 'no');
  /* trùng số điện thoại: giữ phiếu mới nhất, đánh dấu các phiếu cũ */
  const latest = new Map<string, string>();
  joined.forEach((r) => r.phone && latest.set(r.phone, r.id));
  const contacts = joined.map((r) => ({
    id: r.id, createdAt: r.createdAt, join: r.join, fullName: r.fullName, className: r.className, phone: r.phone, email: r.email,
    sessions: r.sessions, studied: (r.answers as Record<string, string[]>).studied || [], device: (r.answers as Record<string, string[]>).device || [],
    duplicate: !!r.phone && latest.get(r.phone) !== r.id,
  }));
  const byClass: Record<string, { yes: number; maybe: number }> = {};
  contacts.filter((c) => !c.duplicate).forEach((c) => { const k = c.className || '?'; (byClass[k] ||= { yes: 0, maybe: 0 })[c.join as 'yes' | 'maybe']++; });
  /* gợi ý chọn bài: số em đã học / thấy khó / muốn luyện tập theo từng nội dung */
  const has = (r: (typeof rows)[number], key: string, t: string) => ((r.answers as Record<string, string[]>)[key] || []).includes(t);
  const topics = TOPICS.map((t) => ({
    topic: t,
    studied: rows.filter((r) => has(r, 'studied', t)).length,
    hardest: rows.filter((r) => has(r, 'hardest', t)).length,
    practice: rows.filter((r) => has(r, 'practice', t)).length,
  })).sort((a, b) => b.hardest + b.practice - (a.hardest + a.practice) || b.studied - a.studied);
  /* đề xuất 10 bài: ưu tiên nội dung ≥ 70% học sinh đã học, xếp theo (thấy khó + muốn luyện tập); thiếu thì bù theo số em đã học */
  const PICK = 10, enough = (t: (typeof topics)[number]) => rows.length > 0 && t.studied / rows.length >= 0.7;
  const picked = [...topics.filter(enough), ...topics.filter((t) => !enough(t)).sort((a, b) => b.studied - a.studied)].slice(0, PICK).map((t) => t.topic);
  const topicsOut = topics.map((t) => ({ ...t, recommended: picked.includes(t.topic), learnedByMost: enough(t) }));
  return {
    total: rows.length, topics: topicsOut,
    join: { yes: rows.filter((r) => r.join === 'yes').length, maybe: rows.filter((r) => r.join === 'maybe').length, no: rows.filter((r) => r.join === 'no').length },
    byClass, items, contacts,
  };
}
export type RecruitSummary = Awaited<ReturnType<typeof summary>>;

recruitTeacher.get('/recruits', async (_req, res) => { res.json(await summary()); });

const csvCell = (v: unknown) => { const s = Array.isArray(v) ? v.join('; ') : v == null ? '' : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
recruitTeacher.get('/recruits.csv', async (req, res) => {
  const kind = String(req.query.kind || 'contacts');
  const rows = await db.recruitResponse.findMany({ orderBy: { createdAt: 'asc' } });
  let head: string[], body: unknown[][];
  if (kind === 'answers') {
    /* câu trả lời khảo sát, KHÔNG kèm họ tên / SĐT (dùng cho phân tích, báo cáo) */
    head = ['stt', 'thoi_gian', 'tham_gia', ...ALL_ITEMS.map((i) => i.id)];
    body = rows.map((r, i) => [i + 1, r.createdAt.toISOString(), r.join, ...ALL_ITEMS.map((it) => (r.answers as Record<string, unknown>)[it.id])]);
  } else {
    head = ['stt', 'thoi_gian', 'tham_gia', 'ho_ten', 'lop', 'sdt', 'email', 'buoi_co_the', 'da_hoc', 'thiet_bi', 'da_bao_phu_huynh'];
    body = rows.filter((r) => r.join !== 'no').map((r, i) => [i + 1, r.createdAt.toISOString(), r.join, r.fullName, r.className, r.phone ? `'${r.phone}` : '', r.email, r.sessions,
      (r.answers as Record<string, unknown>).studied, (r.answers as Record<string, unknown>).device, r.parentInformed ? 'có' : 'không']);
  }
  const csv = '﻿' + [head, ...body].map((r) => r.map(csvCell).join(',')).join('\r\n');
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="khao-sat-${kind === 'answers' ? 'cau-tra-loi' : 'dang-ki'}.csv"`, 'Cache-Control': 'no-store' });
  res.send(csv);
});

/** Xoá toàn bộ thông tin liên hệ (sau khi kết thúc thực nghiệm). Câu trả lời khảo sát ẩn danh được giữ lại. */
recruitTeacher.post('/recruits/erase-contacts', async (_req, res) => {
  const r = await db.recruitResponse.updateMany({ data: { fullName: null, phone: null, email: null } });
  res.json({ ok: true, erased: r.count });
});
