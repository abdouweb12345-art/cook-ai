import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SettingsForm } from '@/components/settings/settings-form';

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('settingsTitle')}
        </h1>
        <p className="text-base text-ink-muted">{t('settingsDesc')}</p>
      </div>
      <SettingsForm />
    </div>
  );
}
