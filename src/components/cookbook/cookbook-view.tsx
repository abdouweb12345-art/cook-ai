'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Bookmark, ChefHat, FolderPlus, Info } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button, buttonClasses } from '@/components/ui/button';
import { RecipeCard } from '@/components/recipes/recipe-card';
import {
  readLocalCollections,
  readLocalCookbook,
  removeRecipeLocally,
  writeLocalCollections,
  type LocalSavedRecipe,
} from '@/lib/cookbook/local-store';
import type { GeneratedRecipe } from '@/lib/validators/recipe';
import { cn } from '@/lib/utils';

interface CookbookItem {
  id: string;
  collection: string;
  recipe: GeneratedRecipe;
}

interface CookbookViewProps {
  supabaseReady: boolean;
}

export function CookbookView({ supabaseReady }: CookbookViewProps) {
  const t = useTranslations();
  const [items, setItems] = useState<CookbookItem[]>([]);
  const [collections, setCollections] = useState<string[]>([]);
  const [activeCollection, setActiveCollection] = useState<string>('ALL');
  const [newCollection, setNewCollection] = useState('');
  const [usingLocal, setUsingLocal] = useState(!supabaseReady);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (supabaseReady) {
        try {
          const res = await fetch('/api/cookbook');
          if (res.ok) {
            const data = await res.json();
            if (data.mode === 'supabase' && mounted) {
              const cols: Array<{ id: string; name: string }> =
                data.collections ?? [];
              const colMap = new Map(cols.map((c) => [c.id, c.name]));
              const mapped: CookbookItem[] = (data.items ?? []).map(
                (row: {
                  id: string;
                  collection_id: string | null;
                  recipes: {
                    title: string;
                    summary: string;
                    cuisine: GeneratedRecipe['cuisine'];
                    prep_minutes: number;
                    cook_minutes: number;
                    difficulty: GeneratedRecipe['difficulty'];
                    servings: number;
                    est_cost_tier: GeneratedRecipe['est_cost_tier'];
                    ingredients_json: GeneratedRecipe['ingredients'];
                    steps_json: GeneratedRecipe['steps'];
                    substitutions_json: GeneratedRecipe['substitutions'];
                  };
                }) => ({
                  id: row.id,
                  collection:
                    (row.collection_id && colMap.get(row.collection_id)) ||
                    t('cook.defaultCollection'),
                  recipe: {
                    title: row.recipes.title,
                    summary: row.recipes.summary,
                    cuisine: row.recipes.cuisine,
                    prep_minutes: row.recipes.prep_minutes,
                    cook_minutes: row.recipes.cook_minutes,
                    difficulty: row.recipes.difficulty,
                    servings: row.recipes.servings,
                    est_cost_tier: row.recipes.est_cost_tier,
                    ingredients: row.recipes.ingredients_json,
                    steps: row.recipes.steps_json,
                    substitutions: row.recipes.substitutions_json,
                  },
                })
              );
              setItems(mapped);
              setCollections(cols.map((c) => c.name));
              setUsingLocal(false);
              return;
            }
          }
        } catch {
          // Fall back to local storage preview
        }
      }

      if (!mounted) return;
      const localItems: LocalSavedRecipe[] = readLocalCookbook();
      setItems(
        localItems.map((entry) => ({
          id: entry.id,
          collection: entry.collection || t('cook.defaultCollection'),
          recipe: entry.recipe,
        }))
      );
      setCollections(readLocalCollections());
      setUsingLocal(true);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [supabaseReady, t]);

  function handleAddCollection() {
    const trimmed = newCollection.trim();
    if (!trimmed || collections.includes(trimmed)) return;
    const updated = [...collections, trimmed];
    setCollections(updated);
    setNewCollection('');
    if (usingLocal) {
      writeLocalCollections(updated);
    }
  }

  async function handleRemove(id: string) {
    if (!usingLocal) {
      await fetch(`/api/cookbook/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    } else {
      removeRecipeLocally(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  const allCollectionNames = Array.from(
    new Set([...collections, ...items.map((item) => item.collection)])
  );

  const visibleItems =
    activeCollection === 'ALL'
      ? items
      : items.filter((item) => item.collection === activeCollection);

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('nav.cookbook')}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('cookbook.title')}
        </h1>
        <p className="max-w-2xl text-base text-ink-muted">
          {t('cookbook.subtitle')}
        </p>
      </div>

      {!supabaseReady && usingLocal && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-olive/20 bg-olive-soft/55 px-4 py-3 text-xs leading-relaxed text-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
          <span>{t('cookbook.localModeNote')}</span>
        </div>
      )}

      {/* Collection Filters & Creator */}
      <div className="card-editorial flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCollection('ALL')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
              activeCollection === 'ALL'
                ? 'bg-olive text-cream'
                : 'bg-cream text-ink-muted hover:text-ink'
            )}
          >
            {t('cookbook.allFilter')} ({items.length})
          </button>
          {allCollectionNames.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setActiveCollection(col)}
              className={cn(
                'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                activeCollection === col
                  ? 'bg-olive text-cream'
                  : 'bg-cream text-ink-muted hover:text-ink'
              )}
            >
              {col}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newCollection}
            onChange={(e) => setNewCollection(e.target.value)}
            placeholder={t('cookbook.newCollectionPlaceholder')}
            className="h-9 rounded-[var(--radius-control)] border border-border-warm bg-cream/60 px-3 text-xs text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAddCollection}
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('cookbook.addCollection')}
          </Button>
        </div>
      </div>

      {/* Empty State or Cards */}
      {visibleItems.length === 0 ? (
        <div className="card-editorial flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-dark text-ink-muted">
            <Bookmark className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-ink">
              {t('cookbook.emptyTitle')}
            </h2>
            <p className="max-w-md text-sm text-ink-muted">
              {t('cookbook.emptyDesc')}
            </p>
          </div>
          <Link
            href="/cook"
            className={buttonClasses({ variant: 'primary', size: 'md' })}
          >
            <ChefHat className="h-4 w-4" aria-hidden="true" />
            {t('cookbook.goToCook')}
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleItems.map((entry) => (
            <RecipeCard
              key={entry.id}
              recipe={entry.recipe}
              collectionTag={entry.collection}
              onRemove={() => handleRemove(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
