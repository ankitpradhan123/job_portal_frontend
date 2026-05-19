'use client';

import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { useMe, usePreferences, useUpdateMe, useUpdatePreferences } from '@/lib/hooks/useAuth';
import { PageSpinner } from '@/components/common/Spinner';
import { Avatar } from '@/components/common/Avatar';
import type { UserPreferences } from '@/lib/types/user';

type Tab = 'profile' | 'preferences';

const JOB_TYPES = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

const FREQ_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

export default function ProfilePage() {
  const [tab, setTab] = useState<Tab>('profile');
  const { data: me, isLoading: loadingMe } = useMe();
  const { data: prefs, isLoading: loadingPrefs } = usePreferences();
  const { mutate: updateMe } = useUpdateMe();
  const { mutate: updatePrefs } = useUpdatePreferences();

  // Profile form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [expYears, setExpYears] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [prefLocations, setPrefLocations] = useState<string[]>([]);
  const [prefRoles, setPrefRoles] = useState<string[]>([]);
  const [profileDirty, setProfileDirty] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileToast, setProfileToast] = useState('');

  // Prefs form state
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [alertFreq, setAlertFreq] = useState<'daily' | 'weekly'>('weekly');
  const [jobTypes, setJobTypes] = useState<string[]>([]);
  const [minSalary, setMinSalary] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [prefsDirty, setPrefsDirty] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsToast, setPrefsToast] = useState('');

  // Seed profile form once data loads
  useEffect(() => {
    if (!me) return;
    setFirstName(me.first_name ?? '');
    setLastName(me.last_name ?? '');
    setHeadline(me.profile?.headline ?? '');
    setBio(me.profile?.bio ?? '');
    setLocation(me.profile?.location ?? '');
    setCurrentCompany(me.profile?.current_company ?? '');
    setExpYears(me.profile?.experience_years != null ? String(me.profile.experience_years) : '');
    setLinkedin(me.profile?.linkedin_url ?? '');
    setPrefLocations(me.profile?.preferred_locations ?? []);
    setPrefRoles(me.profile?.preferred_roles ?? []);
    setProfileDirty(false);
  }, [me]);

  // Seed prefs form once data loads
  useEffect(() => {
    if (!prefs) return;
    setEmailAlerts(prefs.email_alerts_enabled);
    setAlertFreq(prefs.alert_frequency);
    setJobTypes(prefs.preferred_job_types ?? []);
    setMinSalary(prefs.min_salary != null ? String(prefs.min_salary) : '');
    setDarkMode(prefs.dark_mode);
    applyTheme(prefs.dark_mode);
    setPrefsDirty(false);
  }, [prefs]);

  function applyTheme(dark: boolean) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : '');
  }

  function showToast(setter: (v: string) => void, msg: string) {
    setter(msg);
    setTimeout(() => setter(''), 3000);
  }

  const handleProfileSave = () => {
    setProfileSaving(true);
    updateMe(
      {
        first_name: firstName,
        last_name: lastName,
        profile: {
          headline,
          bio,
          location,
          current_company: currentCompany,
          experience_years: expYears ? Number(expYears) : undefined,
          linkedin_url: linkedin,
          preferred_locations: prefLocations,
          preferred_roles: prefRoles,
        },
      },
      {
        onSettled: () => {
          setProfileSaving(false);
          setProfileDirty(false);
          showToast(setProfileToast, 'Profile updated.');
        },
      }
    );
  };

  const handlePrefsSave = () => {
    setPrefsSaving(true);
    const payload: Partial<UserPreferences> = {
      email_alerts_enabled: emailAlerts,
      alert_frequency: alertFreq,
      preferred_job_types: jobTypes,
      dark_mode: darkMode,
    };
    if (minSalary) payload.min_salary = Number(minSalary);
    updatePrefs(payload, {
      onSettled: () => {
        setPrefsSaving(false);
        setPrefsDirty(false);
        showToast(setPrefsToast, 'Preferences saved.');
      },
    });
  };

  if (loadingMe || loadingPrefs) return <PageSpinner />;

  const displayName = [me?.first_name, me?.last_name].filter(Boolean).join(' ') || me?.email || '';

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 32px 120px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
        <Avatar name={displayName} size="lg" />
        <div>
          <h1 className="nv-display" style={{ fontSize: 36, lineHeight: 1.1, letterSpacing: '-0.02em', margin: '0 0 4px' }}>
            {displayName || 'Your profile'}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>{me?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, padding: 4, background: 'var(--surface-2)', borderRadius: 12, marginBottom: 28, width: 'fit-content' }}>
        {(['profile', 'preferences'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              height: 32, padding: '0 18px', border: 0, borderRadius: 9,
              background: tab === t ? 'var(--surface)' : 'transparent',
              color: tab === t ? 'var(--ink)' : 'var(--muted)',
              fontWeight: 500, fontSize: 13, cursor: 'pointer',
              boxShadow: tab === t ? 'var(--sh-1)' : 'none',
              transition: 'background 0.15s',
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <ProfileTab
          firstName={firstName} setFirstName={(v) => { setFirstName(v); setProfileDirty(true); }}
          lastName={lastName} setLastName={(v) => { setLastName(v); setProfileDirty(true); }}
          headline={headline} setHeadline={(v) => { setHeadline(v); setProfileDirty(true); }}
          bio={bio} setBio={(v) => { setBio(v); setProfileDirty(true); }}
          location={location} setLocation={(v) => { setLocation(v); setProfileDirty(true); }}
          currentCompany={currentCompany} setCurrentCompany={(v) => { setCurrentCompany(v); setProfileDirty(true); }}
          expYears={expYears} setExpYears={(v) => { setExpYears(v); setProfileDirty(true); }}
          linkedin={linkedin} setLinkedin={(v) => { setLinkedin(v); setProfileDirty(true); }}
          prefLocations={prefLocations} setPrefLocations={(v) => { setPrefLocations(v); setProfileDirty(true); }}
          prefRoles={prefRoles} setPrefRoles={(v) => { setPrefRoles(v); setProfileDirty(true); }}
        />
      )}

      {tab === 'preferences' && (
        <PrefsTab
          emailAlerts={emailAlerts} setEmailAlerts={(v) => { setEmailAlerts(v); setPrefsDirty(true); }}
          alertFreq={alertFreq} setAlertFreq={(v) => { setAlertFreq(v); setPrefsDirty(true); }}
          jobTypes={jobTypes} setJobTypes={(v) => { setJobTypes(v); setPrefsDirty(true); }}
          minSalary={minSalary} setMinSalary={(v) => { setMinSalary(v); setPrefsDirty(true); }}
          darkMode={darkMode} setDarkMode={(v) => {
            setDarkMode(v);
            applyTheme(v);
            setPrefsDirty(true);
          }}
        />
      )}

      {/* Sticky save bar */}
      {(tab === 'profile' ? profileDirty : prefsDirty) && (
        <div
          style={{
            position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 30,
            background: 'var(--surface)', borderTop: '1px solid var(--line)',
            padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            boxShadow: '0 -4px 24px rgba(0,0,0,0.06)',
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>You have unsaved changes.</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="nv-btn nv-btn-sm nv-btn-outline"
              onClick={() => {
                if (tab === 'profile') {
                  // Reset to server state
                  if (me) {
                    setFirstName(me.first_name ?? '');
                    setLastName(me.last_name ?? '');
                    setHeadline(me.profile?.headline ?? '');
                    setBio(me.profile?.bio ?? '');
                    setLocation(me.profile?.location ?? '');
                    setCurrentCompany(me.profile?.current_company ?? '');
                    setExpYears(me.profile?.experience_years != null ? String(me.profile.experience_years) : '');
                    setLinkedin(me.profile?.linkedin_url ?? '');
                    setPrefLocations(me.profile?.preferred_locations ?? []);
                    setPrefRoles(me.profile?.preferred_roles ?? []);
                  }
                  setProfileDirty(false);
                } else {
                  if (prefs) {
                    setEmailAlerts(prefs.email_alerts_enabled);
                    setAlertFreq(prefs.alert_frequency);
                    setJobTypes(prefs.preferred_job_types ?? []);
                    setMinSalary(prefs.min_salary != null ? String(prefs.min_salary) : '');
                    setDarkMode(prefs.dark_mode);
                    applyTheme(prefs.dark_mode);
                  }
                  setPrefsDirty(false);
                }
              }}
            >
              Discard
            </button>
            <button
              className="nv-btn nv-btn-sm nv-btn-accent"
              disabled={tab === 'profile' ? profileSaving : prefsSaving}
              onClick={tab === 'profile' ? handleProfileSave : handlePrefsSave}
            >
              {(tab === 'profile' ? profileSaving : prefsSaving) ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {(profileToast || prefsToast) && (
        <div
          style={{
            position: 'fixed', bottom: 28, right: 28, zIndex: 100,
            background: 'var(--ink)', color: 'var(--surface)',
            padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 500,
            boxShadow: 'var(--sh-3)', animation: 'nv-fade-up 0.2s ease',
          }}
        >
          {profileToast || prefsToast}
        </div>
      )}
    </div>
  );
}

// ─── Profile Tab ─────────────────────────────────────────────────────────────

interface ProfileTabProps {
  firstName: string; setFirstName: (v: string) => void;
  lastName: string; setLastName: (v: string) => void;
  headline: string; setHeadline: (v: string) => void;
  bio: string; setBio: (v: string) => void;
  location: string; setLocation: (v: string) => void;
  currentCompany: string; setCurrentCompany: (v: string) => void;
  expYears: string; setExpYears: (v: string) => void;
  linkedin: string; setLinkedin: (v: string) => void;
  prefLocations: string[]; setPrefLocations: (v: string[]) => void;
  prefRoles: string[]; setPrefRoles: (v: string[]) => void;
}

function ProfileTab({
  firstName, setFirstName, lastName, setLastName,
  headline, setHeadline, bio, setBio,
  location, setLocation, currentCompany, setCurrentCompany,
  expYears, setExpYears, linkedin, setLinkedin,
  prefLocations, setPrefLocations, prefRoles, setPrefRoles,
}: ProfileTabProps) {
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <Card title="Basic info">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="First name">
            <input className="nv-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Ada" />
          </Field>
          <Field label="Last name">
            <input className="nv-input" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Lovelace" />
          </Field>
        </div>
        <Field label="Headline">
          <input className="nv-input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Senior Engineer · Open to work" />
        </Field>
        <Field label="Bio">
          <textarea className="nv-textarea" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell companies about yourself…" style={{ minHeight: 90 }} />
        </Field>
      </Card>

      <Card title="Work details">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Current company">
            <input className="nv-input" value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} placeholder="Acme Inc." />
          </Field>
          <Field label="Years of experience">
            <input className="nv-input" type="number" min={0} max={50} value={expYears} onChange={(e) => setExpYears(e.target.value)} placeholder="5" />
          </Field>
        </div>
        <Field label="Location">
          <input className="nv-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Bengaluru, India" />
        </Field>
        <Field label="LinkedIn URL">
          <input className="nv-input" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/yourhandle" />
        </Field>
      </Card>

      <Card title="Job preferences">
        <Field label="Preferred locations" hint="Press Enter to add">
          <TagInput tags={prefLocations} onChange={setPrefLocations} placeholder="e.g. Bengaluru" />
        </Field>
        <Field label="Preferred roles" hint="Press Enter to add">
          <TagInput tags={prefRoles} onChange={setPrefRoles} placeholder="e.g. Backend Engineer" />
        </Field>
      </Card>
    </div>
  );
}

// ─── Preferences Tab ──────────────────────────────────────────────────────────

interface PrefsTabProps {
  emailAlerts: boolean; setEmailAlerts: (v: boolean) => void;
  alertFreq: 'daily' | 'weekly'; setAlertFreq: (v: 'daily' | 'weekly') => void;
  jobTypes: string[]; setJobTypes: (v: string[]) => void;
  minSalary: string; setMinSalary: (v: string) => void;
  darkMode: boolean; setDarkMode: (v: boolean) => void;
}

function PrefsTab({ emailAlerts, setEmailAlerts, alertFreq, setAlertFreq, jobTypes, setJobTypes, minSalary, setMinSalary, darkMode, setDarkMode }: PrefsTabProps) {
  const toggleJobType = (val: string) => {
    setJobTypes(jobTypes.includes(val) ? jobTypes.filter((t) => t !== val) : [...jobTypes, val]);
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <Card title="Job alerts">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>Email job alerts</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Get notified when new matching jobs are posted</div>
          </div>
          <Toggle checked={emailAlerts} onChange={setEmailAlerts} />
        </div>

        {emailAlerts && (
          <Field label="Alert frequency">
            <select
              className="nv-input"
              value={alertFreq}
              onChange={(e) => setAlertFreq(e.target.value as 'daily' | 'weekly')}
              style={{ height: 42 }}
            >
              {FREQ_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        )}
      </Card>

      <Card title="Job type preferences">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {JOB_TYPES.map((jt) => (
            <label
              key={jt.value}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                padding: '10px 14px', borderRadius: 10,
                border: `1px solid ${jobTypes.includes(jt.value) ? 'var(--accent)' : 'var(--line)'}`,
                background: jobTypes.includes(jt.value) ? 'var(--accent-soft)' : 'var(--surface)',
                transition: 'border-color 0.15s, background 0.15s',
              }}
            >
              <input
                type="checkbox"
                checked={jobTypes.includes(jt.value)}
                onChange={() => toggleJobType(jt.value)}
                style={{ accentColor: 'var(--accent)', width: 15, height: 15 }}
              />
              <span style={{ fontSize: 13, fontWeight: 500, color: jobTypes.includes(jt.value) ? 'var(--accent)' : 'var(--ink-2)' }}>
                {jt.label}
              </span>
            </label>
          ))}
        </div>
      </Card>

      <Card title="Salary">
        <Field label="Minimum salary (₹ / year)" hint="Leave blank for no minimum">
          <input
            className="nv-input"
            type="number"
            min={0}
            step={100000}
            value={minSalary}
            onChange={(e) => setMinSalary(e.target.value)}
            placeholder="e.g. 1200000"
          />
        </Field>
      </Card>

      <Card title="Appearance">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>Dark mode</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Switch to a darker colour scheme</div>
          </div>
          <Toggle checked={darkMode} onChange={setDarkMode} />
        </div>
      </Card>
    </div>
  );
}

// ─── Small shared components ──────────────────────────────────────────────────

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="nv-card" style={{ padding: 24 }}>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-2)', letterSpacing: '0.04em', textTransform: 'uppercase', margin: '0 0 18px' }}>
        {title}
      </h3>
      <div style={{ display: 'grid', gap: 14 }}>
        {children}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-2)' }}>{label}</label>
        {hint && <span style={{ fontSize: 11, color: 'var(--muted)' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 26, borderRadius: 13, border: 0, cursor: 'pointer', padding: 3,
        background: checked ? 'var(--accent)' : 'var(--line)',
        transition: 'background 0.2s',
        display: 'flex', alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
      }}
    >
      <span style={{
        width: 20, height: 20, borderRadius: '50%', background: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        transition: 'transform 0.2s',
      }} />
    </button>
  );
}

function TagInput({ tags, onChange, placeholder }: { tags: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (val: string) => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
  };

  const remove = (tag: string) => onChange(tags.filter((t) => t !== tag));

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); add(input); }
    if (e.key === 'Backspace' && !input && tags.length > 0) remove(tags[tags.length - 1]);
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      style={{
        display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
        padding: '6px 10px', border: '1px solid var(--line)', borderRadius: 10,
        background: 'var(--surface)', cursor: 'text', minHeight: 44,
      }}
    >
      {tags.map((t) => (
        <span
          key={t}
          className="nv-tag"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          {t}
          <button
            onClick={(e) => { e.stopPropagation(); remove(t); }}
            style={{ background: 'none', border: 0, cursor: 'pointer', padding: 0, lineHeight: 1, color: 'var(--muted)', fontSize: 12 }}
          >
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => { if (input.trim()) add(input); }}
        placeholder={tags.length === 0 ? placeholder : ''}
        style={{
          border: 0, outline: 'none', background: 'transparent',
          fontSize: 13, color: 'var(--ink)', flex: '1 1 100px', minWidth: 80,
          padding: '2px 0',
        }}
      />
    </div>
  );
}
