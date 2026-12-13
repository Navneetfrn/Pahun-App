import { AppTabs, useSideTabs } from '@/components/TabBar';

/**
 * Patron tabs. "My Network" sits in the centre.
 * The same tabs show on inner pages through GlobalNav (components/TabBar).
 */
export default function PatronTabs() {
  return <AppTabs tabs={useSideTabs()} />;
}
