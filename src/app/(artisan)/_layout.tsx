import { AppTabs } from '@/components/TabBar';
import { useT } from '@/i18n';

export default function ArtisanTabs() {
  const t = useT();
  return (
    <AppTabs
      tabs={[
        { name: 'dash', title: t('home'), icon: 'home' },
        { name: 'upload', title: t('upload'), icon: 'upload' },
        { name: 'thanks', title: t('patrons'), icon: 'users' },
        { name: 'payouts', title: t('payouts'), icon: 'wallet' },
        { name: 'account', title: t('profile'), icon: 'user' },
      ]}
    />
  );
}
