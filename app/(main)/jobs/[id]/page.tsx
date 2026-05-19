'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CompanyLogo } from '@/components/common/Avatar';
import { PageSpinner } from '@/components/common/Spinner';
import { useJobDetail } from '@/lib/hooks/useJobDetail';
import { useSavedJobIds, useSaveJob, useUnsaveJob } from '@/lib/hooks/useSavedJobs';
import { useApplications, useApplyToJob, useUpdateApplication } from '@/lib/hooks/useApplications';
import { formatSalary } from '@/lib/utils/formatSalary';
import { formatRelativeDate } from '@/lib/utils/formatDate';
import type { ApplicationStatus } from '@/lib/types/job';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'interested',   label: 'Interested' },
  { value: 'applied',      label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offered',      label: 'Offered' },
  { value: 'rejected',     label: 'Rejected' },
];

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: job, isLoading, error } = useJobDetail(id);
  const savedIds = useSavedJobIds();
  const { mutate: save } = useSaveJob();
  const { mutate: unsave } = useUnsaveJob();
  const { data: applications = [] } = useApplications();
  const { mutate: applyMutate } = useApplyToJob();
  const { mutate: updateMutate } = useUpdateApplication();

  const [applyOpen, setApplyOpen] = useState(false);
  const [applyStatus, setApplyStatus] = useState<ApplicationStatus>('interested');
  const [applyNotes, setApplyNotes] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);

  if (isLoading) return <PageSpinner />;
  if (error || !job) {
    return (
      <div style={{ padding: 64, textAlign: 'center', color: 'var(--muted)' }}>
        Job not found.
      </div>
    );
  }

  const isSaved = savedIds.includes(job.id);
  const existingApp = applications.find((a) => a.job.id === job.id);

  const openApply = () => {
    if (existingApp) {
      setApplyStatus(existingApp.status);
      setApplyNotes(existingApp.notes ?? '');
    }
    setApplyOpen(true);
  };

  const submitApply = () => {
    setApplyLoading(true);
    const done = () => { setApplyLoading(false); setApplyOpen(false); };
    if (existingApp) {
      updateMutate({ jobId: job.id, status: applyStatus, notes: applyNotes }, { onSettled: done });
    } else {
      applyMutate({ jobId: job.id, status: applyStatus, notes: applyNotes }, { onSettled: done });
    }
  };

  const locLabel = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' }[job.location_type] ?? job.location_type;
  const empLabel = { full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract', internship: 'Internship' }[job.employment_type] ?? job.employment_type;
  const expLabel = { entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead', executive: 'Executive' }[job.experience_level] ?? job.experience_level;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 32px 64px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted)', marginBottom: 20 }}>
        <Link href="/jobs" style={{ color: 'var(--muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLIcon /> Discover
        </Link>
        <ChevronRIcon />
        <span>{job.company.name}</span>
        <ChevronRIcon />
        <span style={{ color: 'var(--ink-2)' }}>{job.title}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32 }}>
        {/* Left */}
        <div>
          <div className="nv-card" style={{ padding: 28, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 20 }}>
              <CompanyLogo name={job.company.name} logoUrl={job.company.logo_url} size="lg" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 14, color: 'var(--ink-2)', fontWeight: 500 }}>{job.company.name}</span>
                  <span style={{ color: 'var(--muted-2)' }}>·</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>{job.company.industry}</span>
                </div>
                <h1 className="nv-display" style={{ fontSize: 40, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '0 0 12px' }}>
                  {job.title}
                </h1>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="nv-tag">{locLabel}</span>
                  <span className="nv-tag">{empLabel}</span>
                  <span className="nv-tag">{expLabel}</span>
                  {existingApp && (
                    <span className="nv-tag nv-tag-accent">
                      {STATUS_OPTIONS.find((s) => s.value === existingApp.status)?.label}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="nv-divider" style={{ margin: '4px 0 18px' }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              <Stat label="Salary" value={formatSalary(job.salary_min, job.salary_max)} icon="₹" />
              <Stat label="Location" value={job.location} icon="📍" />
              <Stat label="Posted" value={formatRelativeDate(job.posted_at)} icon="🕐" />
              <Stat label="Source" value={job.source_platform ?? 'External'} icon="🔗" />
            </div>
          </div>

          {/* Description */}
          <Section title="About the role">
            <p style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--ink-2)', margin: 0, whiteSpace: 'pre-wrap' }}>
              {job.description}
            </p>
          </Section>

          {/* About company */}
          <Section title={`About ${job.company.name}`}>
            <div style={{ padding: 22, background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 12 }}>
                <CompanyLogo name={job.company.name} logoUrl={job.company.logo_url} size="md" />
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>{job.company.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                    {job.company.industry} · {job.company.size} · HQ {job.company.headquarters}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link href={`/companies/${job.company.id}`} className="nv-btn nv-btn-sm nv-btn-outline">
                  View company page <ExternalIcon />
                </Link>
                {job.company.domain && (
                  <a href={job.company.domain} target="_blank" rel="noopener noreferrer" className="nv-btn nv-btn-sm nv-btn-ghost" style={{ color: 'var(--muted)' }}>
                    Website <ExternalIcon />
                  </a>
                )}
              </div>
            </div>
          </Section>
        </div>

        {/* Right: sticky apply sidebar */}
        <aside style={{ position: 'sticky', top: 80, alignSelf: 'start', display: 'grid', gap: 16 }}>
          <div className="nv-card" style={{ padding: 22 }}>
            <div style={{ display: 'grid', gap: 8, marginBottom: 18 }}>
              {job.source_url ? (
                <a
                  href={job.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nv-btn nv-btn-lg nv-btn-accent"
                  style={{ justifyContent: 'center' }}
                >
                  Apply on {job.company.name} <ExternalIcon />
                </a>
              ) : (
                <button className="nv-btn nv-btn-lg nv-btn-accent" onClick={openApply}>
                  {existingApp ? 'Update application' : 'Track application'}
                </button>
              )}
              <button
                className="nv-btn nv-btn-outline"
                onClick={() => isSaved ? unsave(job.id) : save(job.id)}
                style={{ color: isSaved ? 'var(--accent)' : 'var(--ink-2)' }}
              >
                {isSaved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
                {isSaved ? 'Saved' : 'Save for later'}
              </button>
              <button className="nv-btn nv-btn-ghost" style={{ color: 'var(--muted)', fontSize: 13 }} onClick={openApply}>
                <StackIcon />
                {existingApp ? 'Update in pipeline' : 'Track in pipeline'}
              </button>
            </div>

            <div className="nv-divider" style={{ marginBottom: 14 }} />

            <div style={{ display: 'grid', gap: 8, fontSize: 12, color: 'var(--muted)' }}>
              <Row k="Posted" v={formatRelativeDate(job.posted_at)} />
              {job.expires_at && <Row k="Expires" v={formatRelativeDate(job.expires_at)} />}
              <Row k="Source" v={job.source_platform ?? 'External'} />
            </div>
          </div>
        </aside>
      </div>

      {/* Apply modal */}
      {applyOpen && (
        <div className="nv-backdrop" onClick={() => setApplyOpen(false)}>
          <div className="nv-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="nv-display" style={{ fontSize: 22, letterSpacing: '-0.015em', margin: 0 }}>
                {existingApp ? 'Update application' : 'Track application'}
              </h2>
              <button
                className="nv-btn nv-btn-sm nv-btn-ghost"
                style={{ width: 32, height: 32, padding: 0 }}
                onClick={() => setApplyOpen(false)}
              >
                <XIcon />
              </button>
            </div>

            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 20 }}>
              {job.title} · {job.company.name}
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 6 }}>
                  Status
                </label>
                <select
                  value={applyStatus}
                  onChange={(e) => setApplyStatus(e.target.value as ApplicationStatus)}
                  className="nv-input"
                  style={{ height: 42 }}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 6 }}>
                  Notes <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</span>
                </label>
                <textarea
                  className="nv-textarea"
                  value={applyNotes}
                  onChange={(e) => setApplyNotes(e.target.value)}
                  placeholder="Add notes about this application…"
                />
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                <button className="nv-btn nv-btn-ghost" onClick={() => setApplyOpen(false)}>
                  Cancel
                </button>
                <button
                  className="nv-btn nv-btn-accent"
                  onClick={submitApply}
                  disabled={applyLoading}
                >
                  {applyLoading ? 'Saving…' : existingApp ? 'Update' : 'Track'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: 28 }}>
      <h3 className="nv-display" style={{ fontSize: 22, letterSpacing: '-0.015em', margin: '0 0 14px' }}>{title}</h3>
      {children}
    </section>
  );
}
function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{k}</span><span style={{ color: 'var(--ink-2)' }}>{v}</span>
    </div>
  );
}

function Ico(path: React.ReactNode, p?: React.SVGProps<SVGSVGElement>) {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>{path}</svg>;
}
const ChevronLIcon = () => Ico(<path d="m15 6-6 6 6 6"/>);
const ChevronRIcon = () => Ico(<path d="m9 6 6 6-6 6"/>, { width: 12, height: 12 });
const ExternalIcon = () => Ico(<><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/></>);
const BookmarkIcon = () => Ico(<path d="M6 4h12v17l-6-4-6 4V4Z"/>);
const BookmarkFilledIcon = () => Ico(<path d="M6 4h12v17l-6-4-6 4V4Z" fill="currentColor"/>);
const StackIcon = () => Ico(<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>);
const XIcon = () => Ico(<><path d="m6 6 12 12M18 6 6 18"/></>, { strokeWidth: 1.8 });
