'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Check,
  ChefHat,
  Clock,
  Info,
  Loader2,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button, buttonClasses } from '@/components/ui/button';
import { readLocalPantry } from '@/lib/pantry/local-store';
import {
  deleteLocalMealPlan,
  readLocalMealPlans,
  saveLocalMealPlan,
  writeLocalMealPlans,
} from '@/lib/planner/local-store';
import type {
  GeneratedMealPlan,
  SavedMealPlanRecord,
} from '@/lib/validators/planner';
import type { Cuisine } from '@/types/database';
import { cn } from '@/lib/utils';

interface PlannerWorkspaceProps {
  supabaseReady: boolean;
}

export function PlannerWorkspace({ supabaseReady }: PlannerWorkspaceProps) {
  const t = useTranslations();
  const locale = useLocale();

  const [days, setDays] = useState(3);
  const [servings, setServings] = useState(4);
  const [budgetTier, setBudgetTier] = useState<'low' | 'medium' | 'flexible'>('low');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [currency, setCurrency] = useState<'DZD' | 'EUR' | 'USD'>('DZD');
  const [cuisine, setCuisine] = useState<Cuisine | 'any'>('any');
  const [preferencesNote, setPreferencesNote] = useState('');
  const [usePantry, setUsePantry] = useState(true);
  const [pantryNames, setPantryNames] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<GeneratedMealPlan | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [savedPlans, setSavedPlans] = useState<SavedMealPlanRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setSavedPlans(readLocalMealPlans());
      if (supabaseReady) {
        try {
          const res = await fetch('/api/pantry');
          if (res.ok) {
            const data = await res.json();
            if (data.mode === 'supabase' && mounted) {
              setPantryNames(
                (data.items ?? []).map((i: { name: string }) => i.name)
              );
              return;
            }
          }
        } catch {
          // Fallback to local pantry
        }
      }
      if (mounted) {
        setPantryNames(
          readLocalPantry()
            .filter((i) => i.status === 'active')
            .map((i) => i.name)
        );
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [supabaseReady]);

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setActiveSavedId(null);

    try {
      const response = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          days,
          servings,
          budgetTier,
          budgetAmount: budgetAmount ? Number(budgetAmount) : undefined,
          currency,
          cuisine,
          pantryIngredients: usePantry ? pantryNames : [],
          preferencesNote: preferencesNote.trim() || undefined,
          locale,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(t('planner.errorGeneric'));
        return;
      }

      setActivePlan(data.plan);
      setProvider(data.provider ?? 'mock');
      setCheckedItems(new Set());
    } catch {
      setError(t('planner.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }

  function handleSavePlan() {
    if (!activePlan || activeSavedId) return;
    const saved = saveLocalMealPlan({
      daysCount: days,
      servings,
      budgetTier,
      budgetAmount: budgetAmount ? Number(budgetAmount) : undefined,
      currency,
      checkedItems: Array.from(checkedItems),
      plan: activePlan,
    });
    setActiveSavedId(saved.id);
    setSavedPlans((prev) => [saved, ...prev]);
  }

  function handleDeleteSaved(id: string) {
    const next = deleteLocalMealPlan(id);
    setSavedPlans(next);
    if (activeSavedId === id) {
      setActiveSavedId(null);
    }
  }

  function toggleShoppingItem(item: string) {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);

      if (activeSavedId) {
        const updated = savedPlans.map((p) =>
          p.id === activeSavedId
            ? { ...p, checkedItems: Array.from(next) }
            : p
        );
        setSavedPlans(updated);
        writeLocalMealPlans(updated);
      }
      return next;
    });
  }

  function loadSavedPlan(record: SavedMealPlanRecord) {
    setActivePlan(record.plan);
    setActiveSavedId(record.id);
    setCheckedItems(new Set(record.checkedItems));
    setProvider(null);
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full bg-olive-soft px-3 py-1 text-xs font-semibold text-olive">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('nav.planner')}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('planner.title')}
        </h1>
        <p className="max-w-2xl text-base text-ink-muted">
          {t('planner.subtitle')}
        </p>
      </div>

      {/* Planner Config Form */}
      <form
        onSubmit={handleGenerate}
        className="card-editorial space-y-5 p-5 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label htmlFor="plan-days" className="text-xs font-semibold text-ink-muted">
              {t('planner.daysLabel')}
            </label>
            <select
              id="plan-days"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              {[1, 2, 3, 5, 7].map((d) => (
                <option key={d} value={d}>
                  {t('planner.daysOption', { count: d })}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="plan-servings" className="text-xs font-semibold text-ink-muted">
              {t('planner.servingsLabel')}
            </label>
            <input
              id="plan-servings"
              type="number"
              min={1}
              max={16}
              value={servings}
              onChange={(e) => setServings(Number(e.target.value) || 1)}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="plan-tier" className="text-xs font-semibold text-ink-muted">
              {t('planner.budgetTierLabel')}
            </label>
            <select
              id="plan-tier"
              value={budgetTier}
              onChange={(e) =>
                setBudgetTier(e.target.value as 'low' | 'medium' | 'flexible')
              }
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              <option value="low">{t('planner.tierLow')}</option>
              <option value="medium">{t('planner.tierMedium')}</option>
              <option value="flexible">{t('planner.tierFlexible')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="plan-budget" className="text-xs font-semibold text-ink-muted">
              {t('planner.budgetAmountLabel')}
            </label>
            <div className="flex gap-1.5">
              <input
                id="plan-budget"
                type="number"
                min="0"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder={t('planner.budgetAmountPlaceholder')}
                className="h-10 min-w-0 flex-1 rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
              />
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as 'DZD' | 'EUR' | 'USD')
                }
                className="h-10 w-20 rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-2 text-xs font-semibold text-ink focus:border-olive focus:outline-none"
              >
                <option value="DZD">DZD</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="plan-cuisine" className="text-xs font-semibold text-ink-muted">
              {t('planner.cuisineLabel')}
            </label>
            <select
              id="plan-cuisine"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value as Cuisine | 'any')}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              <option value="any">{t('cook.cuisineAny')}</option>
              <option value="algerian">{t('landing.cuisineAlgerian')}</option>
              <option value="arabic">{t('landing.cuisineArabic')}</option>
              <option value="mediterranean">{t('landing.cuisineMediterranean')}</option>
              <option value="international">{t('landing.cuisineInternational')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="plan-notes" className="text-xs font-semibold text-ink-muted">
              {t('planner.preferencesLabel')}
            </label>
            <input
              id="plan-notes"
              type="text"
              value={preferencesNote}
              onChange={(e) => setPreferencesNote(e.target.value)}
              placeholder={t('planner.preferencesPlaceholder')}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {pantryNames.length > 0 && (
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={usePantry}
              onChange={(e) => setUsePantry(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong accent-olive"
            />
            <span>
              {t('planner.pantryToggle', { count: pantryNames.length })}
            </span>
          </label>
        )}

        {error && (
          <div className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        <Button type="submit" size="lg" variant="accent" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? t('planner.generating') : t('planner.generateBtn')}
        </Button>
      </form>

      {/* Active Generated Plan */}
      {activePlan && (
        <section className="space-y-6">
          <div className="card-editorial space-y-4 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-ink sm:text-2xl">
                  {activePlan.title}
                </h2>
                <p className="text-sm text-ink-muted">{activePlan.summary}</p>
              </div>
              <Button
                type="button"
                variant={activeSavedId ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleSavePlan}
                disabled={Boolean(activeSavedId)}
                className="shrink-0"
              >
                {activeSavedId ? (
                  <BookmarkCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
                {activeSavedId
                  ? t('planner.savedPlanBadge')
                  : t('planner.savePlanBtn')}
              </Button>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-warm/25 bg-amber-soft/60 px-4 py-3 text-sm text-ink">
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-amber-warm" aria-hidden="true" />
              <span>{activePlan.budget_tip}</span>
            </div>

            {provider === 'mock' && (
              <div className="flex items-start gap-2 text-xs text-ink-subtle">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive" aria-hidden="true" />
                <span>{t('planner.mockNotice')}</span>
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Days Grid */}
            <div className="space-y-4 lg:col-span-8">
              {activePlan.days.map((day) => (
                <div key={day.day} className="card-editorial overflow-hidden">
                  <div className="border-b border-border-warm bg-olive-soft/70 px-5 py-3">
                    <h3 className="text-sm font-bold text-olive">
                      {t('planner.dayHeading', { day: day.day })}
                    </h3>
                  </div>
                  <div className="divide-y divide-border-warm">
                    {day.meals.map((meal, idx) => {
                      const cookQuery = encodeURIComponent(
                        [...meal.uses_pantry, ...meal.missing].join(',')
                      );
                      return (
                        <div key={`${day.day}-${meal.slot}-${idx}`} className="space-y-2 p-5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <span className="text-xs font-semibold text-terracotta">
                                {t(`planner.slot_${meal.slot}`)}
                              </span>
                              <h4 className="text-base font-bold text-ink">
                                {meal.title}
                              </h4>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-medium text-ink-muted">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {t('common.minutes', { count: meal.prep_minutes })}
                            </span>
                          </div>

                          <p className="text-sm text-ink-muted">{meal.description}</p>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex flex-wrap gap-1.5 text-xs">
                              {meal.uses_pantry.length > 0 && (
                                <span className="rounded-full bg-olive-soft px-2.5 py-0.5 font-medium text-olive">
                                  {t('planner.usesPantry')}: {meal.uses_pantry.join('، ')}
                                </span>
                              )}
                              {meal.missing.length > 0 && (
                                <span className="rounded-full bg-amber-soft px-2.5 py-0.5 font-medium text-amber-warm">
                                  {t('planner.needsPurchase')}: {meal.missing.join('، ')}
                                </span>
                              )}
                            </div>
                            <Link
                              href={
                                cookQuery ? `/cook?ingredients=${cookQuery}` : '/cook'
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-olive hover:underline"
                            >
                              <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
                              {t('planner.cookThis')}
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Shopping List */}
            <aside className="lg:col-span-4">
              <div className="card-editorial sticky top-6 space-y-4 p-5">
                <h3 className="inline-flex items-center gap-2 text-base font-bold text-ink">
                  <ShoppingBasket className="h-4 w-4 text-terracotta" aria-hidden="true" />
                  {t('planner.shoppingListTitle', {
                    count: activePlan.shopping_list.length,
                  })}
                </h3>

                {activePlan.shopping_list.length === 0 ? (
                  <p className="rounded-xl bg-olive-soft/60 p-4 text-sm text-olive">
                    {t('planner.shoppingEmpty')}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {activePlan.shopping_list.map((item) => {
                      const checked = checkedItems.has(item);
                      return (
                        <li key={item}>
                          <button
                            type="button"
                            onClick={() => toggleShoppingItem(item)}
                            className={cn(
                              'flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-start text-sm transition-colors',
                              checked
                                ? 'border-olive/20 bg-olive-soft/45 text-ink-subtle line-through'
                                : 'border-border-warm bg-surface text-ink hover:bg-cream'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                                checked
                                  ? 'border-olive bg-olive text-cream'
                                  : 'border-border-strong bg-surface'
                              )}
                            >
                              {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                            </span>
                            <span>{item}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <p className="text-[11px] leading-relaxed text-ink-subtle">
                  {t('planner.priceDisclaimer')}
                </p>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Saved Plans */}
      {savedPlans.length > 0 && (
        <section className="space-y-3 border-t border-border-warm pt-6">
          <h2 className="text-lg font-bold text-ink">
            {t('planner.savedPlansTitle')}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedPlans.map((record) => (
              <div
                key={record.id}
                className="card-editorial flex flex-col justify-between gap-3 p-4"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-ink">
                    {record.plan.title}
                  </h3>
                  <p className="text-xs text-ink-subtle">
                    {t('common.people', { count: record.servings })} •{' '}
                    {record.daysCount} d
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadSavedPlan(record)}
                    className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                  >
                    {t('planner.loadPlan')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(record.id)}
                    aria-label={t('planner.deletePlan')}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
