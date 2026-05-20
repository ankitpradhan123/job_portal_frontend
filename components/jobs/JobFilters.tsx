'use client';

import { useState, useRef, useEffect } from 'react';
import type { JobFilters as Filters } from '@/lib/types/job';

interface JobFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const LOCATION_TYPES = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'onsite', label: 'On-site' },
];
const EMPLOYMENT_TYPES = [
  { id: 'full_time', label: 'Full-time' },
  { id: 'part_time', label: 'Part-time' },
  { id: 'contract', label: 'Contract' },
  { id: 'internship', label: 'Internship' },
];
const EXPERIENCE_LEVELS = [
  { id: 'entry',     label: 'Entry level' },
  { id: 'mid',       label: 'Mid level' },
  { id: 'senior',    label: 'Senior' },
  { id: 'lead',      label: 'Lead' },
  { id: 'executive', label: 'Executive' },
];
const POSTED_WITHIN = [
  { id: '1',  label: 'Today' },
  { id: '3',  label: 'Last 3 days' },
  { id: '7',  label: 'Last week' },
  { id: '30', label: 'Last 30 days' },
];

export function JobFilters({ filters, onChange }: JobFiltersProps) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    onChange({ ...filters, [k]: v });

  const clear = () => onChange({ q: filters.q });

  const activeCount = [
    filters.location_type,
    filters.employment_type,
    filters.experience_level,
    filters.posted_within,
  ].filter(Boolean).length;

  return (
    <div
      className="nv-filters-bar"
      style={{
        position: 'sticky', top: 67, zIndex: 20,
        background: 'var(--surface)',
        borderTop: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        margin: '0 -32px 24px',
      }}
    >
      <div
        className="nv-scroll"
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '10px 32px', overflowX: 'auto',
        }}
      >
        {/* Where */}
        <GroupLabel>Where</GroupLabel>
        <ChipGroup>
          {LOCATION_TYPES.map((o) => (
            <ChipButton
              key={o.id}
              active={filters.location_type === o.id}
              onClick={() => set('location_type', filters.location_type === o.id ? undefined : o.id as Filters['location_type'])}
            >
              {o.label}
            </ChipButton>
          ))}
        </ChipGroup>

        <Divider />

        {/* Type */}
        <GroupLabel>Type</GroupLabel>
        <ChipGroup>
          {EMPLOYMENT_TYPES.map((o) => (
            <ChipButton
              key={o.id}
              active={filters.employment_type === o.id}
              onClick={() => set('employment_type', filters.employment_type === o.id ? undefined : o.id as Filters['employment_type'])}
            >
              {o.label}
            </ChipButton>
          ))}
        </ChipGroup>

        <Divider />

        {/* Level dropdown */}
        <DropdownFilter
          label="Level"
          activeLabel={EXPERIENCE_LEVELS.find(l => l.id === filters.experience_level)?.label}
          options={EXPERIENCE_LEVELS}
          value={filters.experience_level}
          onSelect={(v) => set('experience_level', v as Filters['experience_level'])}
        />

        {/* Posted dropdown */}
        <DropdownFilter
          label="Posted"
          activeLabel={POSTED_WITHIN.find(p => p.id === String(filters.posted_within))?.label}
          options={POSTED_WITHIN}
          value={filters.posted_within != null ? String(filters.posted_within) : undefined}
          onSelect={(v) => set('posted_within', Number(v) as Filters['posted_within'])}
        />

        <Divider />

        {/* Sort */}
        <GroupLabel>Sort</GroupLabel>
        <ChipGroup>
          {[{ id: 'newest', label: 'Newest' }, { id: 'salary_desc', label: 'Highest pay' }].map((o) => (
            <ChipButton
              key={o.id}
              active={(filters.sort ?? 'newest') === o.id}
              onClick={() => set('sort', o.id as Filters['sort'])}
            >
              {o.label}
            </ChipButton>
          ))}
        </ChipGroup>

        {/* Clear */}
        {activeCount > 0 && (
          <>
            <Divider />
            <button
              onClick={clear}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                height: 30, padding: '0 12px', borderRadius: 999,
                border: '1px solid var(--danger)',
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                whiteSpace: 'nowrap', flexShrink: 0,
              }}
            >
              <XIcon /> Clear {activeCount}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Sub-components ────────────────────────────────────────────────────────── */

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, color: 'var(--muted)',
      textTransform: 'uppercase', letterSpacing: '0.07em',
      whiteSpace: 'nowrap', flexShrink: 0, marginRight: 2,
    }}>
      {children}
    </span>
  );
}

function ChipGroup({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', gap: 4,
      padding: 3, borderRadius: 12,
      background: 'var(--surface-2)',
      border: '1px solid var(--line)',
      flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

function ChipButton({ children, active, onClick }: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        height: 26, padding: '0 11px', borderRadius: 9, border: 0,
        background: active ? 'var(--accent)' : 'transparent',
        color: active ? '#fff' : 'var(--ink-2)',
        fontSize: 12, fontWeight: 500, cursor: 'pointer',
        transition: 'background .15s, color .15s',
        whiteSpace: 'nowrap',
        boxShadow: active ? '0 1px 4px rgba(0,0,0,0.18)' : 'none',
      }}
    >
      {children}
    </button>
  );
}

function Divider() {
  return (
    <span style={{ width: 1, height: 20, background: 'var(--line)', flexShrink: 0, margin: '0 4px' }} />
  );
}

function DropdownFilter({
  label,
  activeLabel,
  options,
  value,
  onSelect,
}: {
  label: string;
  activeLabel?: string;
  options: { id: string; label: string }[];
  value?: string;
  onSelect: (v: string | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const openMenu = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setCoords({ top: r.bottom + 8, left: r.left });
    }
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isActive = !!value;

  return (
    <div style={{ flexShrink: 0 }}>
      <button
        ref={btnRef}
        onClick={openMenu}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          height: 30, padding: '0 11px', borderRadius: 999,
          border: `1px solid ${isActive ? 'var(--accent)' : 'var(--line)'}`,
          background: isActive ? 'var(--accent-soft)' : 'var(--surface-2)',
          color: isActive ? 'var(--accent)' : 'var(--ink-2)',
          fontSize: 12, fontWeight: 500, cursor: 'pointer',
          transition: 'all .15s', whiteSpace: 'nowrap',
        }}
      >
        {isActive ? activeLabel : label}
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div
          ref={menuRef}
          style={{
            position: 'fixed', top: coords.top, left: coords.left, zIndex: 200,
            minWidth: 190, background: 'var(--surface)',
            border: '1px solid var(--line)', borderRadius: 14,
            boxShadow: 'var(--sh-3)', padding: 6,
          }}
        >
          {options.map((o) => (
            <button
              key={o.id}
              onClick={() => { onSelect(value === o.id ? undefined : o.id); setOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '8px 12px', borderRadius: 8,
                background: value === o.id ? 'var(--accent-soft)' : 'transparent',
                color: value === o.id ? 'var(--accent)' : 'var(--ink)',
                fontSize: 13, fontWeight: value === o.id ? 600 : 400,
                border: 0, cursor: 'pointer', textAlign: 'left',
                transition: 'background .1s',
              }}
            >
              {o.label}
              {value === o.id && <CheckIcon />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Icons ─────────────────────────────────────────────────────────────────── */
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      style={{ transition: 'transform .15s', transform: open ? 'rotate(180deg)' : 'none' }}>
      <path d="m6 9 6 6 6-6"/>
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="m5 12 5 5 9-11"/>
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18"/>
    </svg>
  );
}
