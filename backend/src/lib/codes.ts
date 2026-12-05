/* Mã học sinh: tiền tố lớp + 4 ký tự dễ đọc (bỏ 0/O, 1/I/L). */
import { randomInt } from 'node:crypto';

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const randomTail = (n = 4) => Array.from({ length: n }, () => ALPHA[randomInt(ALPHA.length)]).join('');
export const classPrefix = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'D').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'HS';
export const normalizeCode = (s: string) => s.trim().toUpperCase().replace(/\s+/g, '');
