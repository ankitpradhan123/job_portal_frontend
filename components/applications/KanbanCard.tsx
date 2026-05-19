'use client';

import { Draggable } from '@hello-pangea/dnd';
import { CompanyLogo } from '@/components/common/Avatar';
import { formatSalary } from '@/lib/utils/formatSalary';
import { formatRelativeDate } from '@/lib/utils/formatDate';
import type { JobApplication } from '@/lib/types/job';

interface KanbanCardProps {
  app: JobApplication;
  index: number;
  onClick: (app: JobApplication) => void;
}

export function KanbanCard({ app, index, onClick }: KanbanCardProps) {
  const { job } = app;
  const isStale =
    (app.status === 'applied' || app.status === 'interviewing') &&
    new Date(app.applied_at) < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  return (
    <Draggable draggableId={String(app.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(app)}
          className="nv-fade-up"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 12,
            padding: 12,
            cursor: 'pointer',
            boxShadow: snapshot.isDragging ? 'var(--sh-3)' : 'var(--sh-1)',
            transition: 'box-shadow .15s',
            ...provided.draggableProps.style,
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
            <CompanyLogo name={job.company.name} logoUrl={job.company.logo_url} size="sm" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, marginBottom: 1 }}>
                {job.title}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                {job.company.name} · {job.location}
              </div>
            </div>
          </div>

          {app.notes && (
            <div
              style={{
                marginBottom: 10, padding: '7px 9px',
                background: 'var(--surface-2)', borderRadius: 8,
                fontSize: 11, lineHeight: 1.4, color: 'var(--ink-2)',
                borderLeft: '2px solid var(--muted-2)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}
            >
              {app.notes}
            </div>
          )}

          <div
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingTop: 8, borderTop: '1px solid var(--line)',
            }}
          >
            <span style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <ClockIcon />
              {formatRelativeDate(app.applied_at)}
            </span>
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink-2)', fontVariantNumeric: 'tabular-nums' }}>
              {formatSalary(job.salary_min, job.salary_max)}
            </span>
          </div>

          {isStale && (
            <div
              style={{
                marginTop: 8, padding: '6px 9px',
                background: 'var(--warn-soft)', color: 'var(--warn)',
                fontSize: 11, fontWeight: 500, borderRadius: 6,
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}
            >
              <BellIcon />
              No update — nudge them?
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

function Ico(path: React.ReactNode) {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {path}
    </svg>
  );
}
const ClockIcon = () => Ico(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
const BellIcon = () => Ico(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></>);
