/* Khối song ngữ: CSS ẩn/hiện theo html[data-lang]. Nội dung do nhóm tự soạn nên cho phép HTML (sub, sup). */
import type { Bi as BiT } from '@bpl/shared/engine/core';

export function Bi({ t, inline, className = '' }: { t: BiT; inline?: boolean; className?: string }) {
  const cls = `bi ${inline ? 'inline' : ''} ${className}`.trim();
  if (t.en === t.vi) return <span className={cls}><span dangerouslySetInnerHTML={{ __html: t.en }} /></span>;
  return (
    <span className={cls}>
      <span className="l-en" lang="en" dangerouslySetInnerHTML={{ __html: t.en }} />
      <span className="l-vi" lang="vi" dangerouslySetInnerHTML={{ __html: t.vi }} />
    </span>
  );
}
/** Viết tắt: <B en="..." vi="..." /> */
export const B = ({ en, vi, inline = true }: { en: string; vi: string; inline?: boolean }) => <Bi t={{ en, vi }} inline={inline} />;
