interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

const COLORS = [
  '#1f5d3e', '#2563eb', '#7c3aed', '#db2777', '#ea580c',
  '#059669', '#0284c7', '#9333ea', '#e11d48', '#d97706',
];

function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function Avatar({ name, imageUrl, size = 'md' }: AvatarProps) {
  const cls = size === 'sm' ? 'nv-logo nv-logo-sm' : size === 'lg' ? 'nv-logo nv-logo-lg' : 'nv-logo';

  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name}
        className={cls}
        style={{ objectFit: 'cover' }}
      />
    );
  }

  return (
    <span
      className={cls}
      style={{ background: `linear-gradient(135deg, #1f5d3e, #2a8259)` }}
    >
      {initials(name)}
    </span>
  );
}

const LOCAL_LOGOS: Record<string, string> = {
  swiggy: '/logos/swiggy.png',
  phonepe: '/logos/phonepe.png',
  flipkart: '/logos/flipkart.png',
  zomato: '/logos/zomato.webp',
};

function localLogo(name: string): string | undefined {
  return LOCAL_LOGOS[name.toLowerCase().replace(/\s+/g, '')];
}

export function CompanyLogo({
  name,
  logoUrl,
  size = 'md',
}: {
  name: string;
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cls = size === 'sm' ? 'nv-logo nv-logo-sm' : size === 'lg' ? 'nv-logo nv-logo-lg' : 'nv-logo';
  const initials2 = name.length > 6
    ? name.split(/(?=[A-Z])/).map((w) => w[0]).join('').slice(0, 2)
    : name[0];

  const src = logoUrl || localLogo(name);

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={name} className={cls} style={{ objectFit: 'contain', background: '#fff' }} />
    );
  }

  return (
    <span className={cls} style={{ background: colorFor(name) }}>
      {initials2.toUpperCase()}
    </span>
  );
}
