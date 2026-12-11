/**
 * Craft content pack. The app ships only the small index (src/data/crafts.ts). A craft's
 * story, making steps, sources and photo are fetched the first time someone opens it, from
 * config.contentUrl (the website), and cached on the device. If the network fails, the
 * bundled copy is loaded lazily as a separate chunk.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { config } from './config';

export type CraftPhoto = { src: string; credit: string; licence: string; licenceUrl: string | null; source: string };
export type CraftDetail = {
  id: string;
  story: string;
  steps: string[];
  materials: string[];
  wiki: string;
  sources: [string, string][];
  photos: CraftPhoto[];
};

const base = config.contentUrl || (Platform.OS === 'web' ? 'content/' : '');
const memory = new Map<string, CraftDetail>();
const key = (id: string) => `craft:v1:${id}`;

/** Full URL of a file in the content pack, or null when no content host is set. */
export function contentUri(path?: string) {
  if (!path || !base) return null;
  return `${base.replace(/\/?$/, '/')}crafts/${path}`;
}

export async function loadCraft(id: string): Promise<CraftDetail | null> {
  const hit = memory.get(id);
  if (hit) return hit;
  try {
    const cached = await AsyncStorage.getItem(key(id));
    if (cached) {
      const d = JSON.parse(cached) as CraftDetail;
      memory.set(id, d);
      refresh(id); // update in the background
      return d;
    }
  } catch {}
  return (await refresh(id)) ?? (await bundled(id));
}

async function refresh(id: string) {
  const url = contentUri(`details/${id}.json`);
  if (!url) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const d = (await r.json()) as CraftDetail;
    memory.set(id, d);
    AsyncStorage.setItem(key(id), JSON.stringify(d)).catch(() => null);
    return d;
  } catch {
    return null;
  }
}

async function bundled(id: string) {
  const all = (await import('@/data/craftDetails')).default as unknown as Record<string, CraftDetail>;
  const d = all[id] ?? null;
  if (d) memory.set(id, d);
  return d;
}
