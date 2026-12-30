'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertCircle,
  Check,
  ChefHat,
  Info,
  Pencil,
  Plus,
  Refrigerator,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import {
  CATEGORY_ORDER,
  PANTRY_CATALOG,
  suggestedExpiryIsoDate,
  type StapleCatalogItem,
} from '@/lib/pantry/catalog';
import {
  getExpiryInfo,
  isExpiringAlert,
  sortByExpiryUrgency,
} from '@/lib/pantry/expiry';
import {
  addLocalPantryItem,
  deleteLocalPantryItem,
  readLocalPantry,
  updateLocalPantryItem,
} from '@/lib/pantry/local-store';
import type { PantryRecord } from '@/lib/validators/pantry';
import type { IngredientCategory, Locale } from '@/types/database';
import { cn } from '@/lib/utils';

interface PantryWorkspaceProps {
  supabaseReady: boolean;
}

export function PantryWorkspace({ supabaseReady }: PantryWorkspaceProps) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();

  const [items, setItems] = useState<PantryRecord[]>([]);
  const [usingLocal, setUsingLocal] = useState(!supabaseReady);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<IngredientCategory>('produce');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  // Quick-add & filter state
  const [quickCat, setQuickCat] = useState<IngredientCategory>('produce');
  const [filterTab, setFilterTab] = useState<'all' | 'expiring'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (supabaseReady) {
        try {
          const res = await fetch('/api/pantry');
          if (res.ok) {
            const data = await res.json();
            if (data.mode === 'supabase' && mounted) {
              setItems(data.items ?? []);
              setUsingLocal(false);
              return;
            }
          }
        } catch {
          // Fall back to local storage preview
        }
      }
      if (mounted) {
        setItems(readLocalPantry().filter((i) => i.status === 'active'));
        setUsingLocal(true);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [supabaseReady]);

  function resetForm() {
    setEditingId(null);
    setName('');
    setCategory('produce');
    setQuantity('');
    setUnit('');
    setExpiryDate('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) return;

    const payload = {
      name: cleanedName,
      category,
      quantity: quantity ? Number(quantity) : null,
      unit: unit.trim() || null,
      expiryDate: expiryDate || null,
    };

    if (editingId) {
      if (!usingLocal) {
        await fetch(`/api/pantry/${encodeURIComponent(editingId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...item, ...payload, updatedAt: new Date().toISOString() }
              : item
          )
        );
      } else {
        const next = updateLocalPantryItem(editingId, payload);
        setItems(next.filter((i) => i.status === 'active'));
      }
      resetForm();
      return;
    }

    if (!usingLocal) {
      const res = await fetch('/api/pantry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.item) {
          setItems((prev) => [data.item, ...prev]);
          resetForm();
          return;
        }
      }
    }

    const created = addLocalPantryItem(payload);
    setItems((prev) => [created, ...prev]);
    resetForm();
  }

  async function handleQuickAdd(staple: StapleCatalogItem) {
    const label = staple.name[locale];
    const alreadyExists = items.some(
      (i) => i.name.toLowerCase() === label.toLowerCase()
    );
    if (alreadyExists) return;

    const payload = {
      name: label,
      category: staple.category,
      quantity: 1,
      unit: staple.defaultUnit[locale],
      expiryDate:
        staple.typicalShelfLifeDays <= 30
          ? suggestedExpiryIsoDate(staple.typicalShelfLifeDays)
          : null,
    };

    if (!usingLocal) {
      const res = await fetch('/api/pantry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.item) {
          setItems((prev) => [data.item, ...prev]);
          return;
        }
      }
    }

    const created = addLocalPantryItem(payload);
    setItems((prev) => [created, ...prev]);
  }

  async function handleMarkConsumed(id: string) {
    if (!usingLocal) {
      await fetch(`/api/pantry/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'consumed' }),
      });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      const next = updateLocalPantryItem(id, { status: 'consumed' });
      setItems(next.filter((i) => i.status === 'active'));
    }
  }

  async function handleDelete(id: string) {
    if (!usingLocal) {
      await fetch(`/api/pantry/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      const next = deleteLocalPantryItem(id);
      setItems(next.filter((i) => i.status === 'active'));
    }
  }

  function startEdit(item: PantryRecord) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity ? String(item.quantity) : '');
    setUnit(item.unit ?? '');
    setExpiryDate(item.expiryDate ?? '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const expiringItems = useMemo(
    () =>
      sortByExpiryUrgency(items.filter((i) => isExpiringAlert(i.expiryDate))),
    [items]
  );
  const urgentCount = useMemo(
    () =>
      items.filter((i) => getExpiryInfo(i.expiryDate).state === 'urgent').length,
    [items]
  );
  const expiredCount = useMemo(
    () =>
      items.filter((i) => getExpiryInfo(i.expiryDate).state === 'expired')
        .length,
    [items]
  );

  const visibleItems = useMemo(() => {
    const base = filterTab === 'expiring' ? expiringItems : sortByExpiryUrgency(items);
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((i) => i.name.toLowerCase().includes(q));
  }, [filterTab, expiringItems, items, search]);

  const quickStaplesForCat = PANTRY_CATALOG.filter(
    (item) => item.category === quickCat
  );

  function goToCookWith(list: PantryRecord[]) {
    const names = list.map((i) => i.name).slice(0, 12);
    const qs = encodeURIComponent(names.join(','));
    router.push(`/cook?ingredients=${qs}`);
  }

  function renderExpiryBadge(dateStr: string | null) {
    const info = getExpiryInfo(dateStr);
    if (info.state === 'expired') {
      return (
        <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
          {t('pantry.statusExpired', { count: Math.abs(info.daysLeft ?? 0) })}
        </span>
      );
    }
    if (info.state === 'urgent') {
      return (
        <span className="rounded-full bg-amber-soft px-2.5 py-0.5 text-xs font-semibold text-amber-warm">
          {info.daysLeft === 0
            ? t('pantry.statusToday')
            : t('pantry.statusDaysLeft', { count: info.daysLeft ?? 0 })}
        </span>
      );
    }
    if (info.state === 'soon') {
      return (
        <span className="rounded-full bg-amber-soft/65 px-2.5 py-0.5 text-xs font-medium text-amber-warm">
          {t('pantry.statusDaysLeft', { count: info.daysLeft ?? 0 })}
        </span>
      );
    }
    if (info.state === 'fresh') {
      return (
        <span className="rounded-full bg-olive-soft px-2.5 py-0.5 text-xs font-medium text-olive">
          {t('pantry.statusDaysLeft', { count: info.daysLeft ?? 0 })}
        </span>
      );
    }
    return (
      <span className="rounded-full bg-cream-dark px-2.5 py-0.5 text-xs font-medium text-ink-subtle">
        {t('pantry.statusNoDate')}
      </span>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header + Primary Cook CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-soft px-3 py-1 text-xs font-semibold text-amber-warm">
            <Refrigerator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('nav.pantry')}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('pantry.title')}
          </h1>
          <p className="max-w-2xl text-base text-ink-muted">
            {t('pantry.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {expiringItems.length > 0 && (
            <Button
              type="button"
              variant="accent"
              size="md"
              onClick={() => goToCookWith(expiringItems)}
            >
              <ChefHat className="h-4 w-4" aria-hidden="true" />
              {t('pantry.cookExpiringBtn', { count: expiringItems.length })}
            </Button>
          )}
          {items.length > 0 && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => goToCookWith(items)}
            >
              {t('pantry.cookAllBtn')}
            </Button>
          )}
        </div>
      </div>

      {!supabaseReady && usingLocal && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-olive/20 bg-olive-soft/55 px-4 py-3 text-xs leading-relaxed text-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
          <span>{t('pantry.localModeNote')}</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="card-editorial p-4 sm:p-5">
          <p className="text-2xl font-bold text-ink">{items.length}</p>
          <p className="mt-0.5 text-xs font-medium text-ink-subtle">
            {t('pantry.statTotal')}
          </p>
        </div>
        <div className="card-editorial p-4 sm:p-5">
          <p className="text-2xl font-bold text-amber-warm">{urgentCount}</p>
          <p className="mt-0.5 text-xs font-medium text-ink-subtle">
            {t('pantry.statUrgent')}
          </p>
        </div>
        <div className="card-editorial p-4 sm:p-5">
          <p className="text-2xl font-bold text-danger">{expiredCount}</p>
          <p className="mt-0.5 text-xs font-medium text-ink-subtle">
            {t('pantry.statExpired')}
          </p>
        </div>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="card-editorial space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">
            {editingId ? t('pantry.editBtn') : t('pantry.addTitle')}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {t('common.cancel')}
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1 lg:col-span-2">
            <label htmlFor="pantry-name" className="text-xs font-semibold text-ink-muted">
              {t('pantry.nameLabel')}
            </label>
            <input
              id="pantry-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('pantry.namePlaceholder')}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="pantry-qty" className="text-xs font-semibold text-ink-muted">
              {t('pantry.quantityLabel')} / {t('pantry.unitLabel')}
            </label>
            <div className="flex gap-1.5">
              <input
                id="pantry-qty"
                type="number"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="1"
                className="h-10 w-20 rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-2.5 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
              />
              <input
                type="text"
                aria-label={t('pantry.unitLabel')}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder={locale === 'ar' ? 'كغ' : 'kg'}
                className="h-10 min-w-0 flex-1 rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-2.5 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="pantry-expiry" className="text-xs font-semibold text-ink-muted">
              {t('pantry.expiryLabel')}
            </label>
            <input
              id="pantry-expiry"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="pantry-cat" className="text-xs font-semibold text-ink-muted">
              {t('pantry.categoryLabel')}
            </label>
            <select
              id="pantry-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as IngredientCategory)}
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-2.5 text-sm text-ink focus:border-olive focus:bg-surface focus:outline-none"
            >
              {[...CATEGORY_ORDER, 'other' as const].map((cat) => (
                <option key={cat} value={cat}>
                  {t(`pantry.cat_${cat}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button type="submit" size="md">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {editingId ? t('pantry.saveChanges') : t('pantry.addBtn')}
        </Button>
      </form>

      {/* One-Tap Quick Add Catalog */}
      <section className="card-editorial space-y-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold text-ink">
            {t('pantry.quickAddTitle')}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setQuickCat(cat)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  quickCat === cat
                    ? 'bg-olive text-cream'
                    : 'bg-cream text-ink-muted hover:text-ink'
                )}
              >
                {t(`pantry.cat_${cat}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickStaplesForCat.map((staple) => {
            const label = staple.name[locale];
            const added = items.some(
              (i) => i.name.toLowerCase() === label.toLowerCase()
            );
            return (
              <button
                key={staple.slug}
                type="button"
                onClick={() => handleQuickAdd(staple)}
                disabled={added}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  added
                    ? 'border-olive/25 bg-olive-soft text-olive opacity-80'
                    : 'cursor-pointer border-border-warm bg-cream text-ink hover:border-olive hover:bg-olive-soft/60'
                )}
              >
                {added ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                )}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              filterTab === 'all'
                ? 'bg-olive text-cream'
                : 'border border-border-warm bg-surface text-ink-muted hover:text-ink'
            )}
          >
            {t('pantry.filterAll')} ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('expiring')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              filterTab === 'expiring'
                ? 'bg-terracotta text-cream'
                : 'border border-border-warm bg-surface text-ink-muted hover:text-ink'
            )}
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {t('pantry.filterExpiring')} ({expiringItems.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('pantry.searchPlaceholder')}
            className="h-10 w-full rounded-full border border-border-warm bg-surface ps-9 pe-3 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:outline-none"
          />
        </div>
      </div>

      {/* Inventory List */}
      {visibleItems.length === 0 ? (
        <div className="card-editorial flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-dark text-ink-muted">
            <Refrigerator className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-ink">{t('pantry.emptyTitle')}</h2>
          <p className="max-w-md text-sm text-ink-muted">{t('pantry.emptyDesc')}</p>
        </div>
      ) : (
        <div className="card-editorial divide-y divide-border-warm overflow-hidden">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-ink">{item.name}</span>
                  {renderExpiryBadge(item.expiryDate)}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-subtle">
                  <span>{t(`pantry.cat_${item.category}`)}</span>
                  {(item.quantity || item.unit) && (
                    <span>
                      • {item.quantity ?? ''} {item.unit ?? ''}
                    </span>
                  )}
                  {item.expiryDate && <span>• {item.expiryDate}</span>}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleMarkConsumed(item.id)}
                >
                  <Check className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                  {t('pantry.markConsumed')}
                </Button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={t('pantry.editBtn')}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={t('pantry.deleteBtn')}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface text-danger hover:bg-danger-soft"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
