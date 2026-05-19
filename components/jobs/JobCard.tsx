'use client';

import Link from 'next/link';
import { CompanyLogo } from '@/components/common/Avatar';
import { formatSalary } from '@/lib/utils/formatSalary';
import { formatRelativeDate } from '@/lib/utils/formatDate';
import type { JobListItem } from '@/lib/types/job';

interface JobCardProps {
  job: JobListItem;
  isSaved?: boolean;
  onSave?: (id: string) => void;
  onUnsave?: (id: string) => void;
  showSaveButton?: boolean;
  dense?: boolean;
}

export function JobCard({
  job,
  isSaved = false,
  onSave,
  onUnsave,
  showSaveButton = true,
  dense = false,
}: JobCardProps) {
  const isNew = new Date(job.posted_at) > new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  return (
    <div
      className="nv-card nv-fade-up"
      style={{
        padding: dense ? '16px 20px' : '22px 24px',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: 18,
        transition: 'border-color .15s, box-shadow .15s',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--line-2)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--sh-2)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--line)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
      }}
    >
      <div style={{ minWidth: 0 }}>
        {/* Company + meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
          <CompanyLogo name={job.company.name} logoUrl={job.company.logo_url} size="sm" />
          <div>
            <Link
              href={`/companies/${job.company.id}`}
              style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 500, textDecoration: 'none' }}
              onClick={(e) => e.stopPropagation()}
            >
              {job.company.name}
            </Link>
            <span style={{ fontSize: 12, color: 'var(--muted-2)', marginLeft: 8 }}>
              {job.company.industry}
            </span>
          </div>
          {isNew && (
            <span className="nv-tag nv-tag-accent" style={{ height: 20, fontSize: 11 }}>
              New
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          href={`/jobs/${job.id}`}
          style={{
            display: 'block',
            fontSize: 19, fontWeight: 600, letterSpacing: '-0.012em',
            marginBottom: 12, color: 'var(--ink)', textDecoration: 'none',
          }}
        >
          {job.title}
        </Link>

        {/* Details row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: 'var(--ink-2)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <MapPinIcon />
            {job.location}
            {job.location_type && (
              <span style={{ color: 'var(--muted)', marginLeft: 2 }}>
                · {locationLabel(job.location_type)}
              </span>
            )}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BriefcaseIcon />
            {employmentLabel(job.employment_type)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <SalaryIcon />
            {formatSalary(job.salary_min, job.salary_max)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
            <ClockIcon />
            {formatRelativeDate(job.posted_at)}
          </span>
        </div>

        {/* Experience level tag */}
        {!dense && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
            <span className="nv-tag nv-tag-outline">{experienceLabel(job.experience_level)}</span>
          </div>
        )}
      </div>

      {/* Right: save button */}
      {showSaveButton && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isSaved) onUnsave?.(job.id);
              else onSave?.(job.id);
            }}
            className="nv-btn nv-btn-sm nv-btn-ghost"
            style={{
              height: 36, width: 36, padding: 0,
              border: '1px solid var(--line)', borderRadius: 10,
              color: isSaved ? 'var(--accent)' : 'var(--muted)',
            }}
            aria-label={isSaved ? 'Unsave' : 'Save'}
          >
            {isSaved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
          </button>
        </div>
      )}
    </div>
  );
}

function locationLabel(v: string) {
  return { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' }[v] ?? v;
}
function employmentLabel(v: string) {
  return { full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract', internship: 'Internship' }[v] ?? v;
}
function experienceLabel(v: string) {
  return { entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead', executive: 'Executive' }[v] ?? v;
}

function Ico(path: React.ReactNode) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {path}
    </svg>
  );
}
const MapPinIcon = () => Ico(<><path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/></>);
const BriefcaseIcon = () => Ico(<><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></>);
const SalaryIcon = () => Ico(<><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>);
const ClockIcon = () => Ico(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
const BookmarkIcon = () => Ico(<path d="M6 4h12v17l-6-4-6 4V4Z"/>);
const BookmarkFilledIcon = () => Ico(<path d="M6 4h12v17l-6-4-6 4V4Z" fill="currentColor"/>);
