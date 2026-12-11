import { AppTabs } from '@/components/TabBar';
import { useT } from '@/i18n';

/** Artisan tabs. "Followers" sits in the centre and is highlighted. */
export default function ArtisanTabs() {
  const t = useT();
  return (
    <AppTabs
      tabs={[
        { name: 'dash', title: t('home'), icon: 'home' },
        { name: 'upload', title: t('upload'), icon: 'upload' },
        { name: 'followers', title: t('followers'), icon: 'users', centre: true },
        { name: 'fairs', title: t('melas'), icon: 'store' },
        { name: 'account', title: t('profile'), icon: 'user' },
      ]}
    />
  );
}
