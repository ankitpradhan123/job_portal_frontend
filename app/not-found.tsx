import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        background: 'var(--bg)',
      }}
    >
      <span className="nv-mono" style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.06em' }}>
        404
      </span>
      <h1 className="nv-display" style={{ fontSize: 40, letterSpacing: '-0.03em', margin: 0 }}>
        Page not found.
      </h1>
      <p style={{ fontSize: 15, color: 'var(--muted)', margin: 0 }}>
        That page doesn't exist or has moved.
      </p>
      <Link href="/" className="nv-btn nv-btn-accent" style={{ marginTop: 8 }}>
        Back to home
      </Link>
    </div>
  );
}
