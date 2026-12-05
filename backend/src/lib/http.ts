/* Tiện ích HTTP: lỗi có mã trạng thái, kiểm tra dữ liệu bằng zod, đọc form HTML, JSON giữ được NaN. */
import type { ErrorRequestHandler } from 'express';
import type { ZodType } from 'zod';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Kiểm tra body theo schema, sai thì ném lỗi 400. */
export function validate<T>(body: unknown, schema: ZodType<T>): T {
  const r = schema.safeParse(body);
  if (!r.success) throw new HttpError(400, 'Dữ liệu không hợp lệ: ' + r.error.issues.map((i) => i.path.join('.') + ' ' + i.message).join('; '));
  return r.data;
}

/** Đọc form HTML (application/x-www-form-urlencoded). */
export const form = (body: unknown) => {
  const f = (body || {}) as Record<string, string | string[] | undefined>;
  return {
    str: (k: string, d = '') => { const v = f[k]; return String((Array.isArray(v) ? v[0] : v) ?? d); },
    all: (k: string) => [f[k] ?? []].flat().map(String),
  };
};

/** JSON không biểu diễn được NaN/Infinity (thống kê hay có): mã hoá thành { $num: "NaN" }; frontend giải mã lại. */
export const jsonReplacer = (_k: string, v: unknown) =>
  typeof v === 'number' && !isFinite(v) ? { $num: String(v) } : typeof v === 'bigint' ? v.toString() : v;

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => { // eslint-disable-line @typescript-eslint/no-unused-vars
  if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message });
  if (err?.type === 'entity.parse.failed') return void res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
  console.error(err);
  res.status(500).json({ error: 'Lỗi máy chủ' });
};
