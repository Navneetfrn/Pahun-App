/**
 * Every platform a patron can pick as a share button (Profile > My sharing platforms).
 * No app lets Pahun post on someone's behalf, so each one opens the platform with the post
 * filled in where it allows it, and the patron taps Post. Instagram and Snapchat accept no
 * prefilled caption: the caption is copied and the phone's share sheet opens instead.
 */
import { Linking, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import type { IconName } from '@/components/Icon';

export type SharePost = { title: string; text: string; url: string };
export type Platform = { id: string; name: string; icon: IconName; home: string; open: (p: SharePost) => Promise<string | void> };

const e = encodeURIComponent;
const web = (u: string) => Linking.openURL(u);
const sheet = async (p: SharePost, copied?: string) => {
  await Clipboard.setStringAsync(`${p.text}`);
  await Share.share({ message: p.text, url: p.url });
  return copied;
};

export const PLATFORMS: Platform[] = [
  { id: 'whatsapp', home: 'https://web.whatsapp.com', name: 'WhatsApp', icon: 'wa', open: (p) => Linking.openURL(`whatsapp://send?text=${e(p.text)}`).catch(() => web(`https://wa.me/?text=${e(p.text)}`)) },
  { id: 'instagram', home: 'https://www.instagram.com', name: 'Instagram', icon: 'insta', open: (p) => sheet(p, 'Caption copied. Paste it in Instagram.') },
  { id: 'facebook', home: 'https://www.facebook.com', name: 'Facebook', icon: 'fb', open: (p) => web(`https://www.facebook.com/sharer/sharer.php?u=${e(p.url)}`) },
  { id: 'x', home: 'https://x.com', name: 'X', icon: 'xl', open: (p) => web(`https://x.com/intent/post?text=${e(p.text)}`) },
  { id: 'reddit', home: 'https://www.reddit.com', name: 'Reddit', icon: 'msg', open: (p) => web(`https://www.reddit.com/submit?url=${e(p.url)}&title=${e(p.title)}`) },
  { id: 'pinterest', home: 'https://www.pinterest.com', name: 'Pinterest', icon: 'pint', open: (p) => web(`https://www.pinterest.com/pin/create/button/?url=${e(p.url)}&description=${e(p.text)}`) },
  { id: 'linkedin', home: 'https://www.linkedin.com', name: 'LinkedIn', icon: 'link', open: (p) => web(`https://www.linkedin.com/sharing/share-offsite/?url=${e(p.url)}`) },
  { id: 'threads', home: 'https://www.threads.net', name: 'Threads', icon: 'msg', open: (p) => web(`https://www.threads.net/intent/post?text=${e(p.text)}`) },
  { id: 'telegram', home: 'https://web.telegram.org', name: 'Telegram', icon: 'msg', open: (p) => web(`https://t.me/share/url?url=${e(p.url)}&text=${e(p.title)}`) },
  { id: 'email', home: 'mailto:', name: 'Email', icon: 'file', open: (p) => web(`mailto:?subject=${e(p.title)}&body=${e(p.text)}`) },
  { id: 'snapchat', home: 'https://www.snapchat.com', name: 'Snapchat', icon: 'cam', open: (p) => sheet(p, 'Caption copied. Paste it in Snapchat.') },
];

export const DEFAULT_PLATFORMS = ['whatsapp', 'instagram'];
export const platformById = (id: string) => PLATFORMS.find((p) => p.id === id);

/** Opens the platform itself (app or website), so the patron can check they are signed in there. */
export const openPlatformHome = (p: Platform) => Linking.openURL(p.home);

/** A profile link for an artisan's @handle or pasted link on a platform, or null if we can't build one. */
const PROFILE: Record<string, (h: string) => string> = {
  Instagram: (h) => `https://www.instagram.com/${h}`, Facebook: (h) => `https://www.facebook.com/${h}`, X: (h) => `https://x.com/${h}`,
  YouTube: (h) => `https://www.youtube.com/@${h}`, Pinterest: (h) => `https://www.pinterest.com/${h}`, LinkedIn: (h) => `https://www.linkedin.com/in/${h}`,
  Threads: (h) => `https://www.threads.net/@${h}`, Telegram: (h) => `https://t.me/${h}`, Reddit: (h) => `https://www.reddit.com/user/${h}`,
  WhatsApp: (h) => `https://wa.me/${h.replace(/\D/g, '')}`, Etsy: (h) => `https://www.etsy.com/shop/${h}`, TikTok: (h) => `https://www.tiktok.com/@${h}`,
  Behance: (h) => `https://www.behance.net/${h}`, Dribbble: (h) => `https://dribbble.com/${h}`, Medium: (h) => `https://medium.com/@${h}`,
};
export function profileUrl(platform: string, value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(v)) return `https://${v}`;
  const make = PROFILE[platform];
  return make ? make(v.replace(/^@/, '')) : null;
}
