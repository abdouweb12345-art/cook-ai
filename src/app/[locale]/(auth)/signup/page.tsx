import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/brand/logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { PreviewBanner } from '@/components/layout/preview-banner';
import { AuthForm } from '@/components/auth/auth-form';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default async function SignupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('common');

  return (
    <div className="paper-grain flex min-h-dvh flex-col bg-cream">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <PreviewBanner />
        <AuthForm mode="signup" supabaseReady={isSupabaseConfigured()} />
        <Link
          href="/"
          className="mt-6 text-center text-sm text-ink-subtle hover:text-ink"
        >
          {t('backToHome')}
        </Link>
      </main>
    </div>
  );
}
