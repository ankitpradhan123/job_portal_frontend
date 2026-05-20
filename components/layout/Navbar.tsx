'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Wordmark } from '@/components/common/Wordmark';
import { Avatar } from '@/components/common/Avatar';
import { useAuthStore } from '@/lib/store/authStore';
import { authApi } from '@/lib/api/auth';
import { useMe } from '@/lib/hooks/useAuth';

const NAV = [
  { href: '/jobs',         label: 'Discover',     icon: SearchIcon },
  { href: '/saved',        label: 'Saved',        icon: BookmarkIcon },
  { href: '/applications', label: 'Applications', icon: StackIcon },
  { href: '/companies',    label: 'Companies',    icon: BuildingIcon },
];

export function Navbar({ savedCount = 0 }: { savedCount?: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, refreshToken } = useAuthStore();
  const { data: me } = useMe();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('nv-theme') === 'dark';
    setDark(stored);
    document.documentElement.setAttribute('data-theme', stored ? 'dark' : '');
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : '');
    localStorage.setItem('nv-theme', next ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // ignore
    } finally {
      logout();
      router.push('/login');
    }
  };

  const displayName = me
    ? [me.first_name, me.last_name].filter(Boolean).join(' ') || me.email
    : '…';

  return (
    <>
      <header
        style={{
          position: 'sticky', top: 0, zIndex: 30,
          background: 'var(--navbar-bg, rgba(255,255,255,0.88))',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div className="nv-navbar-grid">
          {/* Left: logo + nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Wordmark size={24} />
            </Link>
            <nav className="nv-hide-mobile" style={{ display: 'flex', gap: 2 }}>
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link
                    key={href}
                    href={href}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 7,
                      height: 34, padding: '0 12px', borderRadius: 10,
                      background: active ? 'var(--surface)' : 'transparent',
                      color: active ? 'var(--ink)' : 'var(--muted)',
                      fontSize: 13, fontWeight: 500,
                      textDecoration: 'none',
                      boxShadow: active ? 'var(--sh-1)' : 'none',
                      transition: 'background .15s, color .15s',
                    }}
                  >
                    <Icon />
                    {label}
                    {href === '/saved' && savedCount > 0 && (
                      <span
                        style={{
                          fontSize: 11, padding: '0 6px', height: 18, borderRadius: 999,
                          background: active ? 'var(--accent-soft)' : 'var(--surface-3)',
                          color: active ? 'var(--accent)' : 'var(--muted)',
                          display: 'inline-flex', alignItems: 'center',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {savedCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: search shortcut — desktop only */}
          <div className="nv-hide-mobile" style={{ display: 'flex', justifyContent: 'center' }}>
            <Link
              href="/jobs"
              style={{
                position: 'relative',
                width: '100%', maxWidth: 460,
                display: 'flex', alignItems: 'center',
                textDecoration: 'none',
              }}
            >
              <SearchIcon
                style={{ position: 'absolute', left: 14, color: 'var(--muted)', width: 15, height: 15 }}
              />
              <div
                className="nv-input"
                style={{
                  height: 38, paddingLeft: 38, fontSize: 13, cursor: 'text',
                  display: 'flex', alignItems: 'center', color: 'var(--muted-2)',
                }}
              >
                Search for roles, companies, skills…
              </div>
              <span
                style={{
                  position: 'absolute', right: 10,
                  fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)',
                  padding: '2px 6px', borderRadius: 4,
                  background: 'var(--surface-2)', border: '1px solid var(--line)',
                }}
              >
                ⌘K
              </span>
            </Link>
          </div>

          {/* Right: dark toggle + user */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            <button
              onClick={toggleDark}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{
                width: 34, height: 34, borderRadius: 10, border: '1px solid var(--line)',
                background: 'var(--surface)', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--muted)',
              }}
            >
              {dark ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '4px 4px',
                borderRadius: 999,
                border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer',
              }}
            >
              <Avatar name={displayName} size="sm" />
              <span
                className="nv-hide-mobile"
                style={{
                  display: 'inline',
                  fontSize: 13, fontWeight: 500, color: 'var(--ink)',
                  maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  paddingRight: 4,
                }}
              >
                {displayName}
              </span>
              <span className="nv-hide-mobile" style={{ display: 'inline-flex', paddingRight: 8 }}>
                <ChevronDownIcon />
              </span>
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 20,
                    background: 'var(--surface)', border: '1px solid var(--line)',
                    borderRadius: 14, boxShadow: 'var(--sh-3)',
                    width: 200, padding: 6,
                  }}
                >
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', borderRadius: 8,
                      fontSize: 13, color: 'var(--ink)', textDecoration: 'none',
                    }}
                  >
                    <UserIcon /> Profile
                  </Link>
                  <div style={{ height: 1, background: 'var(--line)', margin: '4px 0' }} />
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                      padding: '8px 10px', borderRadius: 8,
                      fontSize: 13, color: 'var(--danger)', background: 'transparent', border: 0, cursor: 'pointer',
                    }}
                  >
                    <LogoutIcon /> Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Bottom navigation — mobile only */}
      <nav className="nv-bottom-nav" aria-label="Main navigation">
        <div className="nv-bottom-nav-inner">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`nv-bottom-nav-link${active ? ' is-active' : ''}`}
              >
                <Icon />
                <span>{label}</span>
                {href === '/saved' && savedCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      fontSize: 9, minWidth: 16, height: 16, borderRadius: 999,
                      background: 'var(--accent)', color: '#fff',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      fontVariantNumeric: 'tabular-nums', padding: '0 4px',
                    }}
                  >
                    {savedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

/* ── Inline icons ──────────────────────────────────────────────────────── */
function I(path: React.ReactNode, p?: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      {path}
    </svg>
  );
}
function SearchIcon(p?: React.SVGProps<SVGSVGElement>) {
  return I(<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>, p);
}
function BookmarkIcon(p?: React.SVGProps<SVGSVGElement>) {
  return I(<path d="M6 4h12v17l-6-4-6 4V4Z"/>, p);
}
function StackIcon(p?: React.SVGProps<SVGSVGElement>) {
  return I(<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>, p);
}
function BuildingIcon(p?: React.SVGProps<SVGSVGElement>) {
  return I(<><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M9 9h.01M15 9h.01M9 13h.01M15 13h.01"/></>, p);
}
function ChevronDownIcon() {
  return I(<path d="m6 9 6 6 6-6"/>, { width: 14, height: 14, style: { color: 'var(--muted)' } });
}
function UserIcon() {
  return I(<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>, { width: 15, height: 15 });
}
function LogoutIcon() {
  return I(<><path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="m17 16 4-4-4-4M21 12H9"/></>, { width: 15, height: 15 });
}
function MoonIcon() {
  return I(<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>, { width: 15, height: 15 });
}
function SunIcon() {
  return I(<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></>, { width: 15, height: 15 });
}
