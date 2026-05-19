'use client';

import { Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CompanyCard } from '@/components/companies/CompanyCard';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSpinner } from '@/components/common/Spinner';
import { Pagination } from '@/components/common/Pagination';
import { useCompanies } from '@/lib/hooks/useCompanies';

const PAGE_SIZE = 20;

function CompaniesContent() {
  const router = useRouter();
  const params = useSearchParams();

  const q = params.get('q') ?? undefined;
  const page = Number(params.get('page') ?? 1);

  const { data, isLoading } = useCompanies({ q, page });
  const companies = data?.results ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  const buildUrl = useCallback((newQ: string | undefined, newPage: number) => {
    const p = new URLSearchParams();
    if (newQ) p.set('q', newQ);
    if (newPage > 1) p.set('page', String(newPage));
    const qs = p.toString();
    return `/companies${qs ? `?${qs}` : ''}`;
  }, []);

  const handleSearch = (val: string) => {
    router.replace(buildUrl(val || undefined, 1));
  };

  const goToPage = (p: number) => {
    router.replace(buildUrl(q, p));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) return <PageSpinner />;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 32px 64px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <span className="nv-eyebrow">Directory</span>
          <h1 className="nv-display" style={{ fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '8px 0 6px' }}>
            Companies
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
            {total > 0
              ? <><strong style={{ color: 'var(--ink-2)' }}>{from}–{to}</strong> of <strong style={{ color: 'var(--ink-2)' }}>{total}</strong> companies</>
              : 'No companies found'}
          </p>
        </div>

        <div style={{ position: 'relative', width: 280 }}>
          <SearchIcon />
          <input
            className="nv-input"
            placeholder="Search companies…"
            defaultValue={q ?? ''}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ paddingLeft: 38, height: 38 }}
          />
        </div>
      </div>

      {companies.length === 0 ? (
        <EmptyState
          title="No companies found"
          body={q ? `No results for "${q}"` : 'No companies available right now.'}
        />
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 16,
            }}
          >
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>

          <Pagination current={page} total={totalPages} onChange={goToPage} />
        </>
      )}
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <CompaniesContent />
    </Suspense>
  );
}

function SearchIcon() {
  return (
    <svg
      width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }}
    >
      <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
    </svg>
  );
}
