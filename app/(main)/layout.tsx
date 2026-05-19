'use client';

import { Navbar } from '@/components/layout/Navbar';
import { useSavedJobIds } from '@/lib/hooks/useSavedJobs';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const savedIds = useSavedJobIds();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <Navbar savedCount={savedIds.length} />
      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
}
