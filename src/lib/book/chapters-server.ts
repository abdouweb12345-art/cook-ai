import { SMART_KITCHEN_CHAPTERS, type BookChapterSection } from '@/content/book/chapters';
import { SMART_KITCHEN_TOC } from '@/content/book/toc';

/**
 * Server-only loader for full chapter content.
 * Never import this module inside a `'use client'` component.
 */
export function getChapterSectionsServer(id: string): BookChapterSection[] | null {
  const chapter = SMART_KITCHEN_CHAPTERS.find((c) => c.id === id);
  return chapter ? chapter.sections : null;
}

export function getChapterMetaServer(id: string) {
  return SMART_KITCHEN_TOC.find((c) => c.id === id) ?? null;
}
