/* Ranh giới frontend ↔ backend: frontend chỉ được `import type` từ backend (để có kiểu dữ liệu của API),
   không bao giờ import mã chạy thật, không dùng Prisma. Dữ liệu luôn đi qua HTTP /api. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(join(import.meta.dirname, '..', 'src'));
const valueImports = (f: string) => [...readFileSync(f, 'utf8').matchAll(/^import (?!type )[^;]*?from '([^']+)'/gm)].map((m) => m[1]);

describe('ranh giới frontend', () => {
  it('không import mã chạy của backend, không dùng Prisma', () => {
    for (const f of files) expect(valueImports(f).filter((i) => i.startsWith('@backend/') || i.startsWith('@prisma/')), f).toEqual([]);
  });
  it("component 'use client' không import lib/api (chỉ chạy trên máy chủ)", () => {
    for (const f of files.filter((f) => readFileSync(f, 'utf8').startsWith("'use client'")))
      expect(valueImports(f).filter((i) => i === '@/lib/api'), f).toEqual([]);
  });
});
