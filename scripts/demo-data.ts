// Fictional demo data for screenshots and demos. Every company, person, address and URL here is
// made up (`.example` domains). Only scripts/screenshots.ts uses it: no app imports this file,
// so it never reaches a production build (the screenshot script checks the build for it too).
//
// Dates are relative to `now`, so the data always looks current. To get a file you can import
// by hand (Settings → Sync & data → Import):
//   node --experimental-strip-types scripts/demo-data.ts demo-data.json
import { writeFileSync } from 'node:fs';
import type {
  AutofillProfile,
  AutofillRecord,
  Job,
  JobStatus,
  LocalState,
  Resume,
  Settings,
  SettingsPatch,
} from '../packages/core/src/index.ts';

const DAY = 86_400_000;

/** Strings the screenshot script looks for in build output: they must never be in it. */
export const DEMO_MARKERS = ['Alex Rahman', 'Northwind Labs', 'Wrenfield Analytics'];

type Salary = NonNullable<Job['salary']>;
type Seed = {
  company: string;
  title: string;
  location: string;
  workType: NonNullable<Job['workType']>;
  salary?: Salary;
  source: string;
  tags?: string[];
  /** [status, days ago], oldest first. */
  steps: [JobStatus, number][];
  extra?: Partial<Job> & { interviewIn?: number; followUpIn?: number; resume?: 'fe' | 'fs' };
};

const usd = (min: number, max: number): Salary => ({ min, max, currency: 'USD', period: 'year' });
const eur = (min: number, max: number): Salary => ({ min, max, currency: 'EUR', period: 'year' });
const bdt = (min: number, max: number): Salary => ({ min, max, currency: 'BDT', period: 'month' });

/** ~40 applications over the last four months, every status and source. */
const SEEDS: Seed[] = [
  // --- Saved -----------------------------------------------------------------------------------
  {
    company: 'Halcyon Grid',
    title: 'Frontend Engineer, Energy Dashboards',
    location: 'Remote (US)',
    workType: 'remote',
    salary: usd(125000, 150000),
    source: 'linkedin',
    tags: ['priority'],
    steps: [['saved', 0]],
  },
  {
    company: 'Paperkite',
    title: 'Svelte Developer',
    location: 'Lisbon, Portugal',
    workType: 'hybrid',
    salary: eur(52000, 64000),
    source: 'wellfound',
    tags: ['svelte'],
    steps: [['saved', 1]],
  },
  {
    company: 'Owlbridge',
    title: 'Senior UI Engineer',
    location: 'Toronto, Canada',
    workType: 'hybrid',
    source: 'greenhouse',
    steps: [['saved', 2]],
  },
  {
    company: 'Mosscape',
    title: 'Design Engineer',
    location: 'Remote',
    workType: 'remote',
    source: 'Company site',
    tags: ['design'],
    steps: [['saved', 3]],
  },
  {
    company: 'Tamarind Logistics',
    title: 'Software Engineer, Web',
    location: 'Dhaka, Bangladesh',
    workType: 'onsite',
    salary: bdt(160000, 220000),
    source: 'bdjobs',
    steps: [['saved', 4]],
  },
  {
    company: 'Quillsmith',
    title: 'Frontend Developer',
    location: 'Amsterdam, Netherlands',
    workType: 'hybrid',
    salary: eur(60000, 72000),
    source: 'indeed',
    steps: [['saved', 5]],
  },
  // --- Applied ---------------------------------------------------------------------------------
  {
    company: 'Northwind Labs',
    title: 'Senior Frontend Engineer',
    location: 'Berlin, Germany',
    workType: 'hybrid',
    salary: eur(78000, 92000),
    source: 'greenhouse',
    tags: ['priority', 'react'],
    steps: [
      ['saved', 7],
      ['applied', 6],
    ],
    extra: {
      contact: { name: 'Mira Hoffmann', email: 'mira@northwind.example' },
      notes: 'Referred by Sam from the meetup. Ask about the editor rewrite.',
      resume: 'fe',
    },
  },
  {
    company: 'Sundial Health',
    title: 'Full Stack Engineer',
    location: 'Remote (EU)',
    workType: 'remote',
    salary: eur(70000, 85000),
    source: 'lever',
    tags: ['healthtech'],
    steps: [
      ['saved', 1],
      ['applied', 0],
    ],
    extra: { resume: 'fs' },
  },
  {
    company: 'Gingko Mobility',
    title: 'React Native Engineer',
    location: 'Singapore',
    workType: 'onsite',
    salary: usd(95000, 115000),
    source: 'linkedin',
    tags: ['react'],
    steps: [
      ['saved', 2],
      ['applied', 1],
    ],
  },
  {
    company: 'Driftwood Data',
    title: 'Frontend Engineer',
    location: 'Remote (US)',
    workType: 'remote',
    salary: usd(115000, 135000),
    source: 'greenhouse',
    steps: [
      ['saved', 3],
      ['applied', 2],
    ],
  },
  {
    company: 'Kitebird',
    title: 'TypeScript Engineer',
    location: 'Dhaka, Bangladesh',
    workType: 'hybrid',
    salary: bdt(180000, 250000),
    source: 'linkedin',
    steps: [
      ['saved', 4],
      ['applied', 3],
    ],
  },
  {
    company: 'Plumtree Software',
    title: 'Web Platform Engineer',
    location: 'Austin, TX',
    workType: 'hybrid',
    salary: usd(130000, 155000),
    source: 'Referral',
    steps: [
      ['saved', 5],
      ['applied', 4],
    ],
    extra: { contact: { name: 'Jordan Pike', email: 'jordan@plumtree.example' } },
  },
  {
    company: 'Umberline',
    title: 'Frontend Developer',
    location: 'Berlin, Germany',
    workType: 'onsite',
    salary: eur(58000, 68000),
    source: 'indeed',
    steps: [
      ['saved', 6],
      ['applied', 5],
    ],
  },
  {
    company: 'Ravenmoor Games',
    title: 'UI Programmer',
    location: 'Remote',
    workType: 'remote',
    source: 'indeed',
    tags: ['contract'],
    steps: [
      ['saved', 9],
      ['applied', 8],
    ],
  },
  {
    company: 'Sablewood',
    title: 'Frontend Engineer II',
    location: 'New York, NY',
    workType: 'hybrid',
    salary: usd(140000, 165000),
    source: 'linkedin',
    steps: [
      ['saved', 11],
      ['applied', 10],
    ],
  },
  {
    company: 'Zephyr Byte',
    title: 'JavaScript Engineer',
    location: 'Remote (EU)',
    workType: 'remote',
    salary: eur(62000, 75000),
    source: 'lever',
    steps: [
      ['saved', 12],
      ['applied', 11],
    ],
  },
  {
    company: 'Ferrous Labs',
    title: 'Software Engineer, Frontend',
    location: 'Dhaka, Bangladesh',
    workType: 'remote',
    salary: bdt(200000, 280000),
    source: 'linkedin',
    steps: [
      ['saved', 16],
      ['applied', 15],
    ],
  },
  // --- Assessment ------------------------------------------------------------------------------
  {
    company: 'Bluefjord',
    title: 'Senior Frontend Developer',
    location: 'Oslo, Norway',
    workType: 'hybrid',
    salary: eur(80000, 95000),
    source: 'greenhouse',
    steps: [
      ['saved', 10],
      ['applied', 9],
      ['assessment', 5],
    ],
    extra: { followUpIn: 2, notes: 'Take-home: build a booking calendar. Due Friday.' },
  },
  {
    company: 'Tessellate Cloud',
    title: 'Frontend Engineer, Console',
    location: 'Remote (US)',
    workType: 'remote',
    salary: usd(135000, 160000),
    source: 'lever',
    steps: [
      ['saved', 13],
      ['applied', 12],
      ['assessment', 8],
    ],
  },
  {
    company: 'Yarrow Health',
    title: 'Full Stack Developer',
    location: 'Dhaka, Bangladesh',
    workType: 'onsite',
    salary: bdt(150000, 190000),
    source: 'linkedin',
    steps: [
      ['saved', 19],
      ['applied', 18],
      ['assessment', 13],
    ],
  },
  // --- Interview -------------------------------------------------------------------------------
  {
    company: 'Cobalt Analytics',
    title: 'Senior Software Engineer, Web',
    location: 'Dublin, Ireland',
    workType: 'hybrid',
    salary: eur(85000, 100000),
    source: 'linkedin',
    tags: ['priority'],
    steps: [
      ['saved', 15],
      ['applied', 14],
      ['assessment', 10],
      ['interview', 6],
    ],
    extra: {
      interviewIn: 2,
      contact: { name: 'Priya Nair', email: 'priya@cobalt.example' },
      notes:
        'Final round with the platform team on Thursday. Prepare the design-system case study and questions about on-call.',
      resume: 'fe',
    },
  },
  {
    company: 'Velvet Compass',
    title: 'Product Engineer',
    location: 'Remote',
    workType: 'remote',
    salary: usd(120000, 140000),
    source: 'indeed',
    steps: [
      ['saved', 21],
      ['applied', 20],
      ['interview', 11],
    ],
    extra: { interviewIn: 4 },
  },
  {
    company: 'Brightpath Learning',
    title: 'Frontend Engineer',
    location: 'Amsterdam, Netherlands',
    workType: 'hybrid',
    salary: eur(65000, 78000),
    source: 'Referral',
    tags: ['edtech'],
    steps: [
      ['saved', 27],
      ['applied', 26],
      ['interview', 16],
    ],
    extra: { interviewIn: 6 },
  },
  {
    company: 'Atlas Freightworks',
    title: 'Software Engineer II',
    location: 'Dhaka, Bangladesh',
    workType: 'hybrid',
    salary: bdt(220000, 300000),
    source: 'linkedin',
    steps: [
      ['saved', 34],
      ['applied', 33],
      ['assessment', 27],
      ['interview', 19],
    ],
  },
  // --- Offer -----------------------------------------------------------------------------------
  {
    company: 'Lumen Health',
    title: 'Senior Product Engineer',
    location: 'Remote (US)',
    workType: 'remote',
    salary: usd(130000, 150000),
    source: 'greenhouse',
    tags: ['healthtech'],
    steps: [
      ['saved', 46],
      ['applied', 45],
      ['assessment', 38],
      ['interview', 30],
      ['offer', 6],
    ],
    extra: {
      offer: {
        base: 142000,
        currency: 'USD',
        period: 'year',
        bonus: '10% target',
        equity: '0.05% over 4 years',
        benefits: ['Health, dental, vision', '$2,000 learning budget', 'Home office stipend'],
        pros: 'Fully remote, strong design culture, mission I care about.',
        cons: 'Late-afternoon meetings with the US team.',
      },
      notes: 'Offer call with Dana went well. Asked for a few days to compare.',
      resume: 'fs',
    },
  },
  {
    company: 'Wrenfield Analytics',
    title: 'Frontend Lead',
    location: 'Berlin, Germany',
    workType: 'hybrid',
    salary: eur(85000, 98000),
    source: 'lever',
    steps: [
      ['saved', 53],
      ['applied', 52],
      ['interview', 40],
      ['offer', 10],
    ],
    extra: {
      offer: {
        base: 94000,
        currency: 'EUR',
        period: 'year',
        bonus: '€8,000 signing',
        equity: 'Virtual shares',
        benefits: ['30 days holiday', 'Public transport pass', 'Relocation support'],
        pros: 'Lead role, small team, great office.',
        cons: 'Three office days a week.',
      },
    },
  },
  // --- Rejected --------------------------------------------------------------------------------
  {
    company: 'Cobalt Analytics',
    title: 'Data Visualization Engineer',
    location: 'Dublin, Ireland',
    workType: 'hybrid',
    source: 'greenhouse',
    steps: [
      ['saved', 25],
      ['applied', 24],
      ['rejected', 17],
    ],
  },
  {
    company: 'Marigold Foods',
    title: 'Frontend Developer',
    location: 'Remote (EU)',
    workType: 'remote',
    source: 'indeed',
    steps: [
      ['saved', 8],
      ['applied', 7],
      ['rejected', 2],
    ],
  },
  {
    company: 'Nimbus & Pine',
    title: 'UI Engineer',
    location: 'Seattle, WA',
    workType: 'onsite',
    salary: usd(125000, 145000),
    source: 'linkedin',
    steps: [
      ['saved', 39],
      ['applied', 38],
      ['interview', 28],
      ['rejected', 22],
    ],
    extra: { notes: 'Good feedback on the pairing session; they hired internally.' },
  },
  {
    company: 'Lanternfish Labs',
    title: 'Frontend Engineer',
    location: 'Remote',
    workType: 'remote',
    source: 'greenhouse',
    steps: [
      ['saved', 61],
      ['applied', 60],
      ['rejected', 51],
    ],
  },
  {
    company: 'Orchard Commerce',
    title: 'JavaScript Developer',
    location: 'Munich, Germany',
    workType: 'onsite',
    salary: eur(58000, 66000),
    source: 'indeed',
    steps: [
      ['saved', 76],
      ['applied', 75],
      ['assessment', 70],
      ['rejected', 64],
    ],
  },
  {
    company: 'Kestrel Games',
    title: 'Web Developer',
    location: 'Remote',
    workType: 'remote',
    source: 'indeed',
    steps: [
      ['saved', 91],
      ['applied', 90],
      ['rejected', 84],
    ],
  },
  {
    company: 'Pinecone Travel',
    title: 'Frontend Engineer',
    location: 'Barcelona, Spain',
    workType: 'hybrid',
    salary: eur(50000, 60000),
    source: 'linkedin',
    steps: [
      ['saved', 111],
      ['applied', 110],
      ['interview', 100],
      ['rejected', 94],
    ],
  },
  // --- Ghosted ---------------------------------------------------------------------------------
  {
    company: 'Saffron Media',
    title: 'Frontend Developer',
    location: 'Remote',
    workType: 'remote',
    source: 'indeed',
    steps: [
      ['saved', 41],
      ['applied', 40],
      ['ghosted', 19],
    ],
  },
  {
    company: 'Granite Security',
    title: 'Frontend Engineer',
    location: 'Vienna, Austria',
    workType: 'onsite',
    source: 'linkedin',
    steps: [
      ['saved', 56],
      ['applied', 55],
      ['ghosted', 34],
    ],
  },
  {
    company: 'Ember Energy',
    title: 'Svelte Developer',
    location: 'Hamburg, Germany',
    workType: 'hybrid',
    salary: eur(62000, 72000),
    source: 'greenhouse',
    tags: ['svelte'],
    steps: [
      ['saved', 71],
      ['applied', 70],
      ['ghosted', 49],
    ],
  },
  {
    company: 'Beacon Logistics',
    title: 'TypeScript Engineer',
    location: 'Dhaka, Bangladesh',
    workType: 'remote',
    source: 'linkedin',
    steps: [
      ['saved', 96],
      ['applied', 95],
      ['ghosted', 74],
    ],
  },
  {
    company: 'Meridian Books',
    title: 'Frontend Engineer, Growth',
    location: 'Remote (UK)',
    workType: 'remote',
    source: 'lever',
    steps: [
      ['saved', 117],
      ['applied', 116],
      ['ghosted', 95],
    ],
  },
  // --- Withdrawn -------------------------------------------------------------------------------
  {
    company: 'Willow Insurance',
    title: 'Frontend Engineer',
    location: 'Paris, France',
    workType: 'hybrid',
    source: 'greenhouse',
    steps: [
      ['saved', 31],
      ['applied', 30],
      ['interview', 23],
      ['withdrawn', 9],
    ],
    extra: { notes: 'Withdrew: the role turned out to be mostly backend.' },
  },
  {
    company: 'Quartz Mobility',
    title: 'Senior React Developer',
    location: 'Remote (EU)',
    workType: 'remote',
    salary: eur(85000, 100000),
    source: 'Referral',
    tags: ['react'],
    steps: [
      ['saved', 86],
      ['applied', 85],
      ['interview', 77],
      ['withdrawn', 72],
    ],
  },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const RESUME_IDS = { fe: 'demo-resume-frontend', fs: 'demo-resume-fullstack' } as const;

const FRONTEND_RESUME = `Alex Rahman
Senior Frontend Engineer · Dhaka, Bangladesh · alex@example.com

SUMMARY
Frontend engineer with 7 years of experience building fast, accessible web apps with TypeScript, React and Svelte.

EXPERIENCE
Senior Frontend Engineer, Example Corp (2022–present)
- Led the migration of a large dashboard from JavaScript to TypeScript and React.
- Built a design system with Storybook and Tailwind CSS used by 6 product teams.
- Cut page load time by 40% with code splitting, caching and performance budgets.
- Set up end-to-end tests with Playwright and unit tests with Jest; CI/CD with GitHub Actions.

Frontend Engineer, Sample Studio (2019–2022)
- Shipped a Svelte and SvelteKit storefront; GraphQL and REST APIs.
- Accessibility (WCAG 2.1 AA) audits and fixes across the product.

SKILLS
TypeScript, JavaScript, React, Svelte, SvelteKit, Next.js, HTML, CSS, Tailwind CSS, GraphQL, REST, Node.js, Jest, Playwright, Storybook, Webpack, Vite, Git, Figma, accessibility, performance optimization, agile.

EDUCATION
BSc in Computer Science and Engineering, Example University (2018)`;

const FULLSTACK_RESUME = `Alex Rahman
Full Stack Engineer · Dhaka, Bangladesh · alex@example.com

SUMMARY
Full stack engineer comfortable across the stack: TypeScript, React, Node.js and PostgreSQL.

EXPERIENCE
Senior Frontend Engineer, Example Corp (2022–present)
- Built Node.js and Express services with PostgreSQL and Redis behind the dashboard.
- Containerized services with Docker; deployed to AWS (ECS, S3, CloudFront).
- React and TypeScript frontend, GraphQL API, Jest and Playwright tests.

Frontend Engineer, Sample Studio (2019–2022)
- SvelteKit storefront, REST APIs, CI/CD with GitHub Actions.

SKILLS
TypeScript, JavaScript, React, Node.js, Express, PostgreSQL, Redis, GraphQL, REST, Docker, AWS, CI/CD, Git, Jest, Playwright, HTML, CSS, Tailwind CSS, agile.`;

export const DEMO_PROFILE: AutofillProfile = {
  firstName: 'Alex',
  lastName: 'Rahman',
  fullName: 'Alex Rahman',
  preferredName: 'Alex',
  pronouns: '',
  email: 'alex@example.com',
  phoneCountryCode: '880',
  phoneNumber: '1700 000000',
  city: 'Dhaka',
  country: 'Bangladesh',
  address: '',
  linkedin: 'https://www.linkedin.com/in/alex-rahman-example',
  github: 'https://github.com/alex-rahman-example',
  website: 'https://alex.example.com',
  otherLinks: [],
  currentTitle: 'Senior Frontend Engineer',
  currentCompany: 'Example Corp',
  yearsExperience: '7',
  workAuthorization: [{ country: 'Bangladesh', authorized: true }],
  needsSponsorship: 'yes',
  noticePeriod: '1 month',
  earliestStartDate: '',
  willingToRelocate: 'yes',
  remotePreference: 'remote',
  salaryAmount: '120000',
  salaryCurrency: 'USD',
  salaryPeriod: 'year',
  school: 'Example University',
  degree: "Bachelor's",
  fieldOfStudy: 'Computer Science and Engineering',
  graduationYear: '2018',
  howDidYouHear: 'Job board',
};

export type DemoData = {
  jobs: Job[];
  resumes: Resume[];
  autofill: AutofillRecord[];
  /** Written to both settings rows: each keeps only its own keys (see `combineSettings`). */
  settings: SettingsPatch & { version?: number; updatedAt: number };
  localState: LocalState;
};

export function demoData(now = Date.now()): DemoData {
  const at = (daysAgo: number, hour = 10) => {
    const d = new Date(now - daysAgo * DAY);
    d.setHours(hour, (daysAgo * 17 + hour * 7) % 60, 0, 0);
    // "Today" entries stay in the past.
    return Math.min(d.getTime(), now - 60_000 * (hour + 1));
  };

  const jobs = SEEDS.map((seed, i): Job => {
    const { interviewIn, followUpIn, resume, ...extra } = seed.extra ?? {};
    const history = seed.steps.map(([status, daysAgo], k) => ({
      status,
      at: at(daysAgo, 9 + ((i + k) % 8)),
    }));
    const last = history.at(-1)!;
    const id = `demo-${String(i + 1).padStart(2, '0')}-${slug(seed.company)}`;
    return {
      id,
      url: `https://jobs.example.com/${slug(seed.company)}/${slug(seed.title)}`,
      title: seed.title,
      company: seed.company,
      location: seed.location,
      workType: seed.workType,
      ...(seed.salary ? { salary: seed.salary } : {}),
      source: seed.source,
      status: last.status,
      history,
      ...(seed.tags ? { tags: seed.tags } : {}),
      ...(resume ? { resumeId: RESUME_IDS[resume] } : {}),
      ...(interviewIn !== undefined ? { interviewAt: at(-interviewIn, 14) } : {}),
      ...(followUpIn !== undefined ? { followUpAt: at(-followUpIn, 9) } : {}),
      ...extra,
      ...(extra.offer ? { offer: { ...extra.offer, deadline: at(-5, 17) } } : {}),
      createdAt: history[0]!.at,
      updatedAt: last.at,
    };
  });

  const resumes: Resume[] = [
    {
      id: RESUME_IDS.fe,
      name: 'Frontend 2026',
      text: FRONTEND_RESUME,
      createdAt: at(100),
      updatedAt: at(20),
    },
    {
      id: RESUME_IDS.fs,
      name: 'Full stack 2026',
      text: FULLSTACK_RESUME,
      createdAt: at(80),
      updatedAt: at(30),
    },
  ];

  const autofill: AutofillRecord[] = [
    { id: 'profile', profile: DEMO_PROFILE, updatedAt: at(10) },
    {
      id: 'demo-answer-why',
      kind: 'answer',
      question: 'Why do you want to work here?',
      answer:
        'I have used your product for years, and I would love to help make it faster and more accessible.',
      createdAt: at(30),
      updatedAt: at(30),
    },
  ];

  const settings: DemoData['settings'] = {
    updatedAt: at(1),
    goals: { daily: 1, weekly: 6, monthly: 20 },
    labels: {
      tags: [
        { name: 'priority', color: 'red' },
        { name: 'react', color: 'blue' },
        { name: 'svelte', color: 'orange' },
        { name: 'healthtech', color: 'green' },
        { name: 'design', color: 'purple' },
        { name: 'edtech', color: 'teal' },
        { name: 'contract', color: 'gray' },
      ] as Settings['labels']['tags'],
    },
    helpers: { myName: 'Alex Rahman' },
    resumes: { defaultResumeId: RESUME_IDS.fe },
    // Device-only switches (the screenshot browser grants their permissions).
    features: { autofill: true, gmailSuggestions: true },
    // No notifications popping up over the shots.
    notifications: { followUpReminders: false, interviewReminderOffset: null },
    insights: { weeklyRecap: false },
  };

  return { jobs, resumes, autofill, settings, localState: { onboardingDone: true } };
}

// `node --experimental-strip-types scripts/demo-data.ts out.json`: an export file to import by hand.
if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] ?? 'demo-data.json';
  const { jobs, resumes, autofill, settings } = demoData();
  writeFileSync(
    out,
    JSON.stringify(
      { schemaVersion: 2, updatedAt: Date.now(), records: jobs, resumes, autofill, settings },
      null,
      2,
    ) + '\n',
  );
  console.log(`Wrote ${jobs.length} demo jobs to ${out}`);
}
