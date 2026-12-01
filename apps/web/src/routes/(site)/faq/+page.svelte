<script lang="ts">
  import { resolve } from '$app/paths';
  import Seo from '#lib/Seo.svelte';
  import Article from '#lib/Article.svelte';
  import { FAQ, faqItems } from '#lib/faq.ts';
  import { faqPage } from '#lib/seo.ts';
  import { ISSUES_URL } from '#lib/links.ts';

  const crumbs = [{ name: 'FAQ', path: '/faq' }];
  const slug = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
</script>

<Seo
  title="AppliCliq FAQ: Free, Private Job Application Tracker"
  description="Answers about AppliCliq: is it free, where your data is stored, Chrome and Firefox support, phones, Google Drive sync, import and privacy."
  path="/faq"
  {crumbs}
  jsonLd={[faqPage(faqItems)]}
/>

<Article {crumbs}>
  <h1>Frequently asked questions</h1>
  <p class="text-ink-muted">
    Short answers about AppliCliq. Something missing? <a href={ISSUES_URL} rel="external">
      Ask on GitHub
    </a>.
  </p>

  {#each FAQ as group (group.title)}
    <h2 id={slug(group.title)}>{group.title}</h2>
    {#each group.items as item (item.q)}
      <h3 id={slug(item.q)}>{item.q}</h3>
      <p class="text-ink-muted mt-1.5!">{item.a}</p>
    {/each}
  {/each}

  <h2>More to read</h2>
  <ul>
    <li>
      <a href={resolve('/(site)/install')}>Install AppliCliq</a> in Firefox, Chrome, Edge, Brave or Opera
    </li>
    <li>
      <a href={resolve('/(site)/privacy')}>Privacy policy</a>: exactly what is stored, and where
    </li>
    <li>
      <a href={resolve('/(site)/guides/how-to-track-job-applications')}>
        How to track job applications
      </a>
    </li>
    <li>
      <a href={resolve('/(site)/compare/[product]', { product: 'spreadsheet' })}>
        AppliCliq vs a spreadsheet
      </a>
    </li>
  </ul>
</Article>
