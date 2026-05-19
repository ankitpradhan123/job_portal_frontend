interface SpinnerProps {
  size?: number;
  color?: string;
}

export function Spinner({ size = 14, color = 'currentColor' }: SpinnerProps) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        border: `1.5px solid rgba(0,0,0,0.12)`,
        borderTopColor: color,
        animation: 'nv-spin 0.7s linear infinite',
        flexShrink: 0,
      }}
    />
  );
}

export function PageSpinner() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Spinner size={24} color="var(--accent)" />
    </div>
  );
}
