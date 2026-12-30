'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import type { Cuisine } from '@/types/database';
import { cn } from '@/lib/utils';

const CUISINE_OPTIONS: Cuisine[] = [
  'algerian',
  'arabic',
  'mediterranean',
  'international',
];

export function SettingsForm() {
  const t = useTranslations();
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  const [selectedLocale, setSelectedLocale] = useState<AppLocale>(locale);
  const [servings, setServings] = useState(4);
  const [currency, setCurrency] = useState<'DZD' | 'EUR' | 'USD'>('DZD');
  const [cuisines, setCuisines] = useState<Cuisine[]>(['algerian', 'arabic']);
  const [exclusions, setExclusions] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const cuisineLabels: Record<Cuisine, string> = {
    algerian: t('landing.cuisineAlgerian'),
    arabic: t('landing.cuisineArabic'),
    mediterranean: t('landing.cuisineMediterranean'),
    international: t('landing.cuisineInternational'),
  };

  function toggleCuisine(c: Cuisine) {
    setCuisines((prev) =>
      prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]
    );
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    const supabase = createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({
            locale: selectedLocale,
            default_servings: servings,
            currency,
            preferred_cuisines: cuisines,
            dietary_exclusions: exclusions
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          })
          .eq('id', user.id);
      }
    }

    setSaving(false);
    setSaved(true);

    if (selectedLocale !== locale) {
      router.replace(pathname, { locale: selectedLocale });
    }
  }

  return (
    <form onSubmit={handleSave} className="card-editorial space-y-6 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="pref-locale"
            className="block text-sm font-medium text-ink"
          >
            {t('settings.languageLabel')}
          </label>
          <select
            id="pref-locale"
            value={selectedLocale}
            onChange={(e) => setSelectedLocale(e.target.value as AppLocale)}
            className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
          >
            <option value="ar">العربية (RTL)</option>
            <option value="fr">Français (LTR)</option>
            <option value="en">English (LTR)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pref-servings"
            className="block text-sm font-medium text-ink"
          >
            {t('settings.servingsLabel')}
          </label>
          <input
            id="pref-servings"
            type="number"
            min={1}
            max={20}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value) || 1)}
            className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pref-currency"
            className="block text-sm font-medium text-ink"
          >
            {t('settings.currencyLabel')}
          </label>
          <select
            id="pref-currency"
            value={currency}
            onChange={(e) =>
              setCurrency(e.target.value as 'DZD' | 'EUR' | 'USD')
            }
            className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
          >
            <option value="DZD">DZD — دج</option>
            <option value="EUR">EUR — €</option>
            <option value="USD">USD — $</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        <span className="block text-sm font-medium text-ink">
          {t('settings.cuisinesLabel')}
        </span>
        <div className="flex flex-wrap gap-2">
          {CUISINE_OPTIONS.map((c) => {
            const active = cuisines.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleCuisine(c)}
                className={cn(
                  'cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'border-olive bg-olive text-cream'
                    : 'border-border-warm bg-cream text-ink-muted hover:border-olive/50 hover:text-ink'
                )}
              >
                {cuisineLabels[c]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="pref-exclusions"
          className="block text-sm font-medium text-ink"
        >
          {t('settings.exclusionsLabel')}
        </label>
        <input
          id="pref-exclusions"
          type="text"
          value={exclusions}
          onChange={(e) => setExclusions(e.target.value)}
          placeholder={t('settings.exclusionsPlaceholder')}
          className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : saved ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : null}
          {saving
            ? t('common.saving')
            : saved
              ? t('common.saved')
              : t('common.save')}
        </Button>
      </div>
    </form>
  );
}
