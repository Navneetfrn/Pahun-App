import { AppTabs } from '@/components/TabBar';

/** Patron tabs. "My Network" sits in the centre. */
export default function PatronTabs() {
  return (
    <AppTabs
      tabs={[
        { name: 'explore', title: 'Explore', icon: 'compass' },
        { name: 'learn', title: 'Learn', icon: 'book' },
        { name: 'following', title: 'My Network', icon: 'users', centre: true },
        { name: 'melas', title: 'Melas', icon: 'store' },
        { name: 'settings', title: 'Profile', icon: 'user' },
      ]}
    />
  );
}
