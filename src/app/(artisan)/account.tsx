import { ArtisanProfile } from '@/components/ArtisanProfile';
import { SettingsScreen } from '@/components/SettingsScreen';

/** Artisan Profile: their artisan profile (craft, work, sales, messages), then settings. */
export default function ArtisanAccount() {
  return <SettingsScreen intro={<ArtisanProfile />} />;
}
