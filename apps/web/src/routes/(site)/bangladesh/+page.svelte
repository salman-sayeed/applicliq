<script lang="ts">
  import { resolve } from '$app/paths';
  import Seo from '#lib/Seo.svelte';
  import Article from '#lib/Article.svelte';
  import { softwareApplication } from '#lib/seo.ts';

  const PATH = '/bangladesh';
  const crumbs = [{ name: 'Job seekers in Bangladesh', path: PATH }];
</script>

<Seo
  title="Track Job Applications in Bangladesh: Bdjobs, LinkedIn"
  description="A free tracker for job seekers in Bangladesh: save jobs from Bdjobs, LinkedIn and company sites, with salaries in taka and deadline reminders."
  path={PATH}
  {crumbs}
  jsonLd={[softwareApplication]}
/>

<Article {crumbs}>
  <h1>Tracking job applications in Bangladesh</h1>
  <p>
    If you’re looking for work in Bangladesh, your applications are probably spread across Bdjobs,
    LinkedIn, company career pages and a few emailed CVs. Each one has its own deadline, its own way
    to apply, and little or no news afterwards. Keeping one list of everything is the simplest way
    to stay on top of it. Here is how, with or without AppliCliq.
  </p>

  <h2 id="where">Where the jobs are, and what to note</h2>
  <ul>
    <li>
      <strong>Bdjobs</strong>: the country’s largest job site. Postings show an application
      deadline, and salaries (when given) are usually per month in taka. Note the deadline, how you
      applied (through Bdjobs, by email or on the company’s site) and which CV you used.
    </li>
    <li>
      <strong>LinkedIn</strong>: common for multinational, tech and NGO roles, and for remote jobs
      abroad. “Easy Apply” makes it quick to send many applications, which makes it easy to forget
      which ones you sent.
    </li>
    <li>
      <strong>Company career pages</strong>: banks, telecoms, garments and development organisations
      often post on their own sites or use systems like Workday, Greenhouse or Lever.
    </li>
    <li>
      <strong>Email and referrals</strong>: many roles are filled through a CV sent to an address in
      a newspaper ad, a Facebook group or a friend’s message. These are the easiest to lose track
      of, so write them down the same day.
    </li>
  </ul>

  <h2 id="tips">A few tips that help</h2>
  <ul>
    <li>
      <strong>Track deadlines, not only applications.</strong> Save a job when you find it, with the deadline
      as a reminder date, so you don’t miss the ones you meant to apply for.
    </li>
    <li>
      <strong>Write salary with its period.</strong> “BDT 40,000 per month” and an annual figure from
      a foreign company aren’t comparable until you convert them the same way.
    </li>
    <li>
      <strong>Expect silence.</strong> Many employers only contact shortlisted candidates. After three
      or four weeks without news, mark the application as ghosted and stop waiting.
    </li>
    <li>
      <strong>Keep the posting text.</strong> Postings can disappear once the deadline passes; a copy
      of the requirements helps when an interview call comes weeks later.
    </li>
  </ul>
  <p>
    For the general method (what to track, statuses, when to follow up, weekly goals), see our guide
    on <a href={resolve('/(site)/guides/how-to-track-job-applications')}>
      how to track job applications
    </a>. Prefer a spreadsheet? The free
    <a href={resolve('/(site)/job-application-tracker-template')}>template</a> works in Google Sheets
    and Excel.
  </p>

  <h2 id="applicliq">How AppliCliq helps</h2>
  <p>
    <a href={resolve('/(site)')}>AppliCliq</a> is a free, open-source browser extension. It works with
    the sites you already use:
  </p>
  <ul>
    <li>
      <strong>Bdjobs postings are read directly</strong>: title, company, location, salary in taka
      and the job description fill in with one click. So do LinkedIn, Indeed, Greenhouse, Lever,
      Workday and most company career pages.
    </li>
    <li>
      <strong>Reminders</strong> for follow-ups, interviews and deadlines, and applications with no reply
      marked ghosted after three weeks (you can change that).
    </li>
    <li>
      <strong>Your LinkedIn history comes with you</strong>: import the applications from your
      LinkedIn data export, or any spreadsheet you kept.
    </li>
    <li>
      <strong>Free, with no account and no limits.</strong> Your data stays in your browser and, if you
      turn on sync, in your own Google Drive.
    </li>
  </ul>
  <p>
    AppliCliq runs on a computer (Firefox, Chrome, Edge, Brave or Opera), not on phones yet. If you
    browse jobs on your phone, save them when you’re back at your computer.
  </p>
  <p>
    <a href={resolve('/(site)/install')}>Install AppliCliq</a> ·
    <a href={resolve('/(site)/faq')}>Read the FAQ</a>
  </p>
</Article>
