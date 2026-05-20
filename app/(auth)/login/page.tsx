'use client';

import { useState, Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { Wordmark } from '@/components/common/Wordmark';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/lib/store/authStore';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? '/';
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [btnWidth, setBtnWidth] = useState(380);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Login page always renders in light mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', '');
  }, []);

  // Keep Google button width in sync with its container
  useEffect(() => {
    if (!wrapRef.current) return;
    const measure = () => {
      if (wrapRef.current) {
        setBtnWidth(Math.min(380, wrapRef.current.offsetWidth));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) { setError('Something went wrong. Please try again.'); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await authApi.googleLogin(idToken);
      login(data.user, data.access, data.refresh);
      router.push(next);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number; data?: { code?: string } } }).response?.status;
      const code = (err as { response?: { data?: { code?: string } } }).response?.data?.code;
      if (status === 403 && code === 'NOT_AUTHORISED') {
        setError('Access restricted. Please contact your administrator.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nv-login-split">

      {/* ── Mobile-only green hero ───────────────────────────────────────── */}
      <div className="nv-login-mobile-hero">
        {/* Radial glow */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 90% 60% at 50% -10%, rgba(255,255,255,0.09) 0%, transparent 70%)',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* White wordmark */}
          <div style={{ marginBottom: 22 }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 22, letterSpacing: '-0.045em', color: '#fff',
            }}>
              navyan
              <span style={{
                display: 'inline-block', width: 4, height: 4, borderRadius: '50%',
                background: 'rgba(255,255,255,0.65)',
                marginLeft: 3, verticalAlign: 'super', fontSize: '0',
              }} />
            </span>
          </div>

          {/* Featured job card */}
          <div style={{
            background: '#fff', borderRadius: 14, padding: '14px 16px',
            marginBottom: 24, boxShadow: '0 8px 28px rgba(0,0,0,0.22)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
              <span style={{ fontSize: 10, fontWeight: 600, color: '#16a34a', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Just posted
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/swiggy.png" alt="Swiggy"
                style={{ width: 30, height: 30, borderRadius: 7, objectFit: 'contain', background: '#fff4ec', padding: 3, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em', color: '#111', lineHeight: 1.2 }}>
                  Sr. Product Designer
                </div>
                <div style={{ fontSize: 11, color: '#6a7068', marginTop: 2 }}>Swiggy · Bangalore</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #e8e8e8' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#111' }}>₹38–55L</span>
              <span style={{ fontSize: 11, color: '#6a7068' }}>Hybrid · 2h ago</span>
            </div>
          </div>

          {/* Quote */}
          <h2 style={{
            fontFamily: 'var(--font-display)', fontWeight: 700,
            fontSize: 'clamp(22px, 6vw, 30px)', lineHeight: 1.1,
            letterSpacing: '-0.03em', margin: '0 0 16px', color: '#fff',
          }}>
            "I stopped checking<br />five tabs a day."
          </h2>

          {/* Testimonial */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 34, height: 34, borderRadius: 9, flexShrink: 0,
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)',
              color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, letterSpacing: '-0.02em',
            }}>
              P
            </span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>
                Priya Subramanian
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>
                Senior PM · hired at PhonePe via navyan
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Form panel ───────────────────────────────────────────────────── */}
      <div className="nv-login-panel">
        {/* Wordmark — desktop only (mobile shows it in green hero) */}
        <div className="nv-hide-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Wordmark size={24} />
        </div>

        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', maxWidth: 380,
        }}>
          <span className="nv-eyebrow">Sign in</span>
          <h1
            className="nv-display"
            style={{ fontSize: 'clamp(32px, 7vw, 56px)', lineHeight: 1.0, margin: '14px 0 18px', letterSpacing: '-0.045em' }}
          >
            Welcome back.
          </h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.55, margin: 0, letterSpacing: '-0.005em' }}>
            navyan uses Google sign-in to keep your account secure — without yet another password to remember.
          </p>

          <div style={{ marginTop: 36 }} ref={wrapRef}>
            {loading ? (
              <div
                className="nv-btn nv-btn-lg"
                style={{
                  width: '100%', background: 'var(--ink)', color: 'var(--bg)',
                  height: 52, fontSize: 14.5, fontWeight: 500, justifyContent: 'center',
                  opacity: 0.7, gap: 10, display: 'inline-flex', alignItems: 'center',
                }}
              >
                <span
                  style={{
                    width: 14, height: 14, borderRadius: '50%',
                    border: '1.5px solid rgba(255,255,255,0.25)', borderTopColor: '#fff',
                    animation: 'nv-spin 0.7s linear infinite',
                  }}
                />
                Verifying…
              </div>
            ) : (
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => setError('Google sign-in failed. Please try again.')}
                theme="filled_black"
                size="large"
                text="continue_with"
                shape="rectangular"
                width={btnWidth}
              />
            )}

            {error && (
              <div
                style={{
                  marginTop: 14, padding: '10px 14px',
                  background: 'var(--danger-soft)', color: 'var(--danger)',
                  borderRadius: 10, fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <p
              style={{
                fontSize: 12, color: 'var(--muted)', textAlign: 'center',
                marginTop: 16, lineHeight: 1.5,
              }}
            >
              By continuing, you agree to our{' '}
              <a href="#" style={{ color: 'var(--ink-2)' }}>Terms</a> and{' '}
              <a href="#" style={{ color: 'var(--ink-2)' }}>Privacy</a>.
            </p>
          </div>
        </div>

        <div className="nv-hide-mobile" style={{ fontSize: 12, color: 'var(--muted)' }}>
          New to navyan? You'll be set up automatically after sign-in.
        </div>
      </div>

      {/* ── Desktop green panel — right column only ──────────────────────── */}
      <div className="nv-login-aside">
        {/* Subtle radial glow */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 60% at 70% 10%, rgba(255,255,255,0.07) 0%, transparent 70%)',
        }} />

        {/* Floating job cards */}
        <div style={{ position: 'relative', height: 220 }}>
          {/* PhonePe card — behind, rotated left */}
          <div style={{
            position: 'absolute', top: 28, left: 8,
            background: '#fff', color: '#111', borderRadius: 14,
            padding: '14px 16px', width: 248,
            boxShadow: '0 8px 28px rgba(0,0,0,0.22)',
            transform: 'rotate(-2.5deg)',
            opacity: 0.88,
          }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/phonepe.png" alt="PhonePe"
                style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'contain', background: '#f3f0ff', padding: 4, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.2, color: '#111' }}>Senior Product Manager</div>
                <div style={{ fontSize: 11, color: '#6a7068', marginTop: 2 }}>PhonePe · Bangalore</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #e8e8e8' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#111' }}>₹45–70L</span>
              <span style={{ fontSize: 11, color: '#6a7068' }}>Remote · Full-time</span>
            </div>
          </div>

          {/* Swiggy card — front, rotated right */}
          <div style={{
            position: 'absolute', top: 0, right: 8,
            background: '#fff', color: '#111', borderRadius: 14,
            padding: '14px 16px', width: 248,
            boxShadow: '0 16px 40px rgba(0,0,0,0.28)',
            transform: 'rotate(2deg)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
              <span style={{ fontSize: 10, fontWeight: 600, color: '#16a34a', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Just posted</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/swiggy.png" alt="Swiggy"
                style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'contain', background: '#fff4ec', padding: 4, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.2, color: '#111' }}>Sr. Product Designer</div>
                <div style={{ fontSize: 11, color: '#6a7068', marginTop: 2 }}>Swiggy · Bangalore</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #e8e8e8' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#111' }}>₹38–55L</span>
              <span style={{ fontSize: 11, color: '#6a7068' }}>Hybrid · 2h ago</span>
            </div>
          </div>
        </div>

        {/* Quote + testimonial */}
        <div>
          <h2
            className="nv-display"
            style={{ fontSize: 52, lineHeight: 1.0, letterSpacing: '-0.04em', margin: 0, color: '#fff' }}
          >
            "I stopped checking
            <br />five tabs a day."
          </h2>
          <p style={{
            fontSize: 14, opacity: 0.75, lineHeight: 1.6,
            maxWidth: 360, marginTop: 20, letterSpacing: '-0.005em',
          }}>
            navyan pulls every relevant role into one calm feed. Less hunting, more landing.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 28 }}>
            <span style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)',
              color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, letterSpacing: '-0.02em', flexShrink: 0,
            }}>
              P
            </span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em' }}>Priya Subramanian</div>
              <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>Senior PM · hired at PhonePe via navyan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
