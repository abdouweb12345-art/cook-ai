import { setRequestLocale } from 'next-intl/server';
import { DashboardLiveOverview } from '@/components/dashboard/dashboard-live-overview';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <DashboardLiveOverview supabaseReady={isSupabaseConfigured()} />;
}
