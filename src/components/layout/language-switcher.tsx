'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Globe } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils';

const LOCALES: { code: AppLocale; label: string }[] = [
  { code: 'ar', label: 'ع' },
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('common');

  function handleChange(nextLocale: AppLocale) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-border-warm bg-surface/90 p-1 shadow-xs',
        className
      )}
      role="group"
      aria-label={t('switchLanguage')}
    >
      <Globe className="ms-1.5 me-0.5 h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
      {LOCALES.map((item) => {
        const active = item.code === locale;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => handleChange(item.code)}
            className={cn(
              'min-w-[2rem] cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
              active
                ? 'bg-olive text-cream'
                : 'text-ink-muted hover:bg-cream-dark hover:text-ink'
            )}
            aria-pressed={active}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
