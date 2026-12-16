import type { ReactNode } from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { Body, Header, Screen } from '@/components/ui';
import {
  AccountSection, AddressesSection, ArtisansSection, FollowersSection, NotificationsSection, PatronAccountSection,
  PatronPrefsSection, PickupSection, PrefsSection, RequestsSection, SocialSection, UpdatesSection,
} from '@/components/Sections';
import { SharePlatformsSection } from '@/components/SharePlatforms';
import { DataSection } from '@/components/DataSection';
import { SupportApprovalsSection } from '@/components/Community';
import { INFO } from '@/data/copy';
import { useT, type LangKey } from '@/i18n';
import { useApp } from '@/store/app';

type Page = { title: LangKey | string; info?: string; body: ReactNode };

/**
 * One full page for each Profile and My Network tile, plus Notifications: /me/<section>.
 * Artisan titles go through useT(); patron pages stay English.
 */
export default function SectionPage() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const t = useT();
  const role = useApp((s) => s.role);
  const pat = role === 'patron';
  const pages: Record<string, Page> = {
    social: { title: pat ? 'Sharing platforms' : t('social'), info: INFO.share, body: pat ? <SharePlatformsSection /> : <SocialSection /> },
    prefs: { title: pat ? 'Preferences' : t('prefs'), body: pat ? <PatronPrefsSection /> : <PrefsSection /> },
    account: { title: pat ? 'Help & account' : t('account'), body: pat ? <PatronAccountSection /> : <AccountSection /> },
    data: { title: pat ? 'Your data' : t('data_t'), body: <DataSection /> },
    addresses: { title: 'Addresses & payments', body: <AddressesSection /> },
    pickup: { title: t('pickup'), info: INFO.shipping, body: <PickupSection /> },
    followers: { title: t('followers'), info: INFO.followers, body: <FollowersSection /> },
    requests: { title: t('requests'), info: INFO.requests, body: <RequestsSection /> },
    artisans: { title: t('artisans'), info: INFO.peers, body: <ArtisansSection /> },
    updates: { title: t('updates'), info: INFO.notify, body: <UpdatesSection /> },
    support: { title: t('supportT'), body: <SupportApprovalsSection /> },
    notifications: { title: 'Notifications', body: <NotificationsSection /> },
  };
  const page = pages[section ?? ''];
  if (!page) return <Redirect href={pat ? '/settings' : '/account'} />;
  return (
    <Screen bottom>
      <Header title={page.title} info={page.info} />
      <Body>{page.body}</Body>
    </Screen>
  );
}
