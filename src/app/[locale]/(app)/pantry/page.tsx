import { setRequestLocale } from 'next-intl/server';
import { PantryWorkspace } from '@/components/pantry/pantry-workspace';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function PantryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PantryWorkspace supabaseReady={isSupabaseConfigured()} />;
}
