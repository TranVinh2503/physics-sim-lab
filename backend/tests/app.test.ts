/* Kiểm thử API không cần CSDL: phân quyền, xử lí lỗi, đăng nhập bằng cookie giả mạo bị từ chối. */
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

let server: Server, base = '';
beforeAll(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${(server.address() as { port: number }).port}/api`;
});
afterAll(() => server.close());

const get = (p: string, cookie = '') => fetch(base + p, { headers: { cookie }, redirect: 'manual' });
const post = (p: string, body: unknown) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), redirect: 'manual' });

describe('API backend', () => {
  it('health', async () => {
    expect(await (await get('/health')).json()).toEqual({ ok: true });
  });
  it('chưa đăng nhập: /auth/me trả session null', async () => {
    expect(await (await get('/auth/me')).json()).toEqual({ session: null, user: null });
  });
  it('cookie giả mạo bị bỏ qua', async () => {
    expect((await (await get('/auth/me', 'bpl_session=abc.def.ghi')).json()).session).toBeNull();
  });
  it('trang giáo viên, quản trị, học sinh yêu cầu đăng nhập (401)', async () => {
    for (const p of ['/teacher/classes', '/admin/users', '/reviews', '/study/state', '/tests/pre'])
      expect((await get(p)).status, p).toBe(401);
    expect((await post('/poe', {})).status).toBe(401);
  });
  it('phiếu khảo sát: trang giáo viên cần đăng nhập; phiếu thiếu → 400; ô bẫy → bỏ qua', async () => {
    expect((await get('/teacher/recruits')).status).toBe(401);
    expect((await get('/teacher/recruits.csv')).status).toBe(401);
    const bad = await post('/khao-sat', { answers: {}, join: 'yes' });
    expect(bad.status).toBe(400);
    expect((await bad.json()).error).toContain('Chưa');
    expect(await (await post('/khao-sat', { website: 'spam' })).json()).toEqual({ ok: true });
  });
  it('khách gửi nhật ký: bỏ qua, không lỗi', async () => {
    expect(await (await post('/events', { events: [{ type: 'sim_open' }] })).json()).toEqual({ ok: true, stored: 0 });
  });
  it('JSON hỏng → 400, đường dẫn lạ → 404', async () => {
    const r = await fetch(base + '/auth/student', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
    expect(r.status).toBe(400);
    expect((await get('/khong-co')).status).toBe(404);
  });
  it('dữ liệu sai định dạng → 400 kèm thông báo', async () => {
    const r = await post('/auth/staff', { email: 'khong-phai-email', password: 'x' });
    expect(r.status).toBe(400);
    expect((await r.json()).error).toMatch(/không hợp lệ/);
  });
  it('đăng xuất: xoá cookie và chuyển về trang chủ (đường dẫn tương đối)', async () => {
    const r = await post('/auth/logout', {});
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/');
    expect(r.headers.get('set-cookie')).toMatch(/bpl_session=;/);
  });
});
