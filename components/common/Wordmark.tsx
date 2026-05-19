interface WordmarkProps {
  size?: number;
}

export function Wordmark({ size = 26 }: WordmarkProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', lineHeight: 1 }}>
      <span className="nv-wordmark" style={{ fontSize: size, lineHeight: 1 }}>
        navyan
      </span>
      <span
        style={{
          display: 'inline-block',
          width: size * 0.16,
          height: size * 0.16,
          background: 'var(--accent)',
          borderRadius: '50%',
          marginLeft: size * 0.06,
          transform: `translateY(-${size * 0.04}px)`,
        }}
      />
    </span>
  );
}
