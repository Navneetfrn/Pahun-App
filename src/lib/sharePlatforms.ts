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
export type Platform = { id: string; name: string; icon: IconName; open: (p: SharePost) => Promise<string | void> };

const e = encodeURIComponent;
const web = (u: string) => Linking.openURL(u);
const sheet = async (p: SharePost, copied?: string) => {
  await Clipboard.setStringAsync(`${p.text}`);
  await Share.share({ message: p.text, url: p.url });
  return copied;
};

export const PLATFORMS: Platform[] = [
  { id: 'whatsapp', name: 'WhatsApp', icon: 'wa', open: (p) => Linking.openURL(`whatsapp://send?text=${e(p.text)}`).catch(() => web(`https://wa.me/?text=${e(p.text)}`)) },
  { id: 'instagram', name: 'Instagram', icon: 'insta', open: (p) => sheet(p, 'Caption copied. Paste it in Instagram.') },
  { id: 'facebook', name: 'Facebook', icon: 'fb', open: (p) => web(`https://www.facebook.com/sharer/sharer.php?u=${e(p.url)}`) },
  { id: 'x', name: 'X', icon: 'xl', open: (p) => web(`https://x.com/intent/post?text=${e(p.text)}`) },
  { id: 'reddit', name: 'Reddit', icon: 'msg', open: (p) => web(`https://www.reddit.com/submit?url=${e(p.url)}&title=${e(p.title)}`) },
  { id: 'pinterest', name: 'Pinterest', icon: 'pint', open: (p) => web(`https://www.pinterest.com/pin/create/button/?url=${e(p.url)}&description=${e(p.text)}`) },
  { id: 'linkedin', name: 'LinkedIn', icon: 'link', open: (p) => web(`https://www.linkedin.com/sharing/share-offsite/?url=${e(p.url)}`) },
  { id: 'threads', name: 'Threads', icon: 'msg', open: (p) => web(`https://www.threads.net/intent/post?text=${e(p.text)}`) },
  { id: 'telegram', name: 'Telegram', icon: 'msg', open: (p) => web(`https://t.me/share/url?url=${e(p.url)}&text=${e(p.title)}`) },
  { id: 'email', name: 'Email', icon: 'file', open: (p) => web(`mailto:?subject=${e(p.title)}&body=${e(p.text)}`) },
  { id: 'snapchat', name: 'Snapchat', icon: 'cam', open: (p) => sheet(p, 'Caption copied. Paste it in Snapchat.') },
];

export const DEFAULT_PLATFORMS = ['whatsapp', 'instagram'];
export const platformById = (id: string) => PLATFORMS.find((p) => p.id === id);
