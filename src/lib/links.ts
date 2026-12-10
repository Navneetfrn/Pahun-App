/** Public web domain. Share links look like https://pahun.in/<artisan-slug>. */
export const WEB_DOMAIN = 'pahun.in';
export const artisanLink = (slug: string) => `https://${WEB_DOMAIN}/${slug}`;
export const shareText = (name: string, role: string, state: string, slug: string) =>
  `Support ${name} on Pahun: ${role} from ${state}. ${artisanLink(slug)}`;
