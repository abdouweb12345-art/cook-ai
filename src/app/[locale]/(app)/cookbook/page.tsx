import { setRequestLocale } from 'next-intl/server';
import { CookbookView } from '@/components/cookbook/cookbook-view';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function CookbookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CookbookView supabaseReady={isSupabaseConfigured()} />;
}
