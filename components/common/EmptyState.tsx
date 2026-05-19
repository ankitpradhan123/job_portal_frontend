import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  body?: string;
  cta?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, body, cta, icon }: EmptyStateProps) {
  return (
    <div
      style={{
        padding: '60px 24px',
        textAlign: 'center',
        border: '1px dashed var(--line-2)',
        borderRadius: 16,
        background: 'var(--surface)',
      }}
    >
      {icon && (
        <div
          style={{
            width: 48, height: 48, margin: '0 auto 14px',
            borderRadius: 12, background: 'var(--surface-2)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--muted)',
          }}
        >
          {icon}
        </div>
      )}
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{title}</div>
      {body && (
        <div
          style={{
            fontSize: 13, color: 'var(--muted)',
            maxWidth: 320, margin: '0 auto 14px',
          }}
        >
          {body}
        </div>
      )}
      {cta}
    </div>
  );
}
