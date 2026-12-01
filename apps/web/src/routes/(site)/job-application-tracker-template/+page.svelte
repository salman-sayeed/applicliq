<script lang="ts">
  import { asset, resolve } from '$app/paths';
  import Seo from '#lib/Seo.svelte';
  import Article from '#lib/Article.svelte';
  import { SITE_URL } from '#lib/links.ts';

  const PATH = '/job-application-tracker-template';
  const FILE = '/job-application-tracker-template.csv';
  const crumbs = [{ name: 'Job application tracker template', path: PATH }];

  const dataset = {
    '@type': 'DigitalDocument',
    name: 'Job application tracker template (CSV)',
    description:
      'A free spreadsheet template for tracking job applications, with 16 columns. Opens in Excel, Google Sheets, Numbers and LibreOffice.',
    url: SITE_URL + PATH,
    encodingFormat: 'text/csv',
    contentUrl: SITE_URL + FILE,
    isAccessibleForFree: true,
  };

  // [column, what goes in it, imported by AppliCliq]
  const columns: [string, string, boolean][] = [
    ['Company', 'The employer’s name.', true],
    ['Job title', 'As written in the posting.', true],
    ['Job link', 'The posting’s address, so you can find it again.', true],
    ['Location', 'City and country, or “Remote”.', true],
    ['Work type', 'On-site, Hybrid or Remote.', false],
    [
      'Status',
      'Saved, Applied, Assessment, Interview, Offer, Rejected, Ghosted or Withdrawn.',
      true,
    ],
    ['Date applied', 'Year-month-day (2026-11-24) is read the same way everywhere.', true],
    ['Salary', 'As given, with currency and period, e.g. “BDT 80000-100000 per month”.', true],
    ['Source', 'Where you found it: LinkedIn, Bdjobs, a company site, a referral.', true],
    ['Resume', 'Which version of your resume you sent.', true],
    ['Contact name', 'Recruiter or hiring manager, if you know one.', true],
    ['Contact email', 'Their email address.', true],
    ['Follow-up date', 'When you plan to follow up: about a week after applying.', false],
    ['Interview date', 'Date and time of the next interview.', false],
    ['Notes', 'Anything worth remembering.', true],
    ['Tags', 'Comma-separated labels, e.g. “react, priority”.', true],
  ];
</script>

<Seo
  title="Free Job Application Tracker Template (CSV, Sheets)"
  description="Download a free job application tracker template for Excel or Google Sheets: 16 columns explained, with examples. Import it into AppliCliq later."
  path={PATH}
  {crumbs}
  jsonLd={[dataset]}
/>

<Article {crumbs}>
  <h1>Free job application tracker template</h1>
  <p>
    A ready-made spreadsheet for tracking your job search: one row per application, with the columns
    that matter and three example rows to show the format. It’s a plain CSV file, so it opens in
    Excel, Google Sheets, Apple Numbers and LibreOffice. Free to use, no sign-up.
  </p>

  <p class="mt-6!">
    <a
      href={asset('job-application-tracker-template.csv')}
      download
      class="bg-accent text-accent-ink! focus-visible:ring-accent inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium no-underline! transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        class="size-4"
        aria-hidden="true"
      >
        <path d="M10 3v10M6 9l4 4 4-4M4 16h12" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      Download the template (CSV, 1 KB)
    </a>
  </p>

  <h2 id="google-sheets">Use it in Google Sheets</h2>
  <ol>
    <li>Download the file above.</li>
    <li>
      Open <a href="https://sheets.new" rel="external">a new Google Sheet</a>, then choose
      <strong>File → Import → Upload</strong> and pick the file.
    </li>
    <li>
      Choose <strong>Replace current sheet</strong>, keep “Separator type: Detect automatically”,
      and click <strong>Import data</strong>.
    </li>
    <li>Delete the three example rows and add your own.</li>
  </ol>
  <p>
    In <strong>Excel</strong> or <strong>Numbers</strong>, just open the file. When you save, keep a
    copy as <code>.xlsx</code> if you add formatting: CSV keeps only the values.
  </p>
  <p>
    Tip: in Google Sheets, select the Status column and use <strong>
      Data → Data validation → Dropdown
    </strong> with the eight statuses, so every row uses the same words.
  </p>

  <h2 id="columns">What each column is for</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Column</th>
          <th scope="col">What goes in it</th>
          <th scope="col">Imported by AppliCliq</th>
        </tr>
      </thead>
      <tbody>
        {#each columns as [name, text, imported] (name)}
          <tr>
            <th scope="row">{name}</th>
            <td>{text}</td>
            <td>{imported ? 'Yes' : 'No (keep it in Notes)'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p>
    Not sure what to put where, or which statuses to use? Our guide on
    <a href={resolve('/(site)/guides/how-to-track-job-applications')}>
      how to track job applications
    </a> explains each one, plus when to follow up.
  </p>

  <h2 id="import">Move it into AppliCliq later</h2>
  <p>
    If the spreadsheet starts to feel like a chore, <a href={resolve('/(site)')}>AppliCliq</a> is a free,
    open-source browser extension that saves jobs from the posting in one click and reminds you to follow
    up. Your spreadsheet comes with you:
  </p>
  <ol>
    <li>
      In your spreadsheet, choose <strong>File → Download → CSV</strong> (Sheets) or
      <strong>Save As → CSV</strong> (Excel).
    </li>
    <li>
      In AppliCliq, open <strong>Settings → Import</strong> and pick the file. This template’s columns
      are matched automatically.
    </li>
    <li>Check the preview, and import. Duplicates are flagged, and one click undoes the import.</li>
  </ol>
  <p>
    See <a href={resolve('/(site)/compare/[product]', { product: 'spreadsheet' })}>
      how a spreadsheet and AppliCliq compare
    </a>, or
    <a href={resolve('/(site)/install')}>install AppliCliq</a>.
  </p>
</Article>
