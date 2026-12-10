import { AppTabs } from '@/components/TabBar';

export default function PatronTabs() {
  return (
    <AppTabs
      tabs={[
        { name: 'explore', title: 'Explore', icon: 'compass' },
        { name: 'learn', title: 'Learn', icon: 'book' },
        { name: 'melas', title: 'Melas & Meets', icon: 'store' },
        { name: 'impact', title: 'Impact', icon: 'heart' },
        { name: 'settings', title: 'Profile', icon: 'user' },
      ]}
    />
  );
}
