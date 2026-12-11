import { AppTabs } from '@/components/TabBar';
import { useT } from '@/i18n';

/** Artisan tabs. "My Network" sits in the centre. */
export default function ArtisanTabs() {
  const t = useT();
  return (
    <AppTabs
      tabs={[
        { name: 'dash', title: t('home'), icon: 'home' },
        { name: 'upload', title: t('upload'), icon: 'upload' },
        { name: 'followers', title: t('network'), icon: 'users', centre: true },
        { name: 'fairs', title: t('melas'), icon: 'store' },
        { name: 'account', title: t('profile'), icon: 'user' },
      ]}
    />
  );
}
