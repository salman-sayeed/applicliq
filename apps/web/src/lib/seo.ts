/**
 * Structured data (JSON-LD) for the public pages. Kept to facts the site states elsewhere, so
 * search engines and AI answers describe AppliCliq the way the pages do.
 */
import { STORES, storeById } from './config';
import { AUTHOR_LINKS, AUTHOR_URL, GITHUB_URL, SITE_URL } from './links';

export type Crumb = { name: string; path: string };
export type JsonLd = Record<string, unknown>;

/** The one-sentence description used by the home page, JSON-LD and llms.txt. */
export const SITE_DESCRIPTION =
  'A free, open-source browser extension that saves job postings from any site and tracks every application from saved to offer. Your data stays in your browser and your own Google Drive.';

const AUTHOR_ID = `${AUTHOR_URL}/#person`;

export const person: JsonLd = {
  '@type': 'Person',
  '@id': AUTHOR_ID,
  name: 'Salman Sayeed',
  url: AUTHOR_URL,
  sameAs: AUTHOR_LINKS.filter((l) => l.href.startsWith('https://')).map((l) => l.href),
};

export const softwareApplication: JsonLd = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'AppliCliq',
  description: SITE_DESCRIPTION,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  applicationCategory: 'BrowserApplication',
  operatingSystem: 'Firefox, Chrome, Edge, Brave',
  downloadUrl: storeById('firefox').url,
  installUrl: `${SITE_URL}/install`,
  license: 'https://opensource.org/licenses/MIT',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  author: { '@id': AUTHOR_ID },
  sameAs: [GITHUB_URL, ...STORES.filter((s) => s.status === 'live').map((s) => s.url)],
};

export function faqPage(items: readonly { q: string; a: string }[]): JsonLd {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

/** Home first, then each crumb; the last one is the current page. */
export function breadcrumbList(crumbs: readonly Crumb[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: SITE_URL + c.path,
    })),
  };
}

/** A `<script type="application/ld+json">` tag. `<` is escaped so text can't close the tag. */
export function jsonLdTag(graph: readonly JsonLd[]): string {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c',
  );
  return `<script type="application/ld+json">${json}</script>`;
}
