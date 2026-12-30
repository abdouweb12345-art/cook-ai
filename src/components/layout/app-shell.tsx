'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  BookOpen,
  Bookmark,
  CalendarDays,
  ChefHat,
  Home,
  Refrigerator,
  Settings,
} from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { Logo } from '@/components/brand/logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', key: 'dashboard', icon: Home, mobile: true },
  { href: '/cook', key: 'cook', icon: ChefHat, mobile: true },
  { href: '/pantry', key: 'pantry', icon: Refrigerator, mobile: true },
  { href: '/cookbook', key: 'cookbook', icon: Bookmark, mobile: true },
  { href: '/planner', key: 'planner', icon: CalendarDays, mobile: false },
  { href: '/book', key: 'book', icon: BookOpen, mobile: true },
  { href: '/settings', key: 'settings', icon: Settings, mobile: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations('nav');
  const tBrand = useTranslations('brand');
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-cream">
      {/* Desktop Sidebar (mirrored automatically via logical properties) */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e border-border-warm bg-surface-warm/95 px-4 py-6 lg:flex">
        <Link href="/" className="mb-8 px-2">
          <Logo />
        </Link>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
          {NAV_ITEMS.map(({ href, key, icon: Icon }) => {
            const active =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-olive-soft font-semibold text-olive'
                    : 'text-ink-muted hover:bg-cream-dark hover:text-ink'
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span>{t(key)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 space-y-3 border-t border-border-warm pt-4">
          <p className="px-2 text-xs text-ink-subtle">{tBrand('tagline')}</p>
          <LanguageSwitcher className="w-full justify-between" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-dvh flex-col lg:ps-64">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-warm bg-cream/90 px-4 backdrop-blur-md lg:hidden">
          <Link href="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              href="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-surface text-ink-muted hover:text-ink"
              aria-label={t('settings')}
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-surface/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
        aria-label="Mobile"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.filter((item) => item.mobile).map(
            ({ href, key, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors',
                    active ? 'text-olive' : 'text-ink-subtle hover:text-ink'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                      active && 'bg-olive-soft'
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full">{t(key)}</span>
                </Link>
              );
            }
          )}
        </div>
      </nav>
    </div>
  );
}
