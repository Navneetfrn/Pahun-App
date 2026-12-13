import { AppTabs, useSideTabs } from '@/components/TabBar';

/**
 * Artisan tabs. My Network sits in the centre and is the first screen an artisan lands on, so
 * there is no separate Home. Explore is the artisan's support hub, not the patron catalogue.
 * The same tabs show on inner pages through GlobalNav (components/TabBar).
 */
export default function ArtisanTabs() {
  return <AppTabs tabs={useSideTabs()} />;
}
