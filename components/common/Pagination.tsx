interface PaginationProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ current, total, onChange }: PaginationProps) {
  if (total <= 1) return null;
  const pages = buildPageRange(current, total);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, marginTop: 36 }}>
      <button
        className="nv-btn nv-btn-sm nv-btn-outline"
        disabled={current === 1}
        onClick={() => onChange(current - 1)}
        style={{ padding: '0 12px', height: 34 }}
      >
        ← Prev
      </button>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} style={{ padding: '0 6px', color: 'var(--muted)', fontSize: 13 }}>…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p as number)}
            style={{
              width: 34, height: 34, border: '1px solid',
              borderColor: current === p ? 'var(--accent)' : 'var(--line)',
              borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500,
              background: current === p ? 'var(--accent)' : 'transparent',
              color: current === p ? '#fff' : 'var(--ink-2)',
            }}
          >
            {p}
          </button>
        )
      )}

      <button
        className="nv-btn nv-btn-sm nv-btn-outline"
        disabled={current === total}
        onClick={() => onChange(current + 1)}
        style={{ padding: '0 12px', height: 34 }}
      >
        Next →
      </button>
    </div>
  );
}

function buildPageRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  if (current > 3) pages.push('…');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p);
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}
