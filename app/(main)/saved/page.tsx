'use client';

import { useState } from 'react';
import Link from 'next/link';
import { JobCard } from '@/components/jobs/JobCard';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSpinner } from '@/components/common/Spinner';
import { useSavedJobs, useUnsaveJob } from '@/lib/hooks/useSavedJobs';
import { formatSalary } from '@/lib/utils/formatSalary';

type View = 'all' | 'recent' | 'older';

export default function SavedPage() {
  const { data: savedJobs = [], isLoading } = useSavedJobs();
  const { mutate: unsave } = useUnsaveJob();
  const [view, setView] = useState<View>('all');

  const jobs = savedJobs.map((s) => s.job);

  const filtered = jobs.filter((j) => {
    const daysAgo = (Date.now() - new Date(j.posted_at).getTime()) / (1000 * 60 * 60 * 24);
    if (view === 'recent') return daysAgo <= 7;
    if (view === 'older') return daysAgo > 7;
    return true;
  });

  if (isLoading) return <PageSpinner />;

  const avgSalary = jobs.length > 0
    ? Math.round(jobs.reduce((a, j) => a + (((j.salary_min ?? 0) + (j.salary_max ?? 0)) / 2), 0) / jobs.length)
    : 0;

  const topCompany = (() => {
    if (!jobs.length) return '—';
    const counts: Record<string, number> = {};
    jobs.forEach((j) => { counts[j.company.id] = (counts[j.company.id] ?? 0) + 1; });
    const topId = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    return jobs.find((j) => j.company.id === topId)?.company.name ?? '—';
  })();

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 64px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <span className="nv-eyebrow">Bookmarks</span>
          <h1 className="nv-display" style={{ fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '8px 0 6px' }}>
            Saved jobs
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
            <strong style={{ color: 'var(--ink-2)' }}>{jobs.length}</strong> roles you came back to.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--surface-2)', borderRadius: 10 }}>
          {([
            { id: 'all', label: 'All', count: jobs.length },
            { id: 'recent', label: 'Recent', count: jobs.filter((j) => (Date.now() - new Date(j.posted_at).getTime()) / 86400000 <= 7).length },
            { id: 'older', label: 'Older', count: jobs.filter((j) => (Date.now() - new Date(j.posted_at).getTime()) / 86400000 > 7).length },
          ] as const).map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              style={{
                height: 30, padding: '0 12px', border: 0, borderRadius: 8,
                background: view === v.id ? 'var(--surface)' : 'transparent',
                color: view === v.id ? 'var(--ink)' : 'var(--muted)',
                fontWeight: 500, fontSize: 12, cursor: 'pointer',
                boxShadow: view === v.id ? 'var(--sh-1)' : 'none',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              {v.label}
              <span style={{ color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>{v.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Insights */}
      {jobs.length > 0 && (
        <div
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14,
            padding: 18, background: 'var(--surface)', border: '1px solid var(--line)',
            borderRadius: 16, marginBottom: 24,
          }}
        >
          <Insight k="Saved" v={String(jobs.length)} sub="this period" />
          <Insight k="Avg. salary" v={avgSalary ? formatSalary(avgSalary) : '—'} sub="across saved" />
          <Insight k="Top company" v={topCompany} sub="by save count" />
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          title={jobs.length === 0 ? 'No saved jobs yet' : 'Nothing in this view'}
          body={jobs.length === 0 ? 'Tap the bookmark on any job to keep it here for later.' : 'Switch tabs or save a few more roles.'}
          cta={
            <Link href="/jobs" className="nv-btn nv-btn-sm nv-btn-accent">
              Browse jobs →
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={true}
              onUnsave={(id) => unsave(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Insight({ k, v, sub }: { k: string; v: string; sub: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {k}
      </div>
      <div className="nv-display" style={{ fontSize: 28, lineHeight: 1.1, letterSpacing: '-0.015em', margin: '4px 0' }}>
        {v}
      </div>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{sub}</div>
    </div>
  );
}
