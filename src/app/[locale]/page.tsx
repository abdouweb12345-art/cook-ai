import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Clock,
  Leaf,
  Refrigerator,
  Sparkles,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { isRtlLocale } from '@/i18n/routing';
import { Logo } from '@/components/brand/logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { buttonClasses } from '@/components/ui/button';

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const rtl = isRtlLocale(locale);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

  const features = [
    {
      icon: ChefHat,
      title: t('landing.f1Title'),
      desc: t('landing.f1Desc'),
      tone: 'bg-olive-soft text-olive',
    },
    {
      icon: Refrigerator,
      title: t('landing.f2Title'),
      desc: t('landing.f2Desc'),
      tone: 'bg-amber-soft text-amber-warm',
    },
    {
      icon: CalendarDays,
      title: t('landing.f3Title'),
      desc: t('landing.f3Desc'),
      tone: 'bg-terracotta-soft text-terracotta',
    },
    {
      icon: Bookmark,
      title: t('landing.f4Title'),
      desc: t('landing.f4Desc'),
      tone: 'bg-cream-dark text-ink',
    },
  ];

  const cuisines = [
    t('landing.cuisineAlgerian'),
    t('landing.cuisineArabic'),
    t('landing.cuisineMediterranean'),
    t('landing.cuisineInternational'),
  ];

  return (
    <div className="min-h-dvh bg-cream text-ink">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border-warm/80 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <Logo />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Link
              href="/login"
              className={buttonClasses({
                variant: 'ghost',
                size: 'sm',
                className: 'hidden sm:inline-flex',
              })}
            >
              {t('common.signIn')}
            </Link>
            <Link
              href="/dashboard"
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {t('common.getStarted')}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="paper-grain border-b border-border-warm/70">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-olive/20 bg-olive-soft px-3.5 py-1.5 text-xs font-semibold text-olive">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              {t('landing.eyebrow')}
            </span>

            <h1 className="text-balance text-3xl leading-[1.2] font-bold tracking-tight text-ink sm:text-5xl">
              {t('landing.heroTitle')}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {t('landing.heroDescription')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className={buttonClasses({ variant: 'primary', size: 'lg' })}
              >
                {t('landing.heroCtaPrimary')}
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/book"
                className={buttonClasses({ variant: 'secondary', size: 'lg' })}
              >
                <BookOpen className="h-4 w-4 text-terracotta" aria-hidden="true" />
                {t('landing.heroCtaSecondary')}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-ink-subtle">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                {t('landing.heroBadge1')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                {t('landing.heroBadge2')}
              </span>
            </div>
          </div>

          {/* Editorial Recipe Preview Card */}
          <div className="lg:col-span-5">
            <div className="card-editorial overflow-hidden shadow-[var(--shadow-card)]">
              <div className="border-b border-border-warm bg-olive px-6 py-4 text-cream">
                <div className="flex items-center gap-2 text-xs font-medium text-cream/85">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('landing.heroCardTitle')}</span>
                </div>
                <p className="mt-1.5 text-sm text-cream/95">
                  {t('landing.heroCardSubtitle')}
                </p>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <h2 className="text-xl font-bold leading-snug text-ink">
                    {t('landing.heroCardDish')}
                  </h2>
                  <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                    <span>{t('landing.heroCardMeta')}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-warm/25 bg-amber-soft/65 px-4 py-3 text-sm text-ink">
                  {t('landing.heroCardMissing')}
                </div>

                <div className="flex flex-wrap gap-2">
                  {cuisines.slice(0, 3).map((cuisine) => (
                    <span
                      key={cuisine}
                      className="rounded-full border border-border-warm bg-cream px-3 py-1 text-xs font-medium text-ink-muted"
                    >
                      {cuisine}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('landing.featuresTitle')}
          </h2>
          <p className="text-base text-ink-muted">
            {t('landing.featuresSubtitle')}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc, tone }) => (
            <div key={title} className="card-editorial flex flex-col gap-4 p-6">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cuisines Band */}
      <section className="border-y border-border-warm bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-ink">
              {t('landing.cuisinesTitle')}
            </h2>
            <p className="text-sm text-ink-muted">{t('landing.cuisinesDesc')}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {cuisines.map((c) => (
              <span
                key={c}
                className="rounded-full border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-xs"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Book Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="card-editorial grid gap-8 overflow-hidden bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-terracotta-soft px-3.5 py-1 text-xs font-semibold text-terracotta">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {t('landing.bookEyebrow')}
            </span>
            <h2 className="text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {t('landing.bookTitle')}
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
              {t('landing.bookDesc')}
            </p>
            <ul className="space-y-2 pt-1 text-sm text-ink">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                <span>{t('landing.bookPoint1')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                <span>{t('landing.bookPoint2')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                <span>{t('landing.bookPoint3')}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
            <Link
              href="/book"
              className={buttonClasses({
                variant: 'accent',
                size: 'lg',
                className: 'w-full lg:w-auto',
              })}
            >
              {t('landing.bookCta')}
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-warm bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <p>{t('landing.footerCopy')}</p>
        </div>
      </footer>
    </div>
  );
}
