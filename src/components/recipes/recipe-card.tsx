'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Repeat2,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { GeneratedRecipe } from '@/lib/validators/recipe';
import { cn } from '@/lib/utils';

interface RecipeCardProps {
  recipe: GeneratedRecipe & {
    match_count?: number;
    missing_count?: number;
  };
  defaultExpanded?: boolean;
  saved?: boolean;
  collectionTag?: string;
  onSave?: (collectionName: string) => Promise<void> | void;
  onRemove?: () => Promise<void> | void;
}

export function RecipeCard({
  recipe,
  defaultExpanded = false,
  saved = false,
  collectionTag,
  onSave,
  onRemove,
}: RecipeCardProps) {
  const t = useTranslations();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showSaveRow, setShowSaveRow] = useState(false);
  const [collectionName, setCollectionName] = useState('');
  const [saving, setSaving] = useState(false);

  const totalMinutes = recipe.prep_minutes + recipe.cook_minutes;
  const ownedCount =
    recipe.match_count ?? recipe.ingredients.filter((i) => i.owned).length;
  const missingCount =
    recipe.missing_count ??
    recipe.ingredients.filter((i) => !i.owned && !i.optional).length;

  const cuisineLabel = {
    algerian: t('landing.cuisineAlgerian'),
    arabic: t('landing.cuisineArabic'),
    mediterranean: t('landing.cuisineMediterranean'),
    international: t('landing.cuisineInternational'),
  }[recipe.cuisine];

  const difficultyLabel = {
    easy: t('cook.difficultyEasy'),
    medium: t('cook.difficultyMedium'),
    hard: t('cook.difficultyHard'),
  }[recipe.difficulty];

  const costLabel = {
    low: t('cook.costLow'),
    medium: t('cook.costMedium'),
    high: t('cook.costHigh'),
  }[recipe.est_cost_tier];

  async function handleConfirmSave() {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(collectionName.trim() || t('cook.defaultCollection'));
      setShowSaveRow(false);
      setCollectionName('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="card-editorial overflow-hidden transition-shadow hover:shadow-[var(--shadow-card)]">
      {/* Header Summary */}
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-nowrap sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-olive-soft px-2.5 py-0.5 text-xs font-semibold text-olive">
                {cuisineLabel}
              </span>
              {collectionTag && (
                <span className="rounded-full bg-terracotta-soft px-2.5 py-0.5 text-xs font-semibold text-terracotta">
                  {collectionTag}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold leading-snug text-ink">
              {recipe.title}
            </h3>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
              {recipe.summary}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onSave && (
              <Button
                type="button"
                variant={saved ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => {
                  if (saved) return;
                  setShowSaveRow((v) => !v);
                }}
                disabled={saved || saving}
              >
                {saved ? (
                  <BookmarkCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
                {saved ? t('cook.savedBtn') : t('cook.saveBtn')}
              </Button>
            )}
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRemove}
                aria-label={t('cookbook.deleteBtn')}
                className="text-danger hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t('cookbook.deleteBtn')}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Inline Save-to-Collection prompt */}
        {showSaveRow && onSave && !saved && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-olive/20 bg-olive-soft/50 p-3">
            <input
              type="text"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
              placeholder={t('cook.collectionPlaceholder')}
              className="h-9 min-w-[180px] flex-1 rounded-lg border border-border-warm bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:outline-none"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmSave}
              disabled={saving}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('common.save')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowSaveRow(false)}
            >
              {t('common.cancel')}
            </Button>
          </div>
        )}

        {/* Meta Badges */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
            {t('cook.totalTime', { count: totalMinutes })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
            {difficultyLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
            {t('common.people', { count: recipe.servings })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5 text-amber-warm" aria-hidden="true" />
            {costLabel}
          </span>
        </div>

        {/* Owned vs Missing Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-olive-soft px-3 py-1 text-xs font-semibold text-olive">
              {t('cook.matchedBadge', { owned: ownedCount })}
            </span>
            {missingCount === 0 ? (
              <span className="rounded-full bg-cream-dark px-3 py-1 text-xs font-semibold text-ink">
                {t('cook.allOwned')}
              </span>
            ) : (
              <span className="rounded-full bg-amber-soft px-3 py-1 text-xs font-semibold text-amber-warm">
                {t('cook.missingBadge', { missing: missingCount })}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-olive hover:underline"
          >
            {expanded ? t('cook.hideDetails') : t('cook.viewDetails')}
            {expanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="grid gap-6 border-t border-border-warm bg-surface-warm p-5 sm:p-6 lg:grid-cols-12">
          {/* Ingredients */}
          <div className="space-y-3 lg:col-span-5">
            <h4 className="text-sm font-bold text-ink">
              {t('cook.ingredientsHeading')}
            </h4>
            <ul className="space-y-2">
              {recipe.ingredients.map((ing, idx) => (
                <li
                  key={`${ing.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        ing.owned
                          ? 'bg-olive'
                          : ing.optional
                            ? 'bg-ink-subtle/50'
                            : 'bg-amber-warm'
                      )}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-ink">{ing.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-ink-muted">
                      {ing.amount} {ing.unit ?? ''}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        ing.owned
                          ? 'bg-olive-soft text-olive'
                          : ing.optional
                            ? 'bg-cream-dark text-ink-subtle'
                            : 'bg-amber-soft text-amber-warm'
                      )}
                    >
                      {ing.owned
                        ? t('cook.ownedTag')
                        : ing.optional
                          ? t('cook.optionalTag')
                          : t('cook.missingTag')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Steps + Substitutions */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-ink">
                  {t('cook.stepsHeading')}
                </h4>
                <span className="text-xs text-ink-subtle">
                  {t('cook.prepTime', { count: recipe.prep_minutes })} •{' '}
                  {t('cook.cookTime', { count: recipe.cook_minutes })}
                </span>
              </div>
              <ol className="space-y-2.5">
                {recipe.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive text-xs font-bold text-cream">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {recipe.substitutions.length > 0 && (
              <div className="space-y-2.5 rounded-2xl border border-amber-warm/25 bg-amber-soft/55 p-4">
                <h4 className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                  <Repeat2 className="h-4 w-4 text-amber-warm" aria-hidden="true" />
                  {t('cook.subsHeading')}
                </h4>
                <ul className="space-y-2 text-sm text-ink">
                  {recipe.substitutions.map((sub, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span className="font-semibold text-amber-warm">
                        {sub.missing}:
                      </span>{' '}
                      <span>{sub.alternatives.join(' • ')}</span>
                      {sub.note && (
                        <span className="text-ink-muted"> — {sub.note}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
