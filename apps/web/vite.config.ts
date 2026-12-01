import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
  version: string;
};

/** Google Identity Services (sign-in on /app), the one remote script the dashboard loads. */
const GIS = 'https://accounts.google.com/gsi/';
/** Cloudflare Web Analytics: the beacon script and where it reports (public pages only). */
const CF_BEACON = 'https://static.cloudflareinsights.com';
const CF_INSIGHTS = 'https://cloudflareinsights.com';

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
      },
      // Static files for Cloudflare Pages; unknown paths get the SPA 404 page.
      adapter: adapter({ fallback: '404.html' }),
      // Emitted as a <meta> tag with hashes of SvelteKit's inline scripts. `frame-ancestors`
      // can't go in a meta tag, so it's in static/_headers.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          'script-src': ['self', `${GIS}client`, CF_BEACON],
          'style-src': ['self', 'unsafe-inline', `${GIS}style`],
          'connect-src': [
            'self',
            'https://www.googleapis.com',
            'https://oauth2.googleapis.com',
            'https://accounts.google.com',
            CF_INSIGHTS,
          ],
          'frame-src': [GIS],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
        },
      },
    }),
  ],
  // Resume match's web worker loads the skills dictionary with a dynamic import.
  worker: { format: 'es' },
  // Workspace packages ship TypeScript source, so Vite must transform them for SSR/prerender too.
  ssr: {
    noExternal: [/^@applicliq\//],
  },
});
