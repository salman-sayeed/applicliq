<script lang="ts">
  import { SITE_URL } from '#lib/links.ts';
  import { breadcrumbList, jsonLdTag, type Crumb, type JsonLd } from '#lib/seo.ts';

  /**
   * <title>, description, canonical link, Open Graph / Twitter tags and JSON-LD for a public
   * page. `path` is the page's path on the site, e.g. '/' or '/install'. `crumbs` (subpages)
   * adds a BreadcrumbList after the page's own `jsonLd`. Keep titles under 60 characters and
   * descriptions under 155 (search results cut longer ones).
   */
  let {
    title,
    description,
    path,
    crumbs = [],
    jsonLd = [],
    type = 'website',
  }: {
    title: string;
    description: string;
    path: string;
    crumbs?: Crumb[];
    jsonLd?: JsonLd[];
    type?: 'website' | 'article';
  } = $props();

  const url = $derived(SITE_URL + path);
  const image = `${SITE_URL}/og-image.png`;
  const imageAlt = 'AppliCliq – free job application tracker extension';
  const graph = $derived(crumbs.length ? [...jsonLd, breadcrumbList(crumbs)] : jsonLd);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content={type} />
  <meta property="og:site_name" content="AppliCliq" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={image} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={imageAlt} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />
  <meta name="twitter:image:alt" content={imageAlt} />
  {#if graph.length}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own JSON, `<` escaped -->
    {@html jsonLdTag(graph)}
  {/if}
</svelte:head>
