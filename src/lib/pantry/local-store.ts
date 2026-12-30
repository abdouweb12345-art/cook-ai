'use client';

import type { PantryRecord } from '@/lib/validators/pantry';

const STORAGE_KEY = 'pantryai_local_pantry_v1';
export const PANTRY_CHANGE_EVENT = 'pantryai:pantry-updated';

export function readLocalPantry(): PantryRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PantryRecord[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalPantry(items: PantryRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(PANTRY_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function addLocalPantryItem(
  input: Omit<PantryRecord, 'id' | 'status' | 'updatedAt'>
): PantryRecord {
  const existing = readLocalPantry();
  const item: PantryRecord = {
    ...input,
    id: `local-p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'active',
    updatedAt: new Date().toISOString(),
  };
  writeLocalPantry([item, ...existing]);
  return item;
}

export function updateLocalPantryItem(
  id: string,
  patch: Partial<Omit<PantryRecord, 'id'>>
): PantryRecord[] {
  const updated = readLocalPantry().map((item) =>
    item.id === id
      ? { ...item, ...patch, updatedAt: new Date().toISOString() }
      : item
  );
  writeLocalPantry(updated);
  return updated;
}

export function deleteLocalPantryItem(id: string): PantryRecord[] {
  const filtered = readLocalPantry().filter((item) => item.id !== id);
  writeLocalPantry(filtered);
  return filtered;
}
