import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { CookWorkspace } from '@/components/cook/cook-workspace';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function CookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-cream-dark" />}>
      <CookWorkspace supabaseReady={isSupabaseConfigured()} />
    </Suspense>
  );
}
