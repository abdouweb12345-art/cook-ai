import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PreviewBanner } from '@/components/layout/preview-banner';

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <PreviewBanner />
      {children}
    </AppShell>
  );
}
