'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertCircle,
  ChefHat,
  Info,
  Loader2,
  Plus,
  Refrigerator,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { saveRecipeLocally } from '@/lib/cookbook/local-store';
import { isExpiringAlert } from '@/lib/pantry/expiry';
import { readLocalPantry } from '@/lib/pantry/local-store';
import type { Cuisine } from '@/types/database';
import type { PantryRecord } from '@/lib/validators/pantry';
import type { RecipeResult } from '@/lib/validators/recipe';
import { cn } from '@/lib/utils';

const QUICK_STAPLES: Record<string, string[]> = {
  ar: [
    'بطاطا',
    'بصل',
    'طماطم',
    'بيض',
    'ثوم',
    'صدر دجاج',
    'أرز',
    'معكرونة',
    'عدس',
    'حمص',
    'تونة معلبة',
    'جزر',
    'فلفل حلو',
    'معدنوس',
    'زيت زيتون',
    'فرينة',
  ],
  fr: [
    'Pomme de terre',
    'Oignon',
    'Tomate',
    'Œufs',
    'Ail',
    'Poulet',
    'Riz',
    'Pâtes',
    'Lentilles',
    'Pois chiches',
    'Thon',
    'Carotte',
    'Poivron',
    'Persil',
    "Huile d'olive",
    'Farine',
  ],
  en: [
    'Potato',
    'Onion',
    'Tomato',
    'Eggs',
    'Garlic',
    'Chicken',
    'Rice',
    'Pasta',
    'Lentils',
    'Chickpeas',
    'Canned tuna',
    'Carrot',
    'Bell pepper',
    'Parsley',
    'Olive oil',
    'Flour',
  ],
};

interface CookWorkspaceProps {
  supabaseReady: boolean;
}

export function CookWorkspace({ supabaseReady }: CookWorkspaceProps) {
  const t = useTranslations();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const staples = QUICK_STAPLES[locale] ?? QUICK_STAPLES.ar;

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(
    staples.slice(0, 4)
  );
  const [pantryItems, setPantryItems] = useState<PantryRecord[]>([]);
  const [inputValue, setInputValue] = useState('');

  // Pre-load ingredients when navigated from Pantry or Dashboard (?ingredients=...)
  useEffect(() => {
    const raw = searchParams.get('ingredients');
    if (raw) {
      const parsed = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length > 0) {
        setSelectedIngredients(Array.from(new Set(parsed)));
      }
    }
  }, [searchParams]);

  // Load pantry items so user can pull directly into the generator
  useEffect(() => {
    let mounted = true;
    async function loadPantry() {
      if (supabaseReady) {
        try {
          const res = await fetch('/api/pantry');
          if (res.ok) {
            const data = await res.json();
            if (data.mode === 'supabase' && mounted) {
              setPantryItems(data.items ?? []);
              return;
            }
          }
        } catch {
          // Fallback to local pantry
        }
      }
      if (mounted) {
        setPantryItems(readLocalPantry().filter((i) => i.status === 'active'));
      }
    }
    void loadPantry();
    return () => {
      mounted = false;
    };
  }, [supabaseReady]);

  const expiringPantry = pantryItems.filter((i) =>
    isExpiringAlert(i.expiryDate)
  );
  const [cuisine, setCuisine] = useState<Cuisine | 'any'>('any');
  const [servings, setServings] = useState(4);
  const [maxMinutes, setMaxMinutes] = useState<string>('');
  const [exclusionsText, setExclusionsText] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RecipeResult[]>([]);
  const [meta, setMeta] = useState<{
    provider: string;
    cacheHit: boolean;
    quota: { used: number; limit: number; remaining: number };
  } | null>(null);
  const [savedTitles, setSavedTitles] = useState<Set<string>>(new Set());

  const cuisineOptions: { value: Cuisine | 'any'; label: string }[] = [
    { value: 'any', label: t('cook.cuisineAny') },
    { value: 'algerian', label: t('landing.cuisineAlgerian') },
    { value: 'arabic', label: t('landing.cuisineArabic') },
    { value: 'mediterranean', label: t('landing.cuisineMediterranean') },
    { value: 'international', label: t('landing.cuisineInternational') },
  ];

  function addIngredient(raw: string) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    setSelectedIngredients((prev) =>
      prev.some((item) => item.toLowerCase() === cleaned.toLowerCase())
        ? prev
        : [...prev, cleaned]
    );
    setInputValue('');
    setError(null);
  }

  function toggleStaple(item: string) {
    setSelectedIngredients((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
    setError(null);
  }

  function removeIngredient(item: string) {
    setSelectedIngredients((prev) => prev.filter((x) => x !== item));
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    if (selectedIngredients.length === 0) {
      setError(t('cook.emptySelection'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const exclusions = exclusionsText
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await fetch('/api/recipes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          cuisine,
          servings,
          maxMinutes: maxMinutes ? Number(maxMinutes) : undefined,
          dietaryExclusions: exclusions,
          locale,
          count: 3,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setError(t('cook.errorAuth'));
        } else if (response.status === 429) {
          setError(t('cook.errorQuota'));
        } else if (response.status === 503 || data?.code === 'AI_BUSY') {
          setError(
            locale === 'ar'
              ? 'الذكاء الاصطناعي يشهد ضغطاً مؤقتاً الآن. انتظر بضع ثوانٍ ثم اضغط «اقترح لي وصفات» مرة أخرى.'
              : locale === 'fr'
                ? 'Le modèle IA est temporairement surchargé. Réessayez dans quelques secondes.'
                : 'The AI model is temporarily busy. Please try again in a few seconds.'
          );
        } else {
          setError(t('cook.errorGeneric'));
        }
        return;
      }

      setResults(data.recipes ?? []);
      setMeta({
        provider: data.provider,
        cacheHit: Boolean(data.cacheHit),
        quota: data.quota,
      });
    } catch {
      setError(t('cook.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveRecipe(recipe: RecipeResult, collectionName: string) {
    if (supabaseReady) {
      const response = await fetch('/api/cookbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipe,
          collectionName,
          locale,
        }),
      });
      if (!response.ok) {
        // Gracefully fallback to local preview save if user isn't signed in yet
        saveRecipeLocally(recipe, collectionName);
      }
    } else {
      saveRecipeLocally(recipe, collectionName);
    }

    setSavedTitles((prev) => {
      const next = new Set(prev);
      next.add(recipe.title);
      return next;
    });
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full bg-olive-soft px-3 py-1 text-xs font-semibold text-olive">
          <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('nav.cook')}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('cook.title')}
        </h1>
        <p className="max-w-2xl text-base text-ink-muted">
          {t('cook.subtitle')}
        </p>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleGenerate}
        className="card-editorial space-y-6 p-5 sm:p-7"
      >
        {/* Add custom ingredient */}
        <div className="space-y-2">
          <label
            htmlFor="ingredient-input"
            className="block text-sm font-semibold text-ink"
          >
            {t('cook.inputLabel')}
          </label>
          <div className="flex gap-2">
            <input
              id="ingredient-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addIngredient(inputValue);
                }
              }}
              placeholder={t('cook.inputPlaceholder')}
              className="h-11 flex-1 rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none focus:ring-2 focus:ring-olive/20"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => addIngredient(inputValue)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('cook.addBtn')}
            </Button>
          </div>
        </div>

        {/* Selected Chips */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-subtle">
              {t('cook.selectedLabel', { count: selectedIngredients.length })}
            </span>
            {selectedIngredients.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIngredients([])}
                className="cursor-pointer text-xs font-semibold text-terracotta hover:underline"
              >
                {t('cook.clearAll')}
              </button>
            )}
          </div>
          {selectedIngredients.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedIngredients.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-olive px-3 py-1.5 text-sm font-medium text-cream"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeIngredient(item)}
                    className="cursor-pointer rounded-full p-0.5 text-cream/80 hover:bg-cream/20 hover:text-cream"
                    aria-label={item}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Quick Staples */}
        <div className="space-y-3 border-t border-border-warm pt-4">
          {pantryItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelectedIngredients(
                    Array.from(new Set(pantryItems.map((i) => i.name)))
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-olive/30 bg-olive-soft px-3.5 py-1.5 text-xs font-semibold text-olive hover:bg-olive hover:text-cream"
              >
                <Refrigerator className="h-3.5 w-3.5" aria-hidden="true" />
                {t('pantry.pullFromPantry')} ({pantryItems.length})
              </button>
              {expiringPantry.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIngredients(
                      Array.from(new Set(expiringPantry.map((i) => i.name)))
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-warm/30 bg-amber-soft px-3.5 py-1.5 text-xs font-semibold text-amber-warm hover:bg-terracotta hover:text-cream"
                >
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('pantry.pullExpiring', { count: expiringPantry.length })}
                </button>
              )}
            </div>
          )}

          <span className="block text-xs font-semibold text-ink-subtle">
            {t('cook.quickStaples')}
          </span>
          <div className="flex flex-wrap gap-2">
            {staples.map((staple) => {
              const active = selectedIngredients.includes(staple);
              return (
                <button
                  key={staple}
                  type="button"
                  onClick={() => toggleStaple(staple)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-olive bg-olive-soft text-olive'
                      : 'border-border-warm bg-cream text-ink-muted hover:border-olive/50 hover:text-ink'
                  )}
                >
                  {staple}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <div className="grid gap-4 border-t border-border-warm pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label
              htmlFor="cook-cuisine"
              className="block text-xs font-semibold text-ink-muted"
            >
              {t('cook.cuisineLabel')}
            </label>
            <select
              id="cook-cuisine"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value as Cuisine | 'any')}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              {cuisineOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cook-servings"
              className="block text-xs font-semibold text-ink-muted"
            >
              {t('cook.servingsLabel')}
            </label>
            <input
              id="cook-servings"
              type="number"
              min={1}
              max={16}
              value={servings}
              onChange={(e) => setServings(Number(e.target.value) || 1)}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cook-time"
              className="block text-xs font-semibold text-ink-muted"
            >
              {t('cook.maxTimeLabel')}
            </label>
            <select
              id="cook-time"
              value={maxMinutes}
              onChange={(e) => setMaxMinutes(e.target.value)}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              <option value="">{t('cook.maxTimeAny')}</option>
              <option value="20">20</option>
              <option value="30">30</option>
              <option value="45">45</option>
              <option value="60">60</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cook-exclusions"
              className="block text-xs font-semibold text-ink-muted"
            >
              {t('cook.exclusionsLabel')}
            </label>
            <input
              id="cook-exclusions"
              type="text"
              value={exclusionsText}
              onChange={(e) => setExclusionsText(e.target.value)}
              placeholder={t('cook.exclusionsPlaceholder')}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Button type="submit" size="lg" variant="accent" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? t('cook.generating') : t('cook.generateBtn')}
          </Button>

          {meta && (
            <span className="text-xs font-medium text-ink-subtle">
              {t('cook.quotaLabel', {
                remaining: meta.quota.remaining,
                limit: meta.quota.limit,
              })}
            </span>
          )}
        </div>
      </form>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="card-editorial animate-pulse space-y-3 p-6"
            >
              <div className="h-4 w-24 rounded-full bg-cream-dark" />
              <div className="h-6 w-2/3 rounded-lg bg-cream-dark" />
              <div className="h-4 w-full rounded-lg bg-cream-dark" />
            </div>
          ))}
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-ink">
              {t('cook.resultsTitle', { count: results.length })}
            </h2>
          </div>

          {meta?.provider === 'mock' && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-olive/20 bg-olive-soft/60 px-4 py-3 text-xs leading-relaxed text-ink">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
              <span>{t('cook.mockNotice')}</span>
            </div>
          )}

          {meta && meta.provider !== 'mock' && !meta.cacheHit && (
            <div className="inline-flex items-center gap-2 rounded-full border border-olive/25 bg-olive-soft px-3.5 py-1.5 text-xs font-semibold text-olive">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {meta.provider === 'gemini' ? 'Gemini Live' : meta.provider}
              </span>
            </div>
          )}

          {meta?.cacheHit && (
            <div className="rounded-2xl border border-border-warm bg-surface px-4 py-2.5 text-xs font-medium text-olive">
              {t('cook.cacheHit')}
            </div>
          )}

          <div className="space-y-5">
            {results.map((recipe, idx) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                defaultExpanded={idx === 0}
                saved={savedTitles.has(recipe.title)}
                onSave={(col) => handleSaveRecipe(recipe, col)}
              />
            ))}
          </div>

          <p className="text-xs leading-relaxed text-ink-subtle">
            {t('cook.safetyNote')}
          </p>
        </section>
      )}
    </div>
  );
}
