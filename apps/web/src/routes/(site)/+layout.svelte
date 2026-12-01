<script lang="ts">
  import { resolve } from '$app/paths';
  import './site.css';
  import logo from '#lib/assets/logo.png';
  import { AUTHOR_LINKS, AUTHOR_URL, CF_BEACON_TOKEN, GITHUB_URL, SITE_URL } from '#lib/links.ts';
  import { onMount } from 'svelte';
  import SocialIcon from '#lib/SocialIcon.svelte';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();

  const year = new Date().getFullYear();

  /**
   * Cloudflare Web Analytics (no cookies, no personal data): only on these public pages, never on
   * /app or in the extension, and only on the live site (not dev servers or preview deploys). The
   * CSP in vite.config.ts allows its script and endpoint.
   */
  onMount(() => {
    if (location.hostname !== new URL(SITE_URL).hostname) return;
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({ token: CF_BEACON_TOKEN });
    document.head.append(script);
  });

  const footerLinks = [
    { href: resolve('/(site)/install'), label: 'Install' },
    { href: resolve('/(site)/faq'), label: 'FAQ' },
    {
      href: resolve('/(site)/guides/how-to-track-job-applications'),
      label: 'How to track applications',
    },
    { href: resolve('/(site)/job-application-tracker-template'), label: 'Free template' },
    { href: resolve('/(site)/compare/[product]', { product: 'huntr' }), label: 'vs Huntr' },
    { href: resolve('/(site)/compare/[product]', { product: 'teal' }), label: 'vs Teal' },
    {
      href: resolve('/(site)/compare/[product]', { product: 'spreadsheet' }),
      label: 'vs Spreadsheet',
    },
    { href: resolve('/(site)/bangladesh'), label: 'Bangladesh' },
    { href: resolve('/(site)/privacy'), label: 'Privacy policy' },
  ];

  const link =
    'hover:text-ink focus-visible:ring-accent rounded transition focus-visible:ring-2 focus-visible:outline-none';
</script>

<!-- Full page loads from here, so the analytics beacon never follows a visitor into /app. -->
<div class="flex min-h-dvh flex-col" data-sveltekit-reload>
  <header class="border-line border-b">
    <nav class="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 text-sm sm:gap-6">
      <a href={resolve('/(site)')} class="flex items-center gap-2 font-semibold {link}">
        <img src={logo} alt="" class="size-7" />
        AppliCliq
      </a>
      <div class="text-ink-muted ml-auto flex items-center gap-4 sm:gap-6">
        <a href={resolve('/(site)/faq')} class="hidden sm:inline {link}">FAQ</a>
        <a href={resolve('/(site)/privacy')} class="hidden sm:inline {link}">Privacy</a>
        <a href={GITHUB_URL} rel="external" class={link}>GitHub</a>
        <a
          href={resolve('/app')}
          class="bg-accent text-accent-ink focus-visible:ring-accent rounded-md px-3 py-1.5 font-medium transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Open app
        </a>
      </div>
    </nav>
  </header>

  <div class="flex-1">
    {@render children()}
  </div>

  <footer class="border-line text-ink-muted border-t text-sm">
    <div
      class="mx-auto flex max-w-5xl flex-col items-center gap-5 px-4 py-8 sm:flex-row sm:justify-between"
    >
      <div class="flex flex-col items-center gap-2 sm:items-start">
        <p class="flex items-center gap-2">
          <img src={logo} alt="" class="size-5" />
          AppliCliq · free and open source (MIT)
        </p>
        <nav aria-label="Site">
          <ul class="flex max-w-md flex-wrap justify-center gap-x-5 gap-y-1.5 sm:justify-start">
            {#each footerLinks as item (item.href)}
              <li><a href={item.href} class={link}>{item.label}</a></li>
            {/each}
            <li><a href={GITHUB_URL} rel="external" class={link}>Source code</a></li>
          </ul>
        </nav>
      </div>
      <ul class="flex items-center gap-2" aria-label="Salman Sayeed's links">
        {#each AUTHOR_LINKS as social (social.name)}
          <li>
            <a
              href={social.href}
              rel="external me"
              aria-label={social.name}
              title={social.name}
              class="social social-{social.icon} border-line focus-visible:ring-accent flex size-9 items-center justify-center rounded-full border transition focus-visible:ring-2 focus-visible:outline-none"
            >
              <SocialIcon icon={social.icon} />
            </a>
          </li>
        {/each}
      </ul>
    </div>
    <div class="border-line border-t">
      <p class="mx-auto max-w-5xl px-4 py-4 text-center text-xs">
        © {year} Handcrafted by
        <a
          href={AUTHOR_URL}
          rel="external"
          class="text-ink hover:text-accent focus-visible:ring-accent rounded font-mono font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:outline-none"
        >
          <span class="text-accent">&lt;/</span> Salman <span class="text-accent">&gt;</span>
        </a>
      </p>
    </div>
  </footer>
</div>

<style>
  /* Each icon shows its network's own colour on hover or keyboard focus. */
  .social:hover,
  .social:focus-visible {
    color: var(--brand);
    border-color: color-mix(in srgb, var(--brand) 45%, transparent);
    background-color: color-mix(in srgb, var(--brand) 10%, transparent);
  }
  .social-mail {
    --brand: #ea4335;
  }
  .social-globe {
    --brand: var(--color-accent);
  }
  .social-linkedin {
    --brand: light-dark(#0a66c2, #70b5f9);
  }
  .social-github {
    --brand: light-dark(#181717, #f0f6fc);
  }
  .social-instagram {
    --brand: #e1306c;
  }
  .social-instagram:hover :global(svg),
  .social-instagram:focus-visible :global(svg) {
    stroke: url(#instagram-gradient);
  }
</style>
