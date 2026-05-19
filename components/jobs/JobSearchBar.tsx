'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useJobSuggestions } from '@/lib/hooks/useJobs';

interface JobSearchBarProps {
  defaultValue?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  size?: 'default' | 'lg';
}

function useDebounce<T>(value: T, delay: number): T {
  const [dv, setDv] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDv(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return dv;
}

export function JobSearchBar({ defaultValue = '', onSearch, placeholder, size = 'default' }: JobSearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const debouncedQ = useDebounce(value, 250);
  const { data: suggestions = [] } = useJobSuggestions(debouncedQ);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const commit = useCallback(
    (q: string) => {
      setValue(q);
      setOpen(false);
      setCursor(-1);
      if (onSearch) onSearch(q);
      else router.push(`/jobs?q=${encodeURIComponent(q)}`);
    },
    [onSearch, router]
  );

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const inputHeight = size === 'lg' ? 54 : 42;
  const inputFontSize = size === 'lg' ? 16 : 13.5;

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <SearchIcon style={{ position: 'absolute', left: 14, color: 'var(--muted)', pointerEvents: 'none' }} />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => { setValue(e.target.value); setOpen(true); setCursor(-1); }}
          onFocus={() => value && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, suggestions.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, -1)); }
            else if (e.key === 'Enter') { e.preventDefault(); commit(cursor >= 0 ? suggestions[cursor].title : value); }
            else if (e.key === 'Escape') setOpen(false);
          }}
          className="nv-input"
          placeholder={placeholder ?? 'Search roles, companies, skills…'}
          style={{ height: inputHeight, paddingLeft: 40, paddingRight: value ? 36 : 14, fontSize: inputFontSize }}
        />
        {value && (
          <button
            onClick={() => { setValue(''); inputRef.current?.focus(); }}
            style={{
              position: 'absolute', right: 10, background: 'transparent', border: 0,
              color: 'var(--muted)', cursor: 'pointer', padding: 2,
            }}
          >
            <XIcon />
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 30,
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 14, boxShadow: 'var(--sh-3)', overflow: 'hidden',
        }}>
          {suggestions.map((s, i) => (
            <button
              key={s.title}
              onMouseDown={(e) => { e.preventDefault(); commit(s.title); }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '10px 14px',
                background: cursor === i ? 'var(--surface-2)' : 'transparent',
                border: 0, textAlign: 'left', cursor: 'pointer', fontSize: 13,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <SearchSmallIcon />
                {s.title}
              </span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                {s.count} jobs
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchIcon(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
    </svg>
  );
}
function SearchSmallIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--muted)', flexShrink: 0 }}>
      <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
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
