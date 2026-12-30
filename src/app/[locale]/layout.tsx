import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import { routing, isRtlLocale } from '@/i18n/routing';
import '../globals.css';

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const BASE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
).replace(/\/+$/, '');

const META_BY_LOCALE: Record<string, { title: string; description: string }> = {
  ar: {
    title: 'PantryAI — مساعدك الذكي في المطبخ',
    description:
      'اكتشف ماذا تطبخ بالمكونات المتوفرة عندك، نظّم مخزون المطبخ، خطّط وجباتك حسب ميزانيتك، وقلّل هدر الطعام.',
  },
  fr: {
    title: 'PantryAI — Votre assistant de cuisine intelligent',
    description:
      'Découvrez quoi cuisiner avec vos ingrédients, suivez votre stock, planifiez vos repas selon votre budget et réduisez le gaspillage.',
  },
  en: {
    title: 'PantryAI — Your Smart Kitchen Assistant',
    description:
      'Discover what you can cook with ingredients you already have, manage your kitchen inventory, plan meals on budget, and reduce food waste.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = META_BY_LOCALE[locale] ?? META_BY_LOCALE.ar;

  return {
    metadataBase: new URL(BASE_URL),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: '/ar',
        fr: '/fr',
        en: '/en',
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: 'website',
      locale: locale === 'ar' ? 'ar_DZ' : locale === 'fr' ? 'fr_FR' : 'en_US',
      siteName: 'PantryAI',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${plexArabic.variable} ${plusJakarta.variable}`}
    >
      <body className="bg-cream text-ink antialiased">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
