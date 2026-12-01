/**
 * Questions on /faq (also its FAQPage JSON-LD, so keep answers plain text). Grouped for the page;
 * `faqItems` flattens them. Keep answers in step with the privacy policy and the home page.
 */
export type FaqGroup = { title: string; items: { q: string; a: string }[] };

export const FAQ: readonly FaqGroup[] = [
  {
    title: 'The basics',
    items: [
      {
        q: 'What is AppliCliq?',
        a: 'AppliCliq is a job application tracker. It is a browser extension that saves job postings from any job site in one click, and a dashboard where you follow each application from saved to applied, interview and offer, with reminders, goals and stats.',
      },
      {
        q: 'Is AppliCliq free?',
        a: 'Yes. Every feature is free, with no paid plan, no job limit, no ads and no trial. AppliCliq is open source under the MIT licence; if you find it useful you can support it with a donation, but you never have to.',
      },
      {
        q: 'Do I need to create an account?',
        a: 'No. The extension works as soon as you install it. Signing in with Google is only needed if you want your jobs to sync between browsers, and it does not create an AppliCliq account.',
      },
      {
        q: 'Who makes AppliCliq?',
        a: 'AppliCliq is made by Salman Sayeed, a developer, as an open-source project. The full source code is on GitHub, where anyone can read it, report a problem or suggest a change.',
      },
      {
        q: 'Does AppliCliq use AI?',
        a: 'No. Saving jobs, Resume match, autofill and Gmail suggestions all run on your device with plain rules and word lists. Nothing is sent to an AI service.',
      },
    ],
  },
  {
    title: 'Browsers and devices',
    items: [
      {
        q: 'Does it work on Chrome?',
        a: 'Yes. Until the Chrome Web Store listing is live, you install it by hand from the latest release: download the zip, unzip it and load it on chrome://extensions with developer mode on. The install page walks you through it. The same works in Edge, Brave, Opera, Vivaldi and Arc.',
      },
      {
        q: 'Does it work on Firefox?',
        a: 'Yes. AppliCliq is on Firefox Add-ons, so it installs in one click and updates itself.',
      },
      {
        q: 'Does it work on Safari?',
        a: 'Not yet. A Safari version is planned.',
      },
      {
        q: 'Does it work on phones?',
        a: 'Not yet. AppliCliq is a desktop browser extension, and phone browsers mostly don’t support extensions. Saving jobs and the full dashboard are designed for a computer.',
      },
      {
        q: 'Which job sites does it support?',
        a: 'Most of them. It reads LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, Wellfound and Bdjobs directly, and most other job boards and company career pages through the job details they publish for search engines. If a site isn’t read well, you can pick the text from the page or type it in.',
      },
    ],
  },
  {
    title: 'Your data and sync',
    items: [
      {
        q: 'Where is my data stored?',
        a: 'In your browser’s own storage (IndexedDB), on each device where you use AppliCliq. If you turn on sync, a copy is also kept in a hidden app folder in your own Google Drive. AppliCliq has no server and no database, so your job search is never sent to us.',
      },
      {
        q: 'How does sync work?',
        a: 'Sign in with Google in the extension or on the web dashboard. AppliCliq then keeps one file in your Google Drive’s hidden app data folder and syncs it when you open it, a few seconds after a change, and every 15 minutes. Each job is merged by its last change, deletions reach your other devices, and nothing is lost if you are offline: it syncs later.',
      },
      {
        q: 'Can AppliCliq see my other Google Drive files?',
        a: 'No. It asks only for the drive.appdata permission, which lets it see the files it created in its own hidden folder and nothing else in your Drive. It does not ask for your name, email or contacts.',
      },
      {
        q: 'Can I encrypt my synced data?',
        a: 'Yes. Turn on encrypted sync in Settings, Sync and data, and choose a passphrase. Your data is then encrypted in your browser before it reaches Google Drive, and you get a recovery code in case you forget the passphrase.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. Everything works without a connection, because your browser holds the data. Sync catches up the next time you are online.',
      },
      {
        q: 'Can I import my spreadsheet or LinkedIn applications?',
        a: 'Yes. Settings, Import reads your LinkedIn data export and any spreadsheet saved as CSV (from Excel, Google Sheets, Notion, Huntr, Teal and others). You check the columns and rows before anything is added, duplicates are flagged, and one click undoes an import.',
      },
      {
        q: 'Can I export my data?',
        a: 'Yes, any time: a CSV file for spreadsheets, or a JSON backup that AppliCliq can import again.',
      },
      {
        q: 'Does it read my email?',
        a: 'Only if you turn on Gmail suggestions, which is off by default. It then reads just the one email you open in Gmail, on your device, to suggest updating the matching job. Nothing from the email is stored or sent anywhere, and a job only changes when you click.',
      },
      {
        q: 'Does this website track me?',
        a: 'The public pages of this website count visits with Cloudflare Web Analytics, which uses no cookies and collects no personal data. The extension and the web dashboard have no analytics at all.',
      },
    ],
  },
];

export const faqItems = FAQ.flatMap((g) => g.items);
