'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CompanyLogo } from '@/components/common/Avatar';
import { JobCard } from '@/components/jobs/JobCard';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSpinner } from '@/components/common/Spinner';
import { useCompany, useCompanyJobs } from '@/lib/hooks/useCompanies';
import { useSavedJobIds, useSaveJob, useUnsaveJob } from '@/lib/hooks/useSavedJobs';

const SIZE_LABELS: Record<string, string> = {
  startup: 'Startup', small: 'Small', medium: 'Medium', large: 'Large', enterprise: 'Enterprise',
};

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: company, isLoading: loadingCompany } = useCompany(id);
  const { data: jobsData, isLoading: loadingJobs } = useCompanyJobs(id);
  const jobs = jobsData?.results ?? [];
  const savedIds = useSavedJobIds();
  const { mutate: save } = useSaveJob();
  const { mutate: unsave } = useUnsaveJob();

  if (loadingCompany) return <PageSpinner />;
  if (!company) return <div style={{ padding: 64, textAlign: 'center', color: 'var(--muted)' }}>Company not found.</div>;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 32px 64px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted)', marginBottom: 24 }}>
        <Link href="/companies" style={{ color: 'var(--muted)', textDecoration: 'none' }}>← Companies</Link>
        <span>/</span>
        <span style={{ color: 'var(--ink-2)' }}>{company.name}</span>
      </div>

      {/* Company header */}
      <div className="nv-card" style={{ padding: 32, marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <CompanyLogo name={company.name} logoUrl={company.logo_url} size="lg" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
              <h1 className="nv-display" style={{ fontSize: 36, lineHeight: 1.1, letterSpacing: '-0.02em', margin: 0 }}>
                {company.name}
              </h1>
              <span className="nv-tag">{company.industry}</span>
              <span className="nv-tag nv-tag-outline">{SIZE_LABELS[company.size] ?? company.size}</span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>
              HQ: {company.headquarters}
              {company.domain && (
                <>
                  {' · '}
                  <a href={company.domain} target="_blank" rel="noopener noreferrer"
                    style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                    {company.domain.replace(/^https?:\/\//, '')} ↗
                  </a>
                </>
              )}
            </div>
            {company.description && (
              <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-2)', margin: 0 }}>
                {company.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Jobs */}
      <div>
        <h2 className="nv-display" style={{ fontSize: 28, letterSpacing: '-0.015em', margin: '0 0 20px' }}>
          Jobs at {company.name}
          <span style={{ fontSize: 16, fontWeight: 400, color: 'var(--muted)', marginLeft: 10 }}>
            {jobs.length} open
          </span>
        </h2>

        {loadingJobs ? (
          <PageSpinner />
        ) : jobs.length === 0 ? (
          <EmptyState
            title={`No active jobs at ${company.name} right now`}
            body="Check back later or browse other companies."
          />
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.includes(job.id)}
                onSave={(id) => save(id)}
                onUnsave={(id) => unsave(id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
