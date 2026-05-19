'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KanbanBoard } from '@/components/applications/KanbanBoard';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSpinner } from '@/components/common/Spinner';
import { useApplications, useUpdateApplication } from '@/lib/hooks/useApplications';
import type { ApplicationStatus, JobApplication } from '@/lib/types/job';

const STATUSES: { id: ApplicationStatus; label: string; color: string }[] = [
  { id: 'interested',   label: 'Interested',   color: 'var(--muted)' },
  { id: 'applied',      label: 'Applied',      color: 'var(--info)' },
  { id: 'interviewing', label: 'Interviewing', color: 'var(--warn)' },
  { id: 'offered',      label: 'Offered',      color: 'var(--success)' },
  { id: 'rejected',     label: 'Rejected',     color: 'var(--danger)' },
];

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'interested',   label: 'Interested' },
  { value: 'applied',      label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offered',      label: 'Offered' },
  { value: 'rejected',     label: 'Rejected' },
];

export default function ApplicationsPage() {
  const { data: applications = [], isLoading } = useApplications();
  const { mutate: updateApp } = useUpdateApplication();
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [editStatus, setEditStatus] = useState<ApplicationStatus>('interested');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleStatusChange = (appId: number, jobId: string, newStatus: ApplicationStatus) => {
    updateApp({ jobId, status: newStatus });
  };

  const openCard = (app: JobApplication) => {
    setSelectedApp(app);
    setEditStatus(app.status);
    setEditNotes(app.notes ?? '');
  };

  const saveCard = () => {
    if (!selectedApp) return;
    setSaving(true);
    updateApp(
      { jobId: selectedApp.job.id, status: editStatus, notes: editNotes },
      { onSettled: () => { setSaving(false); setSelectedApp(null); } }
    );
  };

  const byStatus = STATUSES.reduce<Record<string, JobApplication[]>>((acc, s) => {
    acc[s.id] = applications.filter((a) => a.status === s.id);
    return acc;
  }, {});

  const conversionRate = applications.length
    ? Math.round(((byStatus.offered?.length + byStatus.interviewing?.length) / applications.length) * 100)
    : 0;

  if (isLoading) return <PageSpinner />;

  return (
    <div style={{ padding: '32px 32px 64px', maxWidth: 1400, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28 }}>
        <div>
          <span className="nv-eyebrow">Pipeline</span>
          <h1 className="nv-display" style={{ fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '8px 0 6px' }}>
            Your applications
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
            Drag cards between columns to update status.
          </p>
        </div>
        <Link href="/jobs" className="nv-btn nv-btn-sm nv-btn-accent">
          <PlusIcon /> Track a role
        </Link>
      </div>

      {/* Funnel stats */}
      <div
        style={{
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) auto',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 14, marginBottom: 24, overflow: 'hidden',
        }}
      >
        {STATUSES.map((s, i) => (
          <div
            key={s.id}
            style={{
              padding: '14px 18px',
              borderRight: i < STATUSES.length - 1 ? '1px solid var(--line)' : 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {s.label}
              </span>
            </div>
            <div className="nv-display" style={{ fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.015em' }}>
              {byStatus[s.id]?.length ?? 0}
            </div>
          </div>
        ))}
        <div style={{ padding: '14px 18px', borderLeft: '1px solid var(--line)', background: 'var(--accent-soft)' }}>
          <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>
            Conversion
          </div>
          <div className="nv-display" style={{ fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.015em', color: 'var(--accent)' }}>
            {conversionRate}%
          </div>
        </div>
      </div>

      {/* Board */}
      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          body="Start tracking roles you're interested in."
          cta={<Link href="/jobs" className="nv-btn nv-btn-sm nv-btn-accent">Find jobs →</Link>}
        />
      ) : (
        <KanbanBoard
          applications={applications}
          onStatusChange={handleStatusChange}
          onCardClick={openCard}
        />
      )}

      {/* Slide-over panel */}
      {selectedApp && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.2)' }}
            onClick={() => setSelectedApp(null)}
          />
          <div
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50,
              width: 400, background: 'var(--surface)',
              borderLeft: '1px solid var(--line)', boxShadow: 'var(--sh-3)',
              padding: 28, display: 'flex', flexDirection: 'column', gap: 20,
              overflow: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="nv-display" style={{ fontSize: 20, letterSpacing: '-0.015em', margin: 0 }}>
                Application
              </h2>
              <button
                className="nv-btn nv-btn-sm nv-btn-ghost"
                style={{ width: 30, height: 30, padding: 0 }}
                onClick={() => setSelectedApp(null)}
              >
                <XIcon />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>{selectedApp.job.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {selectedApp.job.company.name} · {selectedApp.job.location}
                </div>
              </div>
            </div>

            <div className="nv-divider" />

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 6 }}>
                Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ApplicationStatus)}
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
                Notes
              </label>
              <textarea
                className="nv-textarea"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add notes…"
                style={{ minHeight: 100 }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <button className="nv-btn nv-btn-outline" style={{ flex: 1 }} onClick={() => setSelectedApp(null)}>
                Cancel
              </button>
              <button className="nv-btn nv-btn-accent" style={{ flex: 1 }} onClick={saveCard} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18"/>
    </svg>
  );
}
