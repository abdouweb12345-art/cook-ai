'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  Lock,
  Refrigerator,
  Unlock,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { isRtlLocale } from '@/i18n/routing';
import { Button, buttonClasses } from '@/components/ui/button';
import { SMART_KITCHEN_TOC } from '@/content/book/toc';
import type { BookChapterSection } from '@/content/book/chapters';
import type { Locale } from '@/types/database';
import { cn } from '@/lib/utils';

const PROGRESS_KEY = 'pantryai_book_progress_v1';

interface BookReaderProps {
  supabaseReady: boolean;
}

export function BookReader({ supabaseReady }: BookReaderProps) {
  const t = useTranslations('book');
  const locale = useLocale() as Locale;
  const rtl = isRtlLocale(locale);
  const NextIcon = rtl ? ArrowLeft : ArrowRight;
  const PrevIcon = rtl ? ArrowRight : ArrowLeft;

  const [activeIndex, setActiveIndex] = useState(0);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [isLocalMode, setIsLocalMode] = useState(!supabaseReady);

  const [sections, setSections] = useState<BookChapterSection[] | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [chapterLocked, setChapterLocked] = useState(false);

  const chapter = SMART_KITCHEN_TOC[activeIndex];
  const isRead = readIds.includes(chapter.id);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PROGRESS_KEY);
      if (saved) setReadIds(JSON.parse(saved) as string[]);
    } catch {
      // Ignore storage error
    }

    let mounted = true;
    async function checkAccess() {
      try {
        const res = await fetch('/api/book/access');
        if (res.ok && mounted) {
          const data = await res.json();
          setHasAccess(Boolean(data.hasFullAccess));
          setIsLocalMode(data.mode === 'local');
        }
      } catch {
        // Default locked
      }
    }
    void checkAccess();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadChapter() {
      setLoadingChapter(true);
      setChapterLocked(false);
      setSections(null);

      try {
        const query = isLocalMode && demoUnlocked ? '?demo=1' : '';
        const res = await fetch(
          `/api/book/chapters/${encodeURIComponent(chapter.id)}${query}`
        );
        if (!mounted) return;

        if (res.status === 403) {
          setChapterLocked(true);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setSections(data.sections ?? []);
          setChapterLocked(false);
        }
      } catch {
        if (mounted) setChapterLocked(true);
      } finally {
        if (mounted) setLoadingChapter(false);
      }
    }
    void loadChapter();
    return () => {
      mounted = false;
    };
  }, [chapter.id, demoUnlocked, isLocalMode]);

  function toggleRead(id: string) {
    setReadIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }

  return (
    <div className="space-y-7">
      {/* Editorial Book Header */}
      <section className="card-editorial flex flex-col justify-between gap-6 bg-olive p-6 text-cream sm:flex-row sm:items-end sm:p-8">
        <div className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold text-cream">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('eyebrow')}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('title')}
          </h1>
          <p className="text-sm leading-relaxed text-cream/85 sm:text-base">
            {t('subtitle')}
          </p>
        </div>

        <div className="shrink-0 space-y-2 rounded-2xl bg-cream/10 px-4 py-3 text-xs">
          <p className="font-semibold">
            {t('progressLabel', {
              done: readIds.length,
              total: SMART_KITCHEN_TOC.length,
            })}
          </p>
          <div className="h-2 w-44 overflow-hidden rounded-full bg-cream/20">
            <div
              className="h-full rounded-full bg-terracotta transition-all"
              style={{
                width: `${(readIds.length / SMART_KITCHEN_TOC.length) * 100}%`,
              }}
            />
          </div>
          {hasAccess && (
            <p className="inline-flex items-center gap-1 text-cream/90">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t('entitledBadge')}
            </p>
          )}
          {!hasAccess && demoUnlocked && (
            <button
              type="button"
              onClick={() => setDemoUnlocked(false)}
              className="cursor-pointer underline text-cream/90"
            >
              {t('demoUnlockedBadge')} — {t('lockAgainBtn')}
            </button>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Table of Contents (public metadata only) */}
        <aside className="lg:col-span-4">
          <div className="card-editorial sticky top-6 space-y-2 p-4">
            <h2 className="px-2 pb-2 text-xs font-bold text-ink-subtle">
              {t('tocTitle')}
            </h2>
            <nav className="space-y-1">
              {SMART_KITCHEN_TOC.map((ch, idx) => {
                const active = idx === activeIndex;
                const chUnlocked = ch.isFreeSample || hasAccess || demoUnlocked;
                const chRead = readIds.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      'flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-start transition-colors',
                      active
                        ? 'bg-olive-soft text-olive'
                        : 'text-ink-muted hover:bg-cream hover:text-ink'
                    )}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <span className="block text-[11px] font-semibold opacity-75">
                        {t('chapterLabel', { number: ch.number })}
                      </span>
                      <span className="block text-sm font-semibold leading-snug">
                        {ch.title[locale]}
                      </span>
                    </div>
                    <span className="mt-1 shrink-0">
                      {chRead ? (
                        <CheckCircle2 className="h-4 w-4 text-olive" aria-hidden="true" />
                      ) : ch.isFreeSample ? (
                        <span className="rounded-full bg-olive/15 px-2 py-0.5 text-[10px] font-bold text-olive">
                          {t('freeBadge')}
                        </span>
                      ) : !chUnlocked ? (
                        <Lock className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Chapter Content / Entitlement Gate */}
        <article className="lg:col-span-8">
          <div className="card-editorial space-y-6 p-6 sm:p-8">
            <div className="space-y-2 border-b border-border-warm pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-terracotta-soft px-3 py-1 text-terracotta">
                  {t('chapterLabel', { number: chapter.number })}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-ink-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('readTime', { count: chapter.readMinutes })}
                </span>
                {chapter.isFreeSample && (
                  <span className="rounded-full bg-olive-soft px-3 py-1 text-olive">
                    {t('freeBadge')}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold leading-snug text-ink">
                {chapter.title[locale]}
              </h2>
              <p className="text-base leading-relaxed text-ink-muted">
                {chapter.summary[locale]}
              </p>
            </div>

            {loadingChapter ? (
              <div className="flex items-center justify-center py-12 text-ink-muted">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
            ) : chapterLocked ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-strong bg-surface-warm px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
                  <Lock className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="max-w-lg space-y-1.5">
                  <h3 className="text-lg font-bold text-ink">{t('gateTitle')}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {t('gateDesc')}
                  </p>
                </div>
                {isLocalMode && (
                  <Button
                    type="button"
                    variant="accent"
                    size="md"
                    onClick={() => setDemoUnlocked(true)}
                  >
                    <Unlock className="h-4 w-4" aria-hidden="true" />
                    {t('demoUnlockBtn')}
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-7">
                {(sections ?? []).map((section, sIdx) => (
                  <section key={sIdx} className="space-y-4">
                    <h3 className="text-lg font-bold text-ink">
                      {section.heading[locale]}
                    </h3>
                    <div className="space-y-3 text-base leading-relaxed text-ink">
                      {section.paragraphs[locale].map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                    </div>

                    {section.checklist && (
                      <ul className="space-y-2.5 rounded-2xl border border-border-warm bg-surface-warm p-5 text-sm text-ink">
                        {section.checklist[locale].map((item, cIdx) => (
                          <li key={cIdx} className="flex items-start gap-2.5">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.tip && (
                      <div className="flex items-start gap-3 rounded-2xl border border-amber-warm/25 bg-amber-soft/65 p-4 text-sm leading-relaxed text-ink">
                        <Lightbulb
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-warm"
                          aria-hidden="true"
                        />
                        <div>
                          <span className="font-bold text-amber-warm">
                            {t('tipLabel')}:{' '}
                          </span>
                          <span>{section.tip[locale]}</span>
                        </div>
                      </div>
                    )}
                  </section>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-5">
                  <Button
                    type="button"
                    variant={isRead ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => toggleRead(chapter.id)}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {isRead ? t('markedReadBtn') : t('markReadBtn')}
                  </Button>

                  <Link
                    href="/pantry"
                    className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                  >
                    <Refrigerator className="h-4 w-4 text-olive" aria-hidden="true" />
                    {t('goToPantryCta')}
                  </Link>
                </div>
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-3 border-t border-border-warm pt-5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              >
                <PrevIcon className="h-4 w-4" aria-hidden="true" />
                {t('prevChapter')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={activeIndex === SMART_KITCHEN_TOC.length - 1}
                onClick={() =>
                  setActiveIndex((i) =>
                    Math.min(SMART_KITCHEN_TOC.length - 1, i + 1)
                  )
                }
              >
                {t('nextChapter')}
                <NextIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
