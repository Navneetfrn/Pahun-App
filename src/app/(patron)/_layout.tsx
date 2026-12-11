import { AppTabs } from '@/components/TabBar';

/** Patron tabs. "Following" sits in the centre and is highlighted. */
export default function PatronTabs() {
  return (
    <AppTabs
      tabs={[
        { name: 'explore', title: 'Explore', icon: 'compass' },
        { name: 'learn', title: 'Learn', icon: 'book' },
        { name: 'following', title: 'Following', icon: 'users', centre: true },
        { name: 'melas', title: 'Melas', icon: 'store' },
        { name: 'settings', title: 'Profile', icon: 'user' },
      ]}
    />
  );
}
