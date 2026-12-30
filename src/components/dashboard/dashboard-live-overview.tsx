'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChefHat,
  Refrigerator,
  Sparkles,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { isRtlLocale } from '@/i18n/routing';
import { buttonClasses } from '@/components/ui/button';
import { getExpiryInfo, isExpiringAlert, sortByExpiryUrgency } from '@/lib/pantry/expiry';
import { PANTRY_CHANGE_EVENT, readLocalPantry } from '@/lib/pantry/local-store';
import { readLocalCookbook } from '@/lib/cookbook/local-store';
import type { PantryRecord } from '@/lib/validators/pantry';

interface DashboardLiveOverviewProps {
  supabaseReady: boolean;
}

export function DashboardLiveOverview({
  supabaseReady,
}: DashboardLiveOverviewProps) {
  const t = useTranslations();
  const locale = useLocale();
  const ArrowIcon = isRtlLocale(locale) ? ArrowLeft : ArrowRight;

  const [pantryItems, setPantryItems] = useState<PantryRecord[]>([]);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (supabaseReady) {
        try {
          const [pRes, cRes] = await Promise.all([
            fetch('/api/pantry'),
            fetch('/api/cookbook'),
          ]);
          if (pRes.ok) {
            const pData = await pRes.json();
            if (pData.mode === 'supabase' && mounted) {
              setPantryItems(pData.items ?? []);
              if (cRes.ok) {
                const cData = await cRes.json();
                if (cData.mode === 'supabase') {
                  setSavedCount((cData.items ?? []).length);
                }
              }
              return;
            }
          }
        } catch {
          // Fallback to local preview store
        }
      }

      if (!mounted) return;
      setPantryItems(readLocalPantry().filter((i) => i.status === 'active'));
      setSavedCount(readLocalCookbook().length);
    }

    void load();
    const listener = () => {
      void load();
    };
    window.addEventListener(PANTRY_CHANGE_EVENT, listener);
    return () => {
      mounted = false;
      window.removeEventListener(PANTRY_CHANGE_EVENT, listener);
    };
  }, [supabaseReady]);

  const expiring = sortByExpiryUrgency(
    pantryItems.filter((item) => isExpiringAlert(item.expiryDate))
  );

  const expiringNamesQuery = encodeURIComponent(
    expiring.map((i) => i.name).slice(0, 12).join(',')
  );

  const stats = [
    {
      label: t('dashboard.statExpiring'),
      value: String(expiring.length),
      icon: AlertCircle,
      tone: 'bg-amber-soft text-amber-warm',
    },
    {
      label: t('dashboard.statPantry'),
      value: String(pantryItems.length),
      icon: Refrigerator,
      tone: 'bg-olive-soft text-olive',
    },
    {
      label: t('dashboard.statSaved'),
      value: String(savedCount),
      icon: Bookmark,
      tone: 'bg-terracotta-soft text-terracotta',
    },
    {
      label: t('dashboard.statQuota'),
      value: '10 / 10',
      icon: Sparkles,
      tone: 'bg-cream-dark text-ink',
    },
  ];

  const cuisines = [
    t('landing.cuisineAlgerian'),
    t('landing.cuisineArabic'),
    t('landing.cuisineMediterranean'),
    t('landing.cuisineInternational'),
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('dashboard.greeting')}
        </h1>
        <p className="text-base text-ink-muted">{t('dashboard.subGreeting')}</p>
      </div>

      {/* Primary CTA Banner */}
      <section className="card-editorial flex flex-col items-start justify-between gap-6 bg-olive p-6 text-cream sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold text-cream">
            <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('nav.cook')}</span>
          </div>
          <h2 className="text-xl font-bold sm:text-2xl">
            {t('dashboard.quickCookTitle')}
          </h2>
          <p className="text-sm leading-relaxed text-cream/85 sm:text-base">
            {t('dashboard.quickCookDesc')}
          </p>
        </div>

        <Link
          href={
            expiring.length > 0
              ? `/cook?ingredients=${expiringNamesQuery}`
              : '/cook'
          }
          className={buttonClasses({
            variant: 'accent',
            size: 'lg',
            className: 'shrink-0',
          })}
        >
          {expiring.length > 0
            ? t('pantry.cookExpiringBtn', { count: expiring.length })
            : t('dashboard.quickCookCta')}
          <ArrowIcon className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card-editorial flex flex-col gap-3 p-5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink">{value}</p>
              <p className="mt-0.5 text-xs font-medium text-ink-subtle">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Expiring Soon + Cuisine Moods */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="card-editorial space-y-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-ink">
              {t('dashboard.expiringTitle')}
            </h2>
            <Link
              href="/pantry"
              className="text-sm font-semibold text-olive hover:underline"
            >
              {t('nav.pantry')}
            </Link>
          </div>

          {expiring.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-strong bg-cream/60 p-5 text-sm leading-relaxed text-ink-muted">
              {t('dashboard.expiringEmpty')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {expiring.slice(0, 5).map((item) => {
                const info = getExpiryInfo(item.expiryDate);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface-warm px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-ink">{item.name}</span>
                    <span
                      className={
                        info.state === 'expired'
                          ? 'rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger'
                          : 'rounded-full bg-amber-soft px-2.5 py-0.5 text-xs font-semibold text-amber-warm'
                      }
                    >
                      {info.state === 'expired'
                        ? t('pantry.statusExpired', {
                            count: Math.abs(info.daysLeft ?? 0),
                          })
                        : info.daysLeft === 0
                          ? t('pantry.statusToday')
                          : t('pantry.statusDaysLeft', {
                              count: info.daysLeft ?? 0,
                            })}
                    </span>
                  </div>
                );
              })}

              <Link
                href={`/cook?ingredients=${expiringNamesQuery}`}
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'mt-2',
                })}
              >
                <ChefHat className="h-4 w-4 text-terracotta" aria-hidden="true" />
                {t('pantry.cookExpiringBtn', { count: expiring.length })}
              </Link>
            </div>
          )}
        </div>

        <div className="card-editorial space-y-4 p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-ink">
            {t('dashboard.recentCuisines')}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {cuisines.map((c) => (
              <Link
                key={c}
                href="/cook"
                className="rounded-full border border-border-warm bg-cream px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-olive hover:bg-olive-soft hover:text-olive"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
