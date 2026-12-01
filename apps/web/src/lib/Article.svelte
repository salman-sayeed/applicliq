<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Snippet } from 'svelte';
  import type { Crumb } from '#lib/seo.ts';

  /**
   * A text page: visible breadcrumbs (matching the page's BreadcrumbList) and readable prose
   * styles for headings, paragraphs, lists, links and tables in `children`.
   */
  let { crumbs = [], children }: { crumbs?: Crumb[]; children: Snippet } = $props();
</script>

<main
  class="prose [&_a]:text-accent mx-auto max-w-3xl px-4 py-12 text-[15px] leading-relaxed sm:py-14 [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-2 [&_a:hover]:decoration-2 [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h1]:text-balance sm:[&_h1]:text-4xl [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:mt-6 [&_h3]:font-semibold [&_li]:mt-1.5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
>
  {#if crumbs.length}
    <nav aria-label="Breadcrumb" class="text-ink-muted mb-6 text-sm">
      <ol class="mt-0! flex list-none! flex-wrap items-center gap-1.5 pl-0!">
        <li class="mt-0!">
          <a href={resolve('/(site)')} class="text-ink-muted! hover:text-ink! no-underline!">
            Home
          </a>
        </li>
        {#each crumbs as crumb, i (crumb.path)}
          <li class="mt-0! flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            {#if i === crumbs.length - 1}
              <span aria-current="page" class="text-ink">{crumb.name}</span>
            {:else}
              <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a site path from the page -->
              <a href={crumb.path} class="text-ink-muted! hover:text-ink! no-underline!">
                {crumb.name}
              </a>
            {/if}
          </li>
        {/each}
      </ol>
    </nav>
  {/if}
  {@render children()}
</main>

<style>
  /* Tables in articles: compact, scroll sideways on narrow screens (wrap them in .table-wrap). */
  .prose :global(.table-wrap) {
    margin-top: 1.25rem;
    overflow-x: auto;
    border: 1px solid var(--color-line);
    border-radius: 0.75rem;
  }
  .prose :global(table) {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
  }
  .prose :global(th),
  .prose :global(td) {
    padding: 0.625rem 0.875rem;
    text-align: left;
    vertical-align: top;
    border-top: 1px solid var(--color-line);
  }
  .prose :global(thead th) {
    border-top: 0;
    background: var(--color-surface-muted);
    font-weight: 600;
  }
  .prose :global(tbody th) {
    font-weight: 500;
    white-space: nowrap;
  }
  /* table.stack: on phones each row becomes a card, every cell labelled from data-label. */
  @media (width < 40rem) {
    .prose :global(table.stack thead) {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .prose :global(table.stack tr),
    .prose :global(table.stack th),
    .prose :global(table.stack td) {
      display: block;
    }
    .prose :global(table.stack tbody th) {
      background: var(--color-surface-muted);
      font-weight: 600;
    }
    .prose :global(table.stack td) {
      border-top: 0;
      padding-top: 0.25rem;
    }
    .prose :global(table.stack td::before) {
      content: attr(data-label);
      display: block;
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--color-ink-muted);
    }
  }
  .prose :global(code) {
    font-size: 0.875em;
  }
</style>
