/* Công thức toán – lí viết bằng TeX, hiển thị bằng KaTeX (kí hiệu nghiêng, chỉ số, phân số, căn đúng chuẩn). */
import katex from 'katex';

export function Tex({ t, block }: { t: string; block?: boolean }) {
  const html = katex.renderToString(t, { throwOnError: false, strict: false, displayMode: !!block, output: 'html' });
  return <span className={block ? 'tex tex-b' : 'tex'} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Số viết trong công thức: dấu phẩy thập phân (tiếng Việt), nhóm nghìn, số âm trong ngoặc khi thay số. */
export function texNum(x: number, opt: { d?: number; vi?: boolean; paren?: boolean } = {}) {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? '?' : x > 0 ? '\\infty' : '-\\infty';
  const a = Math.abs(x);
  let str = opt.d !== undefined
    ? x.toFixed(opt.d)
    : x.toFixed(a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 || a === 0 ? 2 : 3).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  if (Number(str) === 0) str = str.replace('-', '');
  const neg = str.startsWith('-');
  let [i, f] = str.replace('-', '').split('.');
  if (i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  str = (neg ? '-' : '') + i + (f ? (opt.vi ? '{,}' : '.') + f : '');
  return opt.paren && neg ? `(${str})` : str;
}
