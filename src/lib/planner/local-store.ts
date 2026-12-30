'use client';

import type { SavedMealPlanRecord } from '@/lib/validators/planner';

const STORAGE_KEY = 'pantryai_local_meal_plans_v1';

export function readLocalMealPlans(): SavedMealPlanRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedMealPlanRecord[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalMealPlans(plans: SavedMealPlanRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  } catch {
    // Ignore quota issues
  }
}

export function saveLocalMealPlan(
  record: Omit<SavedMealPlanRecord, 'id' | 'createdAt'>
): SavedMealPlanRecord {
  const existing = readLocalMealPlans();
  const created: SavedMealPlanRecord = {
    ...record,
    id: `local-plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  writeLocalMealPlans([created, ...existing].slice(0, 10));
  return created;
}

export function deleteLocalMealPlan(id: string): SavedMealPlanRecord[] {
  const next = readLocalMealPlans().filter((p) => p.id !== id);
  writeLocalMealPlans(next);
  return next;
}
