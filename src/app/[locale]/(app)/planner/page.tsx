import { setRequestLocale } from 'next-intl/server';
import { PlannerWorkspace } from '@/components/planner/planner-workspace';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function PlannerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PlannerWorkspace supabaseReady={isSupabaseConfigured()} />;
}
