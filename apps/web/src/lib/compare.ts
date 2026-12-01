/**
 * The /compare pages. Facts about other products come only from their public websites, read on
 * `LAST_CHECKED`; anything those pages didn't say is written as "Not stated" rather than guessed.
 * Lines marked `TODO(verify)` are ones to re-check by hand before relying on them (search the
 * repo for it). When a product changes its pricing or features, update the row and the date.
 */

/** When the other products' public pages were last read. */
export const LAST_CHECKED = '2026-12-01';

export type Row = {
  label: string;
  /** AppliCliq's value. */
  us: string;
  /** The other product's value. */
  them: string;
};

export type Comparison = {
  slug: string;
  /** Short product name, as in "AppliCliq vs Huntr". */
  name: string;
  title: string;
  description: string;
  intro: string;
  /** Pages the facts came from. */
  sources: { label: string; url: string }[];
  rows: Row[];
  /** Where the other option is the better fit: said plainly. */
  theyFit: string[];
  /** Where AppliCliq is the better fit. */
  weFit: string[];
};

/** AppliCliq's side, shared by every comparison (kept in step with the home page and FAQ). */
const US = {
  price: 'Free, every feature. No paid plan.',
  storage:
    'In your browser (IndexedDB), and optionally a hidden app folder in your own Google Drive',
  account: 'None. Signing in with Google is only for sync, and optional',
  openSource: 'Yes, MIT licence; the code is on GitHub',
  extension:
    'Firefox Add-ons; Chrome, Edge, Brave and Opera by manual install (store listings coming)',
  mobile: 'No mobile app yet',
  tracking: 'Unlimited jobs, list and drag-and-drop board',
  resume:
    'No resume builder. Resume match lists skills a posting asks for that your resume has or lacks',
  ai: 'None. Everything runs on your device without AI services',
  autofill: 'Yes: Greenhouse, Lever, Ashby, Google Forms and Microsoft Forms, after a preview',
  importExport: 'Import LinkedIn exports and CSV; export CSV and JSON',
  offline: 'Yes, fully; sync catches up later',
  email: 'Optional Gmail suggestions: reads only the email you open, on your device',
};

export const COMPARISONS: readonly Comparison[] = [
  {
    slug: 'huntr',
    name: 'Huntr',
    title: 'AppliCliq vs Huntr: Job Tracker Comparison',
    description:
      'AppliCliq and Huntr compared: price, where your data is stored, open source, extension, AI and autofill. A fair, side-by-side look.',
    intro:
      'Huntr is a popular job search tracker and resume builder with a free plan and a paid Pro plan. AppliCliq is a free, open-source browser extension that keeps your data on your own devices. Both save jobs from job sites and put them on a board; they differ mostly in price, AI tools and where your data lives.',
    sources: [
      { label: 'huntr.co/pricing', url: 'https://huntr.co/pricing' },
      { label: 'huntr.co', url: 'https://huntr.co/' },
      { label: 'huntr.co/mobile', url: 'https://huntr.co/mobile' },
      { label: 'Huntr privacy policy', url: 'https://huntr.co/privacy' },
    ],
    rows: [
      {
        label: 'Price',
        us: US.price,
        them: 'Free plan; Pro is $40 a month, $90 every 3 months or $160 every 6 months',
      },
      {
        label: 'Free plan job limit',
        us: 'No limit',
        them: 'Up to 100 tracked jobs (unlimited on Pro)',
      },
      {
        label: 'Where your data is stored',
        us: US.storage,
        them: 'On Huntr’s servers (“secured servers”, per its privacy policy)',
      },
      { label: 'Account needed', us: US.account, them: 'Yes, a Huntr account' },
      // TODO(verify): nothing on huntr.co says either way; check for a public repository.
      { label: 'Open source', us: US.openSource, them: 'Not stated on its website' },
      {
        label: 'Browser extension',
        us: US.extension,
        them: 'Chrome extension (“Chrome Job Clipper”)',
      },
      { label: 'Mobile app', us: US.mobile, them: 'iOS and Android apps' },
      {
        label: 'Job tracking',
        us: US.tracking,
        them: 'Drag-and-drop job tracker, map view, interview tracker',
      },
      {
        label: 'Resume builder',
        us: US.resume,
        them: 'Yes, with templates and PDF export',
      },
      {
        label: 'AI features',
        us: US.ai,
        them: 'AI resume writing, tailoring and review, cover letters (a few credits free, unlimited on Pro)',
      },
      {
        label: 'Autofill',
        us: US.autofill,
        them: 'Yes, through the Chrome extension (unlimited on the free plan)',
      },
      // TODO(verify): import/export isn't mentioned on the pages read.
      { label: 'Import and export', us: US.importExport, them: 'Not stated on its website' },
      // TODO(verify): offline use isn't mentioned on the pages read.
      { label: 'Works offline', us: US.offline, them: 'Not stated on its website' },
      {
        label: 'Contacts',
        us: 'One contact per job',
        them: 'Contact tracker, unlimited on the free plan',
      },
      // TODO(verify): no mailbox integration is described on the pages read.
      { label: 'Email', us: US.email, them: 'Not stated on its website' },
    ],
    theyFit: [
      'You want AI help writing and tailoring resumes and cover letters in the same tool.',
      'You want a phone app, or to share your board with someone.',
      'You track fewer than 100 jobs, or you’re happy to pay for Pro.',
    ],
    weFit: [
      'You want a tracker that is free with no job limit and no paid tier.',
      'You’d rather your job search stayed on your devices and your own Google Drive, with no account.',
      'You use Firefox, or want code you can read and check yourself.',
    ],
  },
  {
    slug: 'teal',
    name: 'Teal',
    title: 'AppliCliq vs Teal: Job Tracker Comparison',
    description:
      'AppliCliq and Teal compared: price, where your data is stored, open source, browser extension, resume and AI tools. A fair, side-by-side look.',
    intro:
      'Teal is a career platform with a job tracker, an AI resume builder and many writing tools, free to start with a paid Teal+ plan. AppliCliq is a free, open-source browser extension focused on tracking applications, with your data kept on your own devices. Both have unlimited job tracking for free; Teal adds resume and AI tools, AppliCliq adds privacy and offline use.',
    sources: [
      { label: 'tealhq.com/pricing', url: 'https://www.tealhq.com/pricing' },
      { label: 'tealhq.com/tools/job-tracker', url: 'https://www.tealhq.com/tools/job-tracker' },
    ],
    rows: [
      {
        label: 'Price',
        us: US.price,
        them: 'Free plan; Teal+ is $13 every 7 days, $29 every 30 days or $79 every 90 days',
      },
      {
        label: 'Free plan job limit',
        us: 'No limit',
        them: 'Unlimited job tracking',
      },
      // TODO(verify): read from "Sign up" on every tool; confirm in Teal's privacy policy.
      {
        label: 'Where your data is stored',
        us: US.storage,
        them: 'In your Teal account, on Teal’s service',
      },
      { label: 'Account needed', us: US.account, them: 'Yes, a Teal account' },
      // TODO(verify): nothing on tealhq.com says either way.
      { label: 'Open source', us: US.openSource, them: 'Not stated on its website' },
      {
        label: 'Browser extension',
        us: US.extension,
        them: 'Chrome extension; saves jobs from Indeed, Glassdoor, BuiltIn and more',
      },
      // TODO(verify): no mobile app is mentioned on the pages read.
      { label: 'Mobile app', us: US.mobile, them: 'Not stated on the pages checked' },
      {
        label: 'Job tracking',
        us: US.tracking,
        them: 'Unlimited, by stage, with a spreadsheet view, excitement ratings and checklists',
      },
      {
        label: 'Resume builder',
        us: US.resume,
        them: 'Yes, unlimited resumes and templates; keyword matching and a match score',
      },
      {
        label: 'AI features',
        us: US.ai,
        them: 'AI resume bullets, summaries and cover letters (a few credits free, unlimited on Teal+)',
      },
      // TODO(verify): autofill of application forms isn't described on the pages read.
      { label: 'Autofill', us: US.autofill, them: 'Not stated on the pages checked' },
      // TODO(verify): import/export isn't mentioned on the pages read.
      { label: 'Import and export', us: US.importExport, them: 'Not stated on the pages checked' },
      // TODO(verify): offline use isn't mentioned on the pages read.
      { label: 'Works offline', us: US.offline, them: 'Not stated on the pages checked' },
      {
        label: 'Contacts',
        us: 'One contact per job',
        them: 'Contacts linked to jobs, networking CRM',
      },
      {
        label: 'Email',
        us: US.email,
        them: '40+ email templates for each stage of the search',
      },
    ],
    theyFit: [
      'You want a resume builder and AI writing tools next to your tracker.',
      'You like a spreadsheet-style view with ratings, checklists and email templates.',
      'You’re happy with an online account, or want Teal+’s unlimited AI.',
    ],
    weFit: [
      'You want every feature free, with no subscription.',
      'You’d rather keep your job search on your devices and your own Google Drive, with no account.',
      'You use Firefox, want to work offline, or want open-source code you can check.',
    ],
  },
  {
    slug: 'spreadsheet',
    name: 'a spreadsheet',
    title: 'AppliCliq vs a Spreadsheet for Job Tracking',
    description:
      'Should you track job applications in Excel or Google Sheets, or in a tracker extension? An honest comparison, plus a free template.',
    intro:
      'Plenty of people track their job search in Excel, Google Sheets or LibreOffice, and it works. A spreadsheet is free, flexible and yours. AppliCliq does the typing for you and adds reminders, but it’s less free-form. Here is how they compare, so you can pick what suits you.',
    sources: [],
    rows: [
      {
        label: 'Price',
        us: US.price,
        them: 'Free with Google Sheets, LibreOffice or Excel on the web; desktop Excel is paid',
      },
      {
        label: 'Where your data is stored',
        us: US.storage,
        them: 'Wherever you keep the file: your computer or your cloud drive',
      },
      { label: 'Account needed', us: US.account, them: 'For Google Sheets and Excel on the web' },
      {
        label: 'Saving a job',
        us: 'One click on the posting fills in title, company, location and salary',
        them: 'Copy and paste each field by hand',
      },
      {
        label: 'Duplicates',
        us: 'Warns when you open a job you already saved, or one saved from another site',
        them: 'You check yourself (or with a formula)',
      },
      {
        label: 'Reminders',
        us: 'Follow-up, interview and offer-deadline reminders; quiet applications marked ghosted',
        them: 'None, unless you build them',
      },
      {
        label: 'Views',
        us: 'List, drag-and-drop board, goals and response-rate insights',
        them: 'Whatever you build: filters, charts, pivot tables',
      },
      {
        label: 'Flexibility',
        us: 'Fixed fields, plus notes and tags',
        them: 'Total: any column, any formula',
      },
      {
        label: 'Works offline',
        us: US.offline,
        them: 'Desktop apps yes; Google Sheets with offline mode set up',
      },
      { label: 'Phone', us: US.mobile, them: 'Spreadsheet apps on iOS and Android' },
      {
        label: 'Moving between them',
        us: 'Imports any spreadsheet saved as CSV, and exports CSV',
        them: 'Opens AppliCliq’s CSV export',
      },
    ],
    theyFit: [
      'You want complete control over the columns and formulas.',
      'You need to edit on your phone.',
      'You only apply to a handful of jobs.',
    ],
    weFit: [
      'You apply to many jobs and are tired of copying details by hand.',
      'You want reminders to follow up, and to see which applications went quiet.',
      'You want your spreadsheet history in a tracker: import the CSV and keep going.',
    ],
  },
];

export const comparisonBySlug = (slug: string): Comparison | undefined =>
  COMPARISONS.find((c) => c.slug === slug);
