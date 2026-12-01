/** Outbound links used across the site. */

/** The site's public origin: canonical links, Open Graph tags, the sitemap. No trailing slash. */
export const SITE_URL = 'https://applicliq.pages.dev';

/**
 * Cloudflare Web Analytics site token for applicliq.pages.dev (public: it is in every page's
 * HTML). Account → Analytics & Logs → Web Analytics; automatic injection is off on purpose.
 */
export const CF_BEACON_TOKEN = '74221296ec944428917a6de9ffd1c71e';

export const GITHUB_URL = 'https://github.com/salman-sayeed/applicliq';
export const ISSUES_URL = `${GITHUB_URL}/issues/new`;

/** The author's profiles, shown in the site footer. */
export const AUTHOR_URL = 'https://salmansayeed.dev';
export const AUTHOR_LINKS = [
  { name: 'Email', href: 'mailto:ss.salmansayeed@gmail.com', icon: 'mail' },
  { name: 'Website', href: AUTHOR_URL, icon: 'globe' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/salmansayeed25/', icon: 'linkedin' },
  { name: 'GitHub', href: 'https://github.com/salman-sayeed', icon: 'github' },
  { name: 'Instagram', href: 'https://www.instagram.com/salman_bin_lemon/', icon: 'instagram' },
] as const;
