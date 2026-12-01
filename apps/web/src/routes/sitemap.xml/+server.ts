import { SITE_URL } from '#lib/links.ts';
import { publicPaths } from '#lib/pages.ts';

export const prerender = true;

/** Every public page, found from the route files at build time (see `publicPaths`). */
export function GET(): Response {
  const urls = publicPaths()
    .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
