<script lang="ts">
  import { resolve } from '$app/paths';
  import Seo from '#lib/Seo.svelte';
  import Article from '#lib/Article.svelte';
  import { COMPARISONS, LAST_CHECKED } from '#lib/compare.ts';
  import { ISSUES_URL } from '#lib/links.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const c = $derived(data.comparison);
  const path = $derived(`/compare/${c.slug}`);
  const crumbs = $derived([{ name: `AppliCliq vs ${c.name}`, path }]);
  const theirName = $derived(c.name.replace(/^a /, '').replace(/^./, (s) => s.toUpperCase()));
  const others = $derived(COMPARISONS.filter((o) => o.slug !== c.slug));
  const checked = new Date(`${LAST_CHECKED}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
</script>

<Seo title={c.title} description={c.description} {path} {crumbs} />

<Article {crumbs}>
  <h1>AppliCliq vs {c.name}</h1>
  <p class="text-ink-muted">
    Last checked <time datetime={LAST_CHECKED}>{checked}</time>
  </p>
  <p>{c.intro}</p>

  <h2 id="table">Side by side</h2>
  <div class="table-wrap">
    <table class="stack">
      <thead>
        <tr>
          <th scope="col"><span class="sr-only">Feature</span></th>
          <th scope="col">AppliCliq</th>
          <th scope="col">{theirName}</th>
        </tr>
      </thead>
      <tbody>
        {#each c.rows as row (row.label)}
          <tr>
            <th scope="row">{row.label}</th>
            <td data-label="AppliCliq">{row.us}</td>
            <td data-label={theirName}>{row.them}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <h2 id="choose">Which one fits you?</h2>
  <h3>{c.name.replace(/^./, (s) => s.toUpperCase())} may suit you better if…</h3>
  <ul>
    {#each c.theyFit as line (line)}<li>{line}</li>{/each}
  </ul>
  <h3>AppliCliq may suit you better if…</h3>
  <ul>
    {#each c.weFit as line (line)}<li>{line}</li>{/each}
  </ul>
  {#if c.slug === 'spreadsheet'}
    <p>
      Want to start with a spreadsheet? Get our free
      <a href={resolve('/(site)/job-application-tracker-template')}>
        job application tracker template
      </a>; it imports into AppliCliq later with every column matched.
    </p>
  {:else}
    <p>
      You don’t have to choose forever: AppliCliq imports any list of jobs saved as a CSV file
      (Settings → Import), so whatever you can export or copy into a spreadsheet can come along.
    </p>
  {/if}

  <h2 id="about">About this comparison</h2>
  <p class="text-ink-muted">
    This page is written by the maker of AppliCliq, so read it with that in mind. We’ve tried to be
    fair: facts about {c.name} come only from
    {#if c.sources.length}
      its public website ({#each c.sources as s, i (s.url)}<a href={s.url} rel="external nofollow">
          {s.label}
        </a>{i < c.sources.length - 2 ? ', ' : i === c.sources.length - 2 ? ' and ' : ''}{/each}),
    {:else}
      common spreadsheet apps’ well-known behaviour,
    {/if}
    read on {checked}, and “Not stated” means we couldn’t find it there. Prices and features change;
    check their site before deciding. Spotted a mistake?
    <a href={ISSUES_URL} rel="external">Tell us on GitHub</a> and we’ll fix it.
  </p>

  <p>
    Other comparisons:
    {#each others as o, i (o.slug)}<a
        href={resolve('/(site)/compare/[product]', { product: o.slug })}
      >
        AppliCliq vs {o.name}
      </a>{i < others.length - 1 ? ' · ' : ''}{/each}
  </p>
</Article>
