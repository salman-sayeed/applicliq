<script lang="ts">
  import { resolve } from '$app/paths';
  import Seo from '#lib/Seo.svelte';
  import Article from '#lib/Article.svelte';
  import { SITE_URL } from '#lib/links.ts';
  import { person } from '#lib/seo.ts';

  const PATH = '/guides/how-to-track-job-applications';
  const TITLE = 'How to Track Job Applications: A Practical Guide';
  const DESCRIPTION =
    'What to record for each job application, which statuses to use, when to follow up, and how to set weekly goals you can keep.';
  const UPDATED = '2026-12-01';

  // There is no /guides index (yet), so the article hangs straight off the home page.
  const crumbs = [{ name: 'How to track job applications', path: PATH }];

  const article = {
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    url: SITE_URL + PATH,
    image: `${SITE_URL}/og-image.png`,
    datePublished: UPDATED,
    dateModified: UPDATED,
    author: person,
    publisher: person,
  };

  const statuses = [
    ['Saved', 'You found the job and might apply. Nothing sent yet.'],
    ['Applied', 'Your application is in. Note the date: it starts every other clock.'],
    ['Assessment', 'A test, take-home task or questionnaire before an interview.'],
    ['Interview', 'Any conversation with the company: screening call, technical round, final.'],
    ['Offer', 'You have an offer to consider, with a deadline to answer.'],
    ['Rejected', 'They said no. Worth recording: it tells you what isn’t working.'],
    ['Ghosted', 'No reply after a few weeks. Stop waiting, but keep it on record.'],
    ['Withdrawn', 'You pulled out, or turned the offer down.'],
  ];
</script>

<Seo
  title={TITLE}
  description={DESCRIPTION}
  path={PATH}
  type="article"
  {crumbs}
  jsonLd={[article]}
/>

<Article {crumbs}>
  <h1>How to track job applications</h1>
  <p class="text-ink-muted">
    A practical guide · updated <time datetime={UPDATED}>December 1, 2026</time>
  </p>

  <p>
    After the first dozen applications, a job search gets hard to hold in your head. Which company
    was the one with the take-home test? Did you ever hear back from that recruiter? When should you
    follow up? A simple, consistent record answers all of that, and shows you what is working. This
    guide covers what to write down, which stages to use, when to follow up, and how to set goals
    without burning out.
  </p>

  <h2 id="what-to-track">What to track for each application</h2>
  <p>Keep it short. A field you never fill in is a field you don’t need. These are worth it:</p>
  <ul>
    <li><strong>Company and job title.</strong> The two things you’ll search by most.</li>
    <li>
      <strong>Link to the posting.</strong> Postings disappear once a job is filled. Save the link, and
      ideally a copy of the description, so you can prepare for the interview later.
    </li>
    <li><strong>Status</strong> and the <strong>date</strong> it last changed (see below).</li>
    <li>
      <strong>Date applied.</strong> Every follow-up and every “they ghosted me” decision starts here.
    </li>
    <li><strong>Location and work type:</strong> on-site, hybrid or remote.</li>
    <li><strong>Salary</strong> if the posting gives it, so you can compare offers later.</li>
    <li>
      <strong>Source:</strong> LinkedIn, a job board, the company site, a referral. After a month this
      tells you where your replies come from.
    </li>
    <li><strong>Which resume you sent</strong>, if you keep more than one version.</li>
    <li><strong>Contact:</strong> recruiter or hiring manager name and email, if you have one.</li>
    <li>
      <strong>Next date:</strong> the interview time, or the day you plan to follow up.
    </li>
    <li><strong>Notes:</strong> who you spoke to, what they asked, what you’d do differently.</li>
  </ul>

  <h2 id="statuses">Use a few clear statuses</h2>
  <p>
    Statuses turn a list into a pipeline. Use the same small set every time, and move each job
    forward as things happen. These eight cover almost every search:
  </p>
  <div class="table-wrap">
    <table>
      <thead><tr><th scope="col">Status</th><th scope="col">Means</th></tr></thead>
      <tbody>
        {#each statuses as [name, meaning] (name)}
          <tr><th scope="row">{name}</th><td>{meaning}</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p>
    Keep the history, not just the current status. Knowing that a job went from Applied to Interview
    in four days, or that most of your rejections come after the first interview, is exactly the
    kind of thing you can act on.
  </p>

  <h2 id="follow-up">When to follow up</h2>
  <ul>
    <li>
      <strong>After applying:</strong> wait about a week. If you have a contact, a short, polite note
      asking whether the role is still open and restating your interest is enough. If there is no one
      to write to, don’t force it.
    </li>
    <li>
      <strong>After an interview:</strong> send a thank-you within a day, mentioning something specific
      you talked about.
    </li>
    <li>
      <strong>When they gave you a date:</strong> if they said “you’ll hear by Friday” and Friday has
      passed, follow up on Monday.
    </li>
    <li>
      <strong>When to stop:</strong> after one or two follow-ups and about three weeks of silence, mark
      it ghosted and move on. A late reply is a nice surprise, not something to wait for.
    </li>
  </ul>
  <p>
    The hard part isn’t writing the message, it’s remembering to. Put the follow-up date in your
    tracker the moment you apply.
  </p>

  <h2 id="goals">Set goals you can keep</h2>
  <p>
    A weekly target keeps a search moving without turning it into a numbers game. A few suggestions:
  </p>
  <ul>
    <li>
      <strong>Pick a weekly number, not a daily one.</strong> Some days are for interview prep. Five to
      fifteen tailored applications a week is a common, sustainable range; adjust it to your field and
      your time.
    </li>
    <li>
      <strong>Count quality, too.</strong> Ten applications with a tailored resume usually do better than
      forty identical ones. Track replies, not only sends.
    </li>
    <li>
      <strong>Review once a week.</strong> Look at your response rate by source and by kind of role. If
      one source never replies, spend that time elsewhere.
    </li>
    <li>
      <strong>Track the things you control:</strong> applications sent, follow-ups done, people contacted.
      Offers depend on others; effort is yours.
    </li>
  </ul>

  <h2 id="tools">Spreadsheet or tracker?</h2>
  <p>
    A spreadsheet works well, and costs nothing: our free
    <a href={resolve('/(site)/job-application-tracker-template')}>
      job application tracker template
    </a> has every column above, ready for Excel or Google Sheets. Its weak spots are the copying and
    the remembering: you paste every detail by hand, and it won’t remind you to follow up.
  </p>
  <p>
    That’s why we built <a href={resolve('/(site)')}>AppliCliq</a>, a free, open-source browser
    extension. One click on a job posting saves the title, company, location and salary; statuses
    keep their history; follow-up and interview reminders arrive on time; jobs that go quiet are
    marked ghosted after three weeks; and weekly goals and response rates are worked out for you.
    Your data stays in your browser and, if you want sync, in your own Google Drive. Already have a
    spreadsheet? Import it as a CSV and keep going. See
    <a href={resolve('/(site)/compare/[product]', { product: 'spreadsheet' })}>
      how the two compare
    </a>.
  </p>

  <h2 id="checklist">A quick checklist</h2>
  <ol>
    <li>Save each job the moment you decide to apply, with its link.</li>
    <li>Record the date you applied and set a follow-up date a week later.</li>
    <li>Move the status forward every time something happens.</li>
    <li>Follow up once or twice, then mark silent applications as ghosted.</li>
    <li>Once a week, check your numbers and adjust where you apply.</li>
  </ol>
</Article>
