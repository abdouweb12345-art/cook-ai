import { setRequestLocale } from 'next-intl/server';
import { BookReader } from '@/components/book/book-reader';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function BookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <BookReader supabaseReady={isSupabaseConfigured()} />;
}
