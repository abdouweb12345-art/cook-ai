import { Info } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export async function PreviewBanner() {
  if (isSupabaseConfigured()) {
    return null;
  }

  const t = await getTranslations('common');

  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-warm/25 bg-amber-soft/75 px-4 py-3 text-sm text-ink">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-warm" aria-hidden="true" />
      <div className="space-y-0.5">
        <p className="font-semibold text-ink">{t('previewModeTitle')}</p>
        <p className="text-ink-muted">{t('previewModeDesc')}</p>
      </div>
    </div>
  );
}
