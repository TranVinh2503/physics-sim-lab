/* Biểu đồ cột ghép Trước/Sau (0–100%). Hai màu đã kiểm tra mù màu (#257de0 / #f47230);
   luôn có chú giải, nhãn số trên cột và tooltip; bảng số liệu đi kèm ở trang gọi. */
type Row = { label: string; pre: number; post: number };
const f = (x: number) => (isFinite(x) ? Math.round(x) + '%' : '—');

export function PrePostChart({ rows, preLabel = 'Trước', postLabel = 'Sau', title }: { rows: Row[]; preLabel?: string; postLabel?: string; title: string }) {
  return (
    <figure className="ppc" aria-label={title}>
      <figcaption><b>{title}</b>
        <span className="ppc-legend"><i className="sw pre" />{preLabel}<i className="sw post" />{postLabel}</span>
      </figcaption>
      <div className="ppc-plot">
        {[0, 25, 50, 75, 100].map((g) => <div key={g} className="ppc-grid" style={{ bottom: g + '%' }}><span>{g}</span></div>)}
        <div className="ppc-groups">
          {rows.map((r) => (
            <div className="ppc-group" key={r.label}>
              <div className="ppc-bars">
                {[['pre', r.pre, preLabel], ['post', r.post, postLabel]].map(([k, v, l]) => (
                  <div key={k as string} className={'ppc-bar ' + k} style={{ height: (isFinite(v as number) ? Math.max(0, v as number) : 0) + '%' }}
                    title={`${r.label} · ${l}: ${f(v as number)}`} tabIndex={0}>
                    <span className="ppc-val">{f(v as number)}</span>
                  </div>
                ))}
              </div>
              <div className="ppc-label">{r.label}</div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
