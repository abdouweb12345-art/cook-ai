'use client';

import type { GeneratedRecipe } from '@/lib/validators/recipe';

export interface LocalSavedRecipe {
  id: string;
  collection: string;
  savedAt: string;
  recipe: GeneratedRecipe;
}

const STORAGE_KEY = 'pantryai_local_cookbook_v1';
const COLLECTIONS_KEY = 'pantryai_local_collections_v1';

export function readLocalCookbook(): LocalSavedRecipe[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LocalSavedRecipe[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalCookbook(items: LocalSavedRecipe[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function readLocalCollections(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COLLECTIONS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalCollections(collections: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
  } catch {
    // Ignore storage quota issues
  }
}

export function saveRecipeLocally(
  recipe: GeneratedRecipe,
  collection: string
): LocalSavedRecipe {
  const existing = readLocalCookbook();
  const duplicate = existing.find((item) => item.recipe.title === recipe.title);
  if (duplicate) {
    return duplicate;
  }

  const entry: LocalSavedRecipe = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    collection,
    savedAt: new Date().toISOString(),
    recipe,
  };

  writeLocalCookbook([entry, ...existing]);

  if (collection) {
    const cols = readLocalCollections();
    if (!cols.includes(collection)) {
      writeLocalCollections([...cols, collection]);
    }
  }

  return entry;
}

export function removeRecipeLocally(id: string): void {
  const next = readLocalCookbook().filter((item) => item.id !== id);
  writeLocalCookbook(next);
}
