'use client';

import { Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { JobCard } from '@/components/jobs/JobCard';
import { JobFilters } from '@/components/jobs/JobFilters';
import { JobSearchBar } from '@/components/jobs/JobSearchBar';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSpinner } from '@/components/common/Spinner';
import { Pagination } from '@/components/common/Pagination';
import { useJobSearch } from '@/lib/hooks/useJobs';
import { useSavedJobIds, useSaveJob, useUnsaveJob } from '@/lib/hooks/useSavedJobs';
import type { JobFilters as Filters } from '@/lib/types/job';

const PAGE_SIZE = 20;

function JobsContent() {
  const router = useRouter();
  const params = useSearchParams();

  const page = Number(params.get('page') ?? 1);

  const filters: Filters = {
    q: params.get('q') ?? undefined,
    location_type: (params.get('location_type') as Filters['location_type']) ?? undefined,
    employment_type: (params.get('employment_type') as Filters['employment_type']) ?? undefined,
    experience_level: (params.get('experience_level') as Filters['experience_level']) ?? undefined,
    salary_min: params.get('salary_min') ? Number(params.get('salary_min')) : undefined,
    salary_max: params.get('salary_max') ? Number(params.get('salary_max')) : undefined,
    posted_within: params.get('posted_within') ? (Number(params.get('posted_within')) as Filters['posted_within']) : undefined,
    sort: (params.get('sort') as Filters['sort']) ?? undefined,
    page,
  };

  const { data, isLoading } = useJobSearch(filters);
  const jobs = data?.results ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const savedIds = useSavedJobIds();
  const { mutate: save } = useSaveJob();
  const { mutate: unsave } = useUnsaveJob();

  const buildUrl = useCallback(
    (newFilters: Filters) => {
      const p = new URLSearchParams();
      Object.entries(newFilters).forEach(([k, v]) => {
        if (v != null && v !== '') p.set(k, String(v));
      });
      return `/jobs?${p.toString()}`;
    },
    []
  );

  const updateFilters = useCallback(
    (newFilters: Filters) => {
      router.replace(buildUrl({ ...newFilters, page: 1 }));
    },
    [router, buildUrl]
  );

  const goToPage = (p: number) => {
    router.replace(buildUrl({ ...filters, page: p }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 32px 64px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
        <div>
          <span className="nv-eyebrow">Discover</span>
          <h1 className="nv-display" style={{ fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '8px 0 6px' }}>
            {filters.q ? `Results for "${filters.q}"` : 'Latest openings'}
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
            {total > 0
              ? <><strong style={{ color: 'var(--ink-2)' }}>{from}–{to}</strong> of <strong style={{ color: 'var(--ink-2)' }}>{total}</strong> roles</>
              : 'No roles match your filters'}
          </p>
        </div>
        <div style={{ maxWidth: 360, width: '100%' }}>
          <JobSearchBar
            defaultValue={filters.q}
            onSearch={(q) => updateFilters({ ...filters, q })}
          />
        </div>
      </div>

      {/* Filters */}
      <JobFilters filters={filters} onChange={updateFilters} />

      {/* Results */}
      {isLoading ? (
        <PageSpinner />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No roles match these filters"
          body="Try clearing one or two filters or broaden your search."
          cta={
            <button className="nv-btn nv-btn-sm nv-btn-accent" onClick={() => updateFilters({ q: filters.q })}>
              Clear filters
            </button>
          }
        />
      ) : (
        <>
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

          {totalPages > 1 && (
            <Pagination current={page} total={totalPages} onChange={goToPage} />
          )}
        </>
      )}
    </div>
  );
}


export default function JobsPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <JobsContent />
    </Suspense>
  );
}
