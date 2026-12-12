import { AppTabs } from '@/components/TabBar';
import { useT } from '@/i18n';

/**
 * Artisan tabs. My Network sits in the centre and is the first screen an artisan lands on, so
 * there is no separate Home. Sales (sold, payouts, orders) live in Profile. Explore is the
 * artisan's support hub: guides, melas, circles and fellow artisans, not the patron catalogue.
 */
export default function ArtisanTabs() {
  const t = useT();
  return (
    <AppTabs
      tabs={[
        { name: 'hub', title: t('explore'), icon: 'compass' },
        { name: 'upload', title: t('upload'), icon: 'upload' },
        { name: 'followers', title: t('network'), icon: 'users', centre: true },
        { name: 'fairs', title: t('melas'), icon: 'store' },
        { name: 'account', title: t('profile'), icon: 'user' },
      ]}
    />
  );
}
