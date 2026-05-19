'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { JobSearchBar } from '@/components/jobs/JobSearchBar';
import { JobCard } from '@/components/jobs/JobCard';
import { useTrendingJobs } from '@/lib/hooks/useJobs';
import { useSavedJobIds, useSaveJob, useUnsaveJob } from '@/lib/hooks/useSavedJobs';

const QUICK_FILTERS = [
  { label: 'Remote', href: '/jobs?location_type=remote' },
  { label: 'Full-time', href: '/jobs?employment_type=full_time' },
  { label: 'Internship', href: '/jobs?employment_type=internship' },
  { label: 'Senior', href: '/jobs?experience_level=senior' },
];

export default function HomePage() {
  const router = useRouter();
  const { data: trending = [], isLoading } = useTrendingJobs(10);
  const savedIds = useSavedJobIds();
  const { mutate: save } = useSaveJob();
  const { mutate: unsave } = useUnsaveJob();

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 32px 80px' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <span className="nv-eyebrow">Discover</span>
        <h1
          className="nv-display"
          style={{ fontSize: 64, lineHeight: 1.0, letterSpacing: '-0.045em', margin: '14px 0 20px' }}
        >
          Find your next role.
        </h1>
        <p style={{ fontSize: 18, color: 'var(--muted)', margin: '0 0 36px', letterSpacing: '-0.005em' }}>
          Hyper-personal job recommendations across India's top companies.
        </p>

        {/* Search */}
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <JobSearchBar
            size="lg"
            onSearch={(q) => router.push(`/jobs?q=${encodeURIComponent(q)}`)}
          />
        </div>

        {/* Quick filter chips */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 20 }}>
          {QUICK_FILTERS.map((f) => (
            <Link key={f.label} href={f.href} className="nv-chip" style={{ textDecoration: 'none' }}>
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Trending jobs */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <span className="nv-eyebrow">Trending</span>
            <h2
              className="nv-display"
              style={{ fontSize: 32, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '6px 0 0' }}
            >
              Latest openings
            </h2>
          </div>
          <Link href="/jobs" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div
            style={{
              display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8,
            }}
            className="nv-scroll"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {trending.slice(0, 6).map((job) => (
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

function SkeletonCard() {
  return (
    <div
      className="nv-card"
      style={{ padding: '22px 24px', minWidth: 340, height: 160 }}
    >
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--surface-3)' }} />
        <div>
          <div style={{ width: 120, height: 12, borderRadius: 4, background: 'var(--surface-3)', marginBottom: 6 }} />
          <div style={{ width: 80, height: 10, borderRadius: 4, background: 'var(--surface-3)' }} />
        </div>
      </div>
      <div style={{ width: '80%', height: 18, borderRadius: 4, background: 'var(--surface-3)', marginBottom: 12 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ width: 70, height: 12, borderRadius: 4, background: 'var(--surface-3)' }} />
        <div style={{ width: 50, height: 12, borderRadius: 4, background: 'var(--surface-3)' }} />
        <div style={{ width: 60, height: 12, borderRadius: 4, background: 'var(--surface-3)' }} />
      </div>
    </div>
  );
}
