import { COMPARISONS } from './compare';

/**
 * The public pages' paths, read from the route files under `routes/(site)` at build time, so a
 * new page lands in the sitemap without a list to update. The dashboard (/app) is personal and
 * marked noindex, so it isn't here. Dynamic routes list their pages from their data.
 */
export function publicPaths(): string[] {
  const files = Object.keys(import.meta.glob('/src/routes/\\(site\\)/**/+page.svelte'));
  const paths = files.flatMap((file) => {
    const route = file
      .replace('/src/routes/(site)', '')
      .replace(/\/\+page\.svelte$/, '')
      .replace(/\/\([^)]+\)/g, '');
    if (route === '/compare/[product]') return COMPARISONS.map((c) => `/compare/${c.slug}`);
    if (route.includes('[')) throw new Error(`publicPaths: list the pages of ${route}`);
    return [route || '/'];
  });
  return paths.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));
}
