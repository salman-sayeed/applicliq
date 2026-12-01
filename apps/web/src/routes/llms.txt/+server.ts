import { CHROMIUM_ZIP_URL, STORES } from '#lib/config.ts';
import { COMPARISONS } from '#lib/compare.ts';
import { GITHUB_URL, SITE_URL } from '#lib/links.ts';
import { SITE_DESCRIPTION } from '#lib/seo.ts';

export const prerender = true;

/**
 * /llms.txt (https://llmstxt.org): a plain summary of AppliCliq for AI assistants and crawlers.
 * Built from the same config as the pages, so store links and comparisons stay current.
 */
export function GET(): Response {
  const live = STORES.filter((s) => s.status === 'live');
  const soon = STORES.filter((s) => s.status === 'coming-soon').map((s) => s.name);
  const text = `# AppliCliq

> ${SITE_DESCRIPTION}

AppliCliq is a job application tracker for job seekers who apply to many jobs across job boards and company sites and want one private, free place to follow them. It is made by Salman Sayeed and is open source under the MIT licence (${GITHUB_URL}).

## Key features

- Save a job posting from any site in one click (or Alt+Shift+S): title, company, location, salary and description are read from the page. Sites read directly include LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, Wellfound and Bdjobs; most others through their structured job data.
- Track each application through statuses: saved, applied, assessment, interview, offer, rejected, ghosted, withdrawn, with full history.
- List and drag-and-drop board views, daily/weekly/monthly goals, streaks and response-rate insights.
- Follow-up, interview and offer-deadline reminders; applications with no reply are marked ghosted after 21 days (configurable).
- Import a LinkedIn data export or any CSV spreadsheet; export CSV or a JSON backup.
- Optional extras, each off or on in Settings: Resume match (which skills a posting asks for that a resume has or lacks; no AI), Autofill for Greenhouse, Lever, Ashby, Google Forms and Microsoft Forms (the user always submits), Gmail suggestions (reads only the open email, on the device), offer comparison, duplicate detection, encrypted sync.
- Works offline.

## Privacy model

- No AppliCliq server, database or account. Data is stored in the browser (IndexedDB).
- Optional sync uses the user's own Google Drive, in the hidden app data folder (OAuth scope drive.appdata only: the app cannot see other Drive files).
- Optional end-to-end encryption of the synced file with a passphrase (AES-256-GCM, PBKDF2) and a recovery code.
- No analytics, ads or AI services in the extension or the dashboard. The public website counts visits with Cloudflare Web Analytics (no cookies).

## Price

Free. Every feature, no paid plan, no job limit. Optional donations.

## Install

${live.map((s) => `- ${s.name}: ${s.url}`).join('\n')}
- Chrome, Edge, Brave, Opera, Vivaldi, Arc (manual install from the latest release): ${SITE_URL}/install
- Latest Chromium build: ${CHROMIUM_ZIP_URL}
- Coming soon: ${soon.join(', ')}
- Desktop browsers only; there is no phone app.

## Main pages

- [Home](${SITE_URL}/): overview, screenshots and features
- [Install](${SITE_URL}/install): store links and manual install steps
- [FAQ](${SITE_URL}/faq): price, data storage, browsers, phones, sync
- [Privacy policy](${SITE_URL}/privacy): exactly what is stored and where
- [How to track job applications](${SITE_URL}/guides/how-to-track-job-applications): practical guide
- [Job application tracker template](${SITE_URL}/job-application-tracker-template): free CSV for Excel and Google Sheets
${COMPARISONS.map((c) => `- [AppliCliq vs ${c.name}](${SITE_URL}/compare/${c.slug}): comparison table`).join('\n')}
- [Job seekers in Bangladesh](${SITE_URL}/bangladesh): tracking Bdjobs, LinkedIn and company-site applications
- [Web dashboard](${SITE_URL}/app): the tracker in a browser tab, after signing in with Google
- [Source code](${GITHUB_URL})
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
