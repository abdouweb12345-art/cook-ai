'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Loader2, Mail } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

interface AuthFormProps {
  mode: 'login' | 'signup';
  supabaseReady: boolean;
}

export function AuthForm({ mode, supabaseReady }: AuthFormProps) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = createClient();
    if (!supabase) {
      router.push('/dashboard');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push('/dashboard');
        router.refresh();
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              locale,
            },
          },
        });
        if (signUpError) throw signUpError;
        setMessage(t('successSignup'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errorGeneric'));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleAuth() {
    const supabase = createClient();
    if (!supabase) return;

    setError(null);
    setLoading(true);
    const origin = window.location.origin;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/api/auth/callback?next=/${locale}/dashboard`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
  }

  return (
    <div className="card-editorial w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 space-y-1.5 text-start">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {mode === 'login' ? t('loginTitle') : t('signupTitle')}
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          {mode === 'login' ? t('loginSubtitle') : t('signupSubtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div className="space-y-1.5">
            <label
              htmlFor="full-name"
              className="block text-sm font-medium text-ink"
            >
              {t('nameLabel')}
            </label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t('namePlaceholder')}
              required
              className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none focus:ring-2 focus:ring-olive/20"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            {t('emailLabel')}
          </label>
          <input
            id="email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('emailPlaceholder')}
            required
            className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3.5 text-start text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none focus:ring-2 focus:ring-olive/20"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-ink"
          >
            {t('passwordLabel')}
          </label>
          <input
            id="password"
            type="password"
            dir="ltr"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('passwordPlaceholder')}
            required
            className="h-11 w-full rounded-[var(--radius-control)] border border-border-warm bg-cream/50 px-3.5 text-start text-sm text-ink placeholder:text-ink-subtle focus:border-olive focus:bg-surface focus:outline-none focus:ring-2 focus:ring-olive/20"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-olive/20 bg-olive-soft px-3.5 py-2.5 text-sm text-olive">
            {message}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Mail className="h-4 w-4" aria-hidden="true" />
          )}
          {mode === 'login' ? t('submitLogin') : t('submitSignup')}
        </Button>
      </form>

      {supabaseReady && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-subtle">
            <span className="h-px flex-1 bg-border-warm" />
            <span>{t('orDivider')}</span>
            <span className="h-px flex-1 bg-border-warm" />
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={handleGoogleAuth}
            disabled={loading}
          >
            {t('googleCta')}
          </Button>
        </>
      )}

      <p className="mt-6 text-center text-sm text-ink-muted">
        {mode === 'login' ? t('noAccount') : t('hasAccount')}{' '}
        <Link
          href={mode === 'login' ? '/signup' : '/login'}
          className="font-semibold text-olive underline-offset-4 hover:underline"
        >
          {mode === 'login' ? t('submitSignup') : t('submitLogin')}
        </Link>
      </p>
    </div>
  );
}
