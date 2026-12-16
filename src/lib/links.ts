/** Public web domain. Share links look like https://pahun.in/<artisan-slug>. */
export const WEB_DOMAIN = 'pahun.in';
export const artisanLink = (slug: string) => `https://${WEB_DOMAIN}/${slug}`;
export const shareText = (name: string, role: string, state: string, slug: string) =>
  `Support ${name} on Pahun: ${role} from ${state}. ${artisanLink(slug)}`;

/**
 * True only for an ordinary web address (http or https). Links that come from the content pack
 * (craft sources, photo credits) are checked before opening, so a bad entry can never open
 * `javascript:`, `intent:` or another app's scheme.
 */
export function isWebLink(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 2000) return false;
  try {
    const u = new URL(url.trim());
    return (u.protocol === 'https:' || u.protocol === 'http:') && !!u.hostname;
  } catch {
    return false;
  }
}
