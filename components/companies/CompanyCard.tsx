import Link from 'next/link';
import { CompanyLogo } from '@/components/common/Avatar';
import type { Company } from '@/lib/types/company';

const SIZE_LABELS: Record<string, string> = {
  startup: 'Startup',
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  enterprise: 'Enterprise',
};

export function CompanyCard({ company }: { company: Company }) {
  return (
    <Link
      href={`/companies/${company.id}`}
      className="nv-card nv-fade-up"
      style={{
        padding: 22, display: 'flex', gap: 16, alignItems: 'flex-start',
        textDecoration: 'none', transition: 'border-color .15s, box-shadow .15s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--line-2)';
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'var(--sh-2)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--line)';
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none';
      }}
    >
      <CompanyLogo name={company.name} logoUrl={company.logo_url} size="md" />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: 4 }}>
          {company.name}
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
          {company.industry} · {company.headquarters}
        </div>
        <span className="nv-tag nv-tag-outline">{SIZE_LABELS[company.size] ?? company.size}</span>
      </div>
    </Link>
  );
}
