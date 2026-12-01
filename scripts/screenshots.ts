// Screenshots of the extension and dashboard, with fictional demo data (scripts/demo-data.ts),
// in light and dark mode. Re-run before each release:
//
//   pnpm screenshots                  # build the extension, capture everything
//   pnpm screenshots --skip-build     # reuse apps/extension/.output/chrome-mv3
//   pnpm screenshots --only=popup-save-job,goals --theme=dark --headed
//
// One-time setup: `pnpm exec playwright install chromium`.
//
// Builds the Chrome extension, loads a copy into Playwright's Chromium (persistent context), seeds
// the demo data into the extension's IndexedDB and captures each screen at 1280x800 with a 2x
// device scale. The copy is granted all-sites access up front (the real extension asks from a
// click). Fictional pages (scripts/screenshots/*.html) stand in for job boards, an application
// form and an email; nothing is loaded from the network: every request that isn't local is
// blocked, and the email page is served at mail.google.com by Playwright itself. Writes:
//   scripts/screenshots/out/<name>-<theme>.png      2560x1600 originals (not committed)
//   apps/web/src/lib/assets/screenshots/<name>-<theme>.webp   for the website
//   store-screenshots/NN-<name>.png                 exactly 1280x800, light, for the stores
//   store-screenshots/opera/NN-<name>.png           800x500 copies for Opera
//   store-screenshots/promo-tile-440x280.png         Chrome's small promo tile (promo-tile.html)
//   store-screenshots/promo-tile-1400x560.png        Edge's large promo tile (promo-tile-large.html)
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type BrowserContext, type Page, chromium } from 'playwright';
import sharp from 'sharp';
import { DEMO_MARKERS, demoData } from './demo-data.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const fixtures = join(root, 'scripts/screenshots');
const OUT_RAW = join(fixtures, 'out');
const OUT_WEB = join(root, 'apps/web/src/lib/assets/screenshots');
const OUT_STORE = join(root, 'store-screenshots');
const EXT_BUILD = join(root, 'apps/extension/.output/chrome-mv3');

const W = 1280;
const H = 800;
const SCALE = 2;
const POPUP_W = 380;
const POPUP_MAX_H = 600;

type Theme = 'light' | 'dark';

const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
const value = (name: string) => flag(name)?.split('=')[1];
const ONLY = value('only')?.split(',');
const THEMES: Theme[] = value('theme') ? [value('theme') as Theme] : ['light', 'dark'];
const HEADED = !!flag('headed');

/** The store set: the best shots, light mode, in listing order, with their captions. */
const STORE = [
  ['popup-save-job', 'Save any job posting in one click, with a heads-up on old postings'],
  ['dashboard-board', 'Drag applications across the board as they progress'],
  ['dashboard-list', 'Every application in one list, details one click away'],
  ['sidebar-resume-match', 'See which skills a job asks for that your resume has'],
  ['insights', 'Response rates and reply times by source'],
  ['autofill-preview', 'Fill application forms from your profile, after a preview'],
  ['gmail-suggestion', 'Open an interview invite, update the job with one click'],
  ['goals', 'Goals, streaks and a heatmap of your applications'],
] as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString('base64')}`;
const DAY = 86_400_000;

// --- Build -------------------------------------------------------------------------------------

if (!flag('skip-build')) {
  console.log('Building the extension…');
  execFileSync('pnpm', ['--filter', '@applicliq/extension', 'build'], {
    cwd: root,
    stdio: 'inherit',
  });
}

/** Demo data must never ship: fail if any of it made it into a build. */
function assertNoDemoData(dir: string) {
  for (const entry of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
    const file = join(dir, entry);
    if (!statSync(file).isFile() || !/\.(js|html|json|css)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    const marker = DEMO_MARKERS.find((m) => text.includes(m));
    if (marker) throw new Error(`Demo data ("${marker}") found in a build: ${file}`);
  }
}
assertNoDemoData(EXT_BUILD);
try {
  assertNoDemoData(join(root, 'apps/web/build'));
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

// --- Fixture pages -----------------------------------------------------------------------------

type Posting = {
  host: string;
  board: string;
  accent: string;
  team: string;
  title: string;
  company: string;
  logo: string;
  logoBg: string;
  location: string;
  workType: string;
  /** Days since it was posted (also in the JSON-LD). */
  postedDaysAgo: number;
  salary?: [currency: string, min: number, max: number];
  about: string;
  requirements: string[];
  nice: string[];
};

const POSTINGS: Record<string, Posting> = {
  // The popup: an old posting with no salary, at a company applied to recently.
  popup: {
    host: 'jobs.openroles.example',
    board: 'openroles',
    accent: '#1d4ed8',
    team: 'Engineering / Data products',
    title: 'Staff Frontend Engineer, Insights',
    company: 'Cobalt Analytics',
    logo: 'C',
    logoBg: 'linear-gradient(135deg, #1d4ed8, #0891b2)',
    location: 'Dublin, Ireland',
    workType: 'Hybrid',
    postedDaysAgo: 47,
    about:
      'Cobalt Analytics turns shipping data into forecasts retailers can act on. You will lead the frontend of Insights, the charts and reports our customers open every morning.',
    requirements: [
      '8+ years building web apps with TypeScript and React',
      'Experience with data visualization (D3 or similar)',
      'You have led projects across teams',
    ],
    nice: ['GraphQL', 'Accessibility for charts and tables'],
  },
  // The sidebar: a fresh posting, with a description for Resume match.
  sidebar: {
    host: 'jobs.hireboard.example',
    board: 'hireboard',
    accent: '#0f766e',
    team: 'Engineering / Frontend',
    title: 'Senior Frontend Engineer',
    company: 'Orbital Kitchen',
    logo: 'O',
    logoBg: 'linear-gradient(135deg, #f97316, #e11d48)',
    location: 'Amsterdam, Netherlands',
    workType: 'Hybrid',
    postedDaysAgo: 3,
    salary: ['EUR', 80000, 95000],
    about:
      'Orbital Kitchen helps 2,000 restaurants run their kitchens: orders, stock and staff rotas in one calm app. You will own the web app our customers use all day.',
    requirements: [
      '5+ years of experience with TypeScript and React',
      'Strong CSS skills and a care for accessibility',
      'Experience with GraphQL APIs and Node.js',
      'Testing with Jest or Playwright',
      'Experience with Kubernetes and Terraform',
    ],
    nice: ['Svelte or SvelteKit', 'Rust or WebAssembly', 'Figma'],
  },
};

function renderPosting(p: Posting, now: number): string {
  const posted = new Date(now - p.postedDaysAgo * DAY);
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: p.title,
    hiringOrganization: { '@type': 'Organization', name: p.company },
    employmentType: 'FULL_TIME',
    datePosted: posted.toISOString().slice(0, 10),
    description: [
      p.about,
      'Requirements:',
      ...p.requirements.map((r) => `- ${r}`),
      'Nice to have:',
      ...p.nice.map((r) => `- ${r}`),
    ].join('\n'),
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: p.location.split(',')[0],
        addressCountry: p.location.split(', ')[1],
      },
    },
  };
  if (p.salary) {
    const [currency, minValue, maxValue] = p.salary;
    ld.baseSalary = {
      '@type': 'MonetaryAmount',
      currency,
      value: { '@type': 'QuantitativeValue', minValue, maxValue, unitText: 'YEAR' },
    };
  }
  const values: Record<string, string> = {
    ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, escapeHtml(String(v))])),
    posted: `Posted ${p.postedDaysAgo === 0 ? 'today' : `${p.postedDaysAgo} days ago`}`,
    jsonld: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
    requirements: p.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join(''),
    nice: p.nice.map((r) => `<li>${escapeHtml(r)}</li>`).join(''),
  };
  // Raw values (CSS, JSON-LD, list items) are trusted: they come from this file.
  values.accent = p.accent;
  values.logoBg = p.logoBg;
  return readFileSync(join(fixtures, 'job-posting.html'), 'utf8').replace(
    /\{\{(\w+)\}\}/g,
    (_, key: string) => values[key] ?? '',
  );
}

/** The email, dated now: Gmail message ids carry their time (ms << 20). */
function renderEmail(now: number): string {
  const id = (BigInt(now - 12 * 60_000) << 20n) | 0x5a3c1n;
  const date = new Date(now - 12 * 60_000).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return readFileSync(join(fixtures, 'email.html'), 'utf8')
    .replaceAll('{{msgId}}', id.toString())
    .replaceAll('{{legacyId}}', id.toString(16))
    .replaceAll('{{date}}', date);
}

/**
 * "Now" for the demo data and the pages. Early in a month it is moved back a few days (the pages'
 * clocks too), so the monthly goal ring isn't nearly empty.
 */
const NOW = (() => {
  const today = new Date();
  return today.getDate() <= 5 ? Date.now() - 5 * DAY : Date.now();
})();

/** The fictional pages, by URL. Playwright serves them; these hosts never reach the network. */
function fixturePage(url: URL): string | undefined {
  const posting = Object.values(POSTINGS).find((p) => p.host === url.hostname);
  if (posting && url.pathname.startsWith('/jobs/')) return renderPosting(posting, NOW);
  if (url.hostname === 'careers.halcyongrid.example')
    return readFileSync(join(fixtures, 'application-form.html'), 'utf8');
  if (url.hostname === 'mail.google.com') return renderEmail(NOW);
}
const postingUrl = (key: keyof typeof POSTINGS) =>
  `https://${POSTINGS[key]!.host}/jobs/${POSTINGS[key]!.title.toLowerCase().replace(/\W+/g, '-')}`;
const FORM_URL =
  'https://careers.halcyongrid.example/jobs/frontend-engineer-energy-dashboards/apply';
const GMAIL_URL = 'https://mail.google.com/mail/u/0/#inbox/FMfcgzQbdemo';
/** The address as the drawn URL bar shows it. */
const shown = (url: string) => url.replace(/^https?:\/\//, '');

// --- The extension copy ------------------------------------------------------------------------

const temp = mkdtempSync(join(tmpdir(), 'applicliq-shots-'));
const extDir = join(temp, 'extension');
cpSync(EXT_BUILD, extDir, { recursive: true });
const manifestPath = join(extDir, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
// Granted up front: the sidebar's page access, Autofill and Gmail suggestions ask for these.
manifest.host_permissions = ['<all_urls>'];
delete manifest.optional_host_permissions;
writeFileSync(manifestPath, JSON.stringify(manifest));
const iconUrl = dataUrl(readFileSync(join(extDir, 'icon/32.png')));

for (const dir of [OUT_RAW, OUT_WEB, join(OUT_STORE, 'opera')]) mkdirSync(dir, { recursive: true });

// --- Browser -----------------------------------------------------------------------------------

/**
 * Google Drive as the encryption shot sees it: signed in, with an empty app folder. Answered
 * here; with the host-resolver rule below, nothing can reach Google anyway.
 */
function fakeGoogle(url: URL) {
  const body = url.pathname.endsWith('/about')
    ? { user: { emailAddress: 'alex@example.com' } }
    : url.pathname.endsWith('/files')
      ? { files: [] }
      : {};
  return {
    contentType: 'application/json',
    headers: { ETag: '"demo"' },
    body: JSON.stringify(body),
  };
}

async function launch(theme: Theme) {
  const context = await chromium.launchPersistentContext(join(temp, `profile-${theme}`), {
    channel: 'chromium',
    headless: !HEADED,
    viewport: { width: W, height: H },
    deviceScaleFactor: SCALE,
    colorScheme: theme,
    reducedMotion: 'reduce',
    locale: 'en-US',
    args: [
      `--disable-extensions-except=${extDir}`,
      `--load-extension=${extDir}`,
      '--hide-scrollbars',
      // No DNS: the only pages are the ones `context.route` serves, even for the service worker.
      '--host-resolver-rules=MAP * ~NOTFOUND',
    ],
  });
  // Nothing leaves this machine: the fixture pages are served here, everything else is blocked.
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (!url.protocol.startsWith('http')) return route.continue();
    const body = fixturePage(url);
    if (body) return route.fulfill({ contentType: 'text/html; charset=utf-8', body });
    if (url.hostname.endsWith('googleapis.com')) return route.fulfill(fakeGoogle(url));
    return route.abort();
  });
  if (NOW < Date.now() - 60_000) await context.clock.setSystemTime(NOW);
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker');
  const id = new URL(worker.url()).host;
  return { context, id };
}

/** Closes the tabs the extension opens by itself (the welcome dashboard on install). */
async function closeExtensionTabs(context: BrowserContext, id: string, keep?: Page) {
  for (const p of context.pages())
    if (p !== keep && p.url().startsWith(`chrome-extension://${id}/`)) await p.close();
}

/** Writes the demo data straight into the extension's IndexedDB (the browser restarts after). */
async function seed(context: BrowserContext, id: string) {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${id}/dashboard.html`);
  await page.waitForLoadState('networkidle');
  await sleep(800);
  const data = demoData(NOW);
  await page.evaluate(async (data) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open('career-pocket');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const stores = ['jobs', 'settings', 'resumes', 'autofill'];
    const tx = db.transaction(stores, 'readwrite');
    for (const s of stores) tx.objectStore(s).clear();
    for (const job of data.jobs) tx.objectStore('jobs').put(job);
    for (const r of data.resumes) tx.objectStore('resumes').put(r);
    for (const r of data.autofill) tx.objectStore('autofill').put(r);
    const settings = tx.objectStore('settings');
    settings.put({ ...data.settings, id: 'app' });
    settings.put({ ...data.settings, id: 'device' });
    settings.put({ ...data.localState, id: 'state' });
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, data);
  await page.close();
  return data;
}

/** Waits for fonts, images and transitions to settle. */
async function settle(page: Page, ms = 500) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await sleep(ms);
}

/** The popup or sidebar as a tab of its own, reading `target` as if it were the active tab. */
async function openPanel(
  context: BrowserContext,
  id: string,
  kind: 'popup' | 'sidepanel',
  target: string,
  size: { width: number; height: number },
) {
  const page = await context.newPage();
  await page.setViewportSize(size);
  await page.addInitScript((target) => {
    const tabs = chrome.tabs;
    const query = tabs.query.bind(tabs);
    tabs.query = (async (q: chrome.tabs.QueryInfo) => {
      if (q.active) {
        const found = await query({ url: target.split('#')[0] + '*' });
        if (found.length) return found.slice(0, 1);
      }
      return query(q);
    }) as typeof tabs.query;
  }, target);
  await page.goto(`chrome-extension://${id}/${kind}.html`);
  await settle(page, 800);
  return page;
}

async function openPage(context: BrowserContext, url: string, size = { width: W, height: H }) {
  const page = await context.newPage();
  await page.setViewportSize(size);
  await page.goto(url);
  await settle(page);
  return page;
}

// --- Composition -------------------------------------------------------------------------------

const WINDOW = { x: 40, y: 30, width: W - 80, height: H - 60, bar: 44 };
const CONTENT = { width: WINDOW.width, height: WINDOW.height - WINDOW.bar };

/**
 * A clean browser-window frame (no real browser UI) around a page screenshot, with the popup
 * under the toolbar icon or the sidebar on the right.
 */
async function frame(
  context: BrowserContext,
  theme: Theme,
  opts: { url: string; page: Buffer; popup?: Buffer; popupHeight?: number; sidebar?: Buffer },
): Promise<Buffer> {
  const dark = theme === 'dark';
  const c = dark
    ? {
        bg: 'linear-gradient(135deg,#0b0d12,#1b2030)',
        win: '#1c1f26',
        bar: '#23262e',
        pill: '#2e323c',
        text: '#c9ccd3',
        line: '#343844',
        dot: '#4a4f5c',
      }
    : {
        bg: 'linear-gradient(135deg,#e8ecf8,#f6f7fb)',
        win: '#ffffff',
        bar: '#f1f3f6',
        pill: '#ffffff',
        text: '#4b5160',
        line: '#dde1e8',
        dot: '#cfd3db',
      };
  const pageWidth = opts.sidebar ? CONTENT.width - POPUP_W - 1 : CONTENT.width;
  const html = `<!doctype html><style>
    * { box-sizing: border-box; }
    body { margin: 0; width: ${W}px; height: ${H}px; background: ${c.bg}; overflow: hidden;
      font: 13px/1 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }
    .win { position: absolute; left: ${WINDOW.x}px; top: ${WINDOW.y}px; width: ${WINDOW.width}px;
      height: ${WINDOW.height}px; border-radius: 12px; overflow: hidden; background: ${c.win};
      border: 1px solid ${c.line}; box-shadow: 0 24px 60px rgb(0 0 0 / ${dark ? 0.5 : 0.16}); }
    .bar { height: ${WINDOW.bar}px; display: flex; align-items: center; gap: 14px; padding: 0 14px;
      background: ${c.bar}; border-bottom: 1px solid ${c.line}; }
    .dots { display: flex; gap: 7px; } .dots i { width: 11px; height: 11px; border-radius: 50%; background: ${c.dot}; }
    .url { flex: 1; height: 28px; border-radius: 14px; background: ${c.pill}; color: ${c.text};
      display: flex; align-items: center; gap: 8px; padding: 0 14px; border: 1px solid ${c.line}; }
    .url svg { width: 12px; height: 12px; opacity: .6; }
    .icon { width: 30px; height: 30px; border-radius: 7px; display: grid; place-items: center; }
    .icon.on { background: ${dark ? '#343947' : '#e3e7ef'}; }
    .icon img { width: 18px; height: 18px; }
    .content { display: flex; height: ${CONTENT.height}px; }
    .content > img { display: block; height: ${CONTENT.height}px; }
    .side { border-left: 1px solid ${c.line}; }
    .popup { position: absolute; top: ${WINDOW.bar + 4}px; right: 10px; width: ${POPUP_W}px;
      height: ${opts.popupHeight ?? 0}px; border-radius: 10px; overflow: hidden; border: 1px solid ${c.line};
      box-shadow: 0 18px 50px rgb(0 0 0 / ${dark ? 0.55 : 0.22}); }
    .popup img { display: block; width: ${POPUP_W}px; }
  </style>
  <div class="win">
    <div class="bar">
      <div class="dots"><i></i><i></i><i></i></div>
      <div class="url"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 7V5a4 4 0 1 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 1 0-4 0z"/></svg>${escapeHtml(opts.url)}</div>
      <div class="icon ${opts.popup || opts.sidebar ? 'on' : ''}"><img src="${iconUrl}" alt=""></div>
    </div>
    <div class="content">
      <img src="${dataUrl(opts.page)}" width="${pageWidth}">
      ${opts.sidebar ? `<img class="side" src="${dataUrl(opts.sidebar)}" width="${POPUP_W}">` : ''}
    </div>
    ${opts.popup ? `<div class="popup"><img src="${dataUrl(opts.popup)}"></div>` : ''}
  </div>`;
  const sheet = await context.newPage();
  await sheet.setViewportSize({ width: W, height: H });
  await sheet.setContent(html);
  await sheet.waitForFunction(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth),
  );
  const png = await sheet.screenshot();
  await sheet.close();
  return png;
}

/** Screenshot of a popup page: its full height, up to the popup's maximum. */
async function popupShot(popup: Page) {
  const height = Math.min(
    POPUP_MAX_H,
    await popup.evaluate(() => document.documentElement.scrollHeight),
  );
  await popup.setViewportSize({ width: POPUP_W, height });
  await sleep(300);
  return { png: await popup.screenshot(), height };
}

// --- Output ------------------------------------------------------------------------------------

const captured: string[] = [];

async function save(name: string, theme: Theme, png: Buffer) {
  writeFileSync(join(OUT_RAW, `${name}-${theme}.png`), png);
  await sharp(png)
    .webp({ quality: 82, effort: 6 })
    .toFile(join(OUT_WEB, `${name}-${theme}.webp`));
  const store = STORE.findIndex(([n]) => n === name);
  if (theme === 'light' && store >= 0) {
    const meta = await sharp(png).metadata();
    if (meta.width === W * SCALE && meta.height === H * SCALE) {
      const file = `${String(store + 1).padStart(2, '0')}-${name}.png`;
      await sharp(png)
        .resize(W, H, { kernel: 'lanczos3' })
        .png({ compressionLevel: 9 })
        .toFile(join(OUT_STORE, file));
      // Opera takes 612x408 up to 800x600.
      await sharp(png)
        .resize(800, 500, { kernel: 'lanczos3' })
        .png({ compressionLevel: 9 })
        .toFile(join(OUT_STORE, 'opera', file));
    }
  }
  captured.push(`${name}-${theme}`);
  console.log(`  ✓ ${name}-${theme}`);
}

const want = (name: string) => !ONLY || ONLY.includes(name);

/** Clicks the first element of `selector` whose text matches. */
async function clickText(page: Page, selector: string, text: string | RegExp) {
  await page.locator(selector, { hasText: text }).first().click();
}

// --- Shots -------------------------------------------------------------------------------------

type Shot = (ctx: {
  context: BrowserContext;
  id: string;
  theme: Theme;
  data: ReturnType<typeof demoData>;
}) => Promise<Buffer>;

const jobId = (data: ReturnType<typeof demoData>, company: string, status: string) =>
  data.jobs.find((j) => j.company === company && j.status === status)!.id;

/** Settings → Sync & data → Encryption: the passphrase step, then the recovery code. */
async function encryptionShot(page: Page): Promise<Buffer> {
  await page.getByRole('button', { name: /Turn on encryption/ }).click();
  const fields = page.locator('input[type=password]');
  await fields.first().waitFor();
  // A made-up passphrase, typed into the local extension page only.
  const demo = 'correct horse battery staple';
  const count = await fields.count();
  for (let i = 0; i < count; i++) await fields.nth(i).fill(demo);
  await page.getByRole('button', { name: 'Next' }).click();
  await page
    .getByText(/recovery code/i)
    .first()
    .waitFor();
  await settle(page, 600);
  await page
    .getByText(/recovery code/i)
    .first()
    .scrollIntoViewIfNeeded();
  await sleep(300);
  return page.screenshot();
}

const SHOTS: Record<string, Shot> = {
  async 'popup-save-job'({ context, id, theme }) {
    const url = postingUrl('popup');
    const job = await openPage(context, url, CONTENT);
    const popup = await openPanel(context, id, 'popup', url, {
      width: POPUP_W,
      height: POPUP_MAX_H,
    });
    await popup.getByText('Heads up').waitFor();
    await settle(popup, 400);
    const { png, height } = await popupShot(popup);
    const page = await job.screenshot();
    await popup.close();
    await job.close();
    return frame(context, theme, { url: shown(url), page, popup: png, popupHeight: height });
  },

  async 'sidebar-resume-match'({ context, id, theme }) {
    const url = postingUrl('sidebar');
    const pageSize = { width: CONTENT.width - POPUP_W - 1, height: CONTENT.height };
    const job = await openPage(context, url, pageSize);
    const panel = await openPanel(context, id, 'sidepanel', url, {
      width: POPUP_W,
      height: CONTENT.height,
    });
    await panel
      .locator('select')
      .filter({ has: panel.locator('option[value=hybrid]') })
      .first()
      .selectOption('hybrid');
    await panel.locator('summary', { hasText: 'Resume match' }).click();
    await panel
      .getByText(/^Matches \d+ of/)
      .first()
      .waitFor();
    await settle(panel, 600);
    await panel.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await sleep(300);
    const sidebar = await panel.screenshot();
    const page = await job.screenshot();
    await panel.close();
    await job.close();
    return frame(context, theme, { url: shown(url), page, sidebar });
  },

  async 'dashboard-board'({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html`);
    await page.getByRole('button', { name: 'Board', exact: true }).click();
    await settle(page, 700);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async 'dashboard-list'({ context, id, data }) {
    const job = jobId(data, 'Cobalt Analytics', 'interview');
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html#job=${job}`);
    await page.locator('#job-detail-title').waitFor();
    await settle(page, 700);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async insights({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html#view=insights`);
    await page
      .getByText(/reply time/i)
      .first()
      .waitFor();
    await settle(page, 900);
    // Rates by source and work type, with the reply times below them.
    await page
      .getByText('By source')
      .first()
      .evaluate((el) => {
        el.closest('section')!.scrollIntoView({ block: 'start' });
        window.scrollBy(0, -16);
      });
    await sleep(300);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async goals({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html`);
    await page.getByRole('button', { name: 'Stats', exact: true }).click();
    await page
      .getByText(/streak/i)
      .first()
      .waitFor();
    await settle(page, 900);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async 'offer-comparison'({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html`);
    await clickText(page, 'button', /Compare offers/);
    await page.getByRole('dialog').waitFor();
    await settle(page, 700);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async 'autofill-preview'({ context, id, theme }) {
    const job = await openPage(context, FORM_URL, CONTENT);
    const popup = await openPanel(context, id, 'popup', FORM_URL, {
      width: POPUP_W,
      height: POPUP_MAX_H,
    });
    await popup.getByRole('button', { name: 'Autofill this form' }).click();
    const fill = popup.getByRole('button', { name: /^Fill/ }).first();
    await fill.waitFor();
    await settle(popup, 500);
    // The preview's last rows and the Fill button at the bottom of the popup.
    await fill.evaluate((el) => {
      el.scrollIntoView({ block: 'end' });
      window.scrollBy(0, 40);
    });
    await sleep(300);
    const shot = await popup.screenshot();
    const page = await job.screenshot();
    await popup.close();
    await job.close();
    return frame(context, theme, {
      url: shown(FORM_URL),
      page,
      popup: shot,
      popupHeight: POPUP_MAX_H,
    });
  },

  async 'gmail-suggestion'({ context, theme }) {
    const page = await openPage(context, GMAIL_URL, CONTENT);
    await page.locator('applicliq-gmail-banner').waitFor({ timeout: 15_000 });
    await settle(page, 700);
    const png = await page.screenshot();
    await page.close();
    return frame(context, theme, { url: shown(GMAIL_URL), page: png });
  },

  async 'import-preview'({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/options.html#import`);
    await page.getByText('From a spreadsheet (CSV)').click();
    await page.locator('input[type=file]').first().setInputFiles(join(fixtures, 'import.csv'));
    await page
      .getByText(/Company Name/)
      .first()
      .waitFor();
    await settle(page, 700);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  async 'encryption-setup'({ context, id }) {
    // Signed in for this shot only, with a dummy token: Drive's replies come from `fakeGoogle` (launch).
    const page = await openPage(context, `chrome-extension://${id}/options.html#data`);
    await page.evaluate(async () => {
      await chrome.storage.local.set({ syncSignedIn: true });
      await chrome.storage.session.set({
        syncToken: { token: 'demo-token', expiresAt: Date.now() + 3600_000 },
      });
    });
    await page.reload();
    await settle(page);
    try {
      return await encryptionShot(page);
    } finally {
      await page.evaluate(async () => {
        await chrome.storage.local.remove('syncSignedIn');
        await chrome.storage.session.remove('syncToken');
      });
      await page.close();
    }
  },

  async 'settings-features'({ context, id }) {
    const page = await openPage(context, `chrome-extension://${id}/options.html#features`);
    await page.getByText('Gmail suggestions').first().waitFor();
    await settle(page, 600);
    const png = await page.screenshot();
    await page.close();
    return png;
  },

  /**
   * The share card: the PNG the Download button gives (kept as share-card-image-<theme>.png),
   * centred on a 1280x800 backdrop like the other shots.
   */
  async 'share-card'({ context, id, theme }) {
    const page = await openPage(context, `chrome-extension://${id}/dashboard.html#view=insights`);
    const canvas = page.locator('canvas').last();
    await canvas.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Month', exact: true }).click();
    await settle(page, 900);
    const url = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL('image/png'));
    await page.close();
    const card = Buffer.from(url.split(',')[1]!, 'base64');
    writeFileSync(join(OUT_RAW, `share-card-image-${theme}.png`), card);
    const bg =
      theme === 'dark'
        ? 'linear-gradient(135deg,#0b0d12,#1b2030)'
        : 'linear-gradient(135deg,#e8ecf8,#f6f7fb)';
    const sheet = await context.newPage();
    await sheet.setViewportSize({ width: W, height: H });
    await sheet.setContent(`<!doctype html><style>
      body { margin: 0; width: ${W}px; height: ${H}px; display: grid; place-items: center; background: ${bg}; }
      img { width: 1000px; border-radius: 16px; box-shadow: 0 24px 60px rgb(0 0 0 / ${theme === 'dark' ? 0.5 : 0.18}); }
    </style><img src="${dataUrl(card)}">`);
    await sheet.waitForFunction(() => [...document.images].every((i) => i.complete));
    const png = await sheet.screenshot();
    await sheet.close();
    return png;
  },
};

// --- Run ---------------------------------------------------------------------------------------

const failures: string[] = [];
try {
  for (const theme of THEMES) {
    console.log(`\n${theme} mode`);
    const first = await launch(theme);
    await sleep(1000);
    const data = await seed(first.context, first.id);
    await first.context.close();
    // A fresh start, so the background picks up the features (Gmail's content script).
    const { context, id } = await launch(theme);
    try {
      await sleep(1500);
      await closeExtensionTabs(context, id);
      if (theme === 'light' && want('promo-tile')) {
        // The Chrome Web Store's small promo tile: 440x280, no transparency.
        const tile = await context.newPage();
        await tile.setViewportSize({ width: 440, height: 280 });
        await tile.goto(`file://${join(fixtures, 'promo-tile.html')}`);
        await settle(tile);
        await tile.screenshot({ path: join(OUT_STORE, 'promo-tile-440x280.png'), scale: 'css' });
        // Edge's large promotional tile: 1400x560.
        await tile.setViewportSize({ width: 1400, height: 560 });
        await tile.goto(`file://${join(fixtures, 'promo-tile-large.html')}`);
        await settle(tile);
        await tile.screenshot({ path: join(OUT_STORE, 'promo-tile-1400x560.png'), scale: 'css' });
        await tile.close();
        console.log('  ✓ promo-tile');
      }
      for (const [name, shot] of Object.entries(SHOTS)) {
        if (!want(name)) continue;
        try {
          await save(name, theme, await shot({ context, id, theme, data }));
        } catch (error) {
          failures.push(`${name}-${theme}`);
          console.error(`  ✗ ${name}-${theme}: ${(error as Error).message.split('\n')[0]}`);
          // What the pages looked like when it failed.
          for (const [i, p] of context.pages().entries())
            await p
              .screenshot({ path: join(OUT_RAW, `failed-${name}-${theme}-${i}.png`) })
              .catch(() => {});
          for (const p of context.pages())
            if (!p.url().startsWith('about:')) await p.close().catch(() => {});
        }
      }
    } finally {
      await context.close();
    }
  }
  writeFileSync(
    join(OUT_STORE, 'captions.md'),
    `# Store screenshots

1280x800 PNGs for the browser stores (Firefox Add-ons, Chrome Web Store, Edge), in listing order,
made with \`pnpm screenshots\` from fictional demo data; \`opera/\` has 800x500 copies (Opera allows
up to 800x600). \`promo-tile-440x280.png\` is Chrome's small promo tile. Don't edit by hand: re-run
the script.

| File | Caption |
| ---- | ------- |
${STORE.map(([name, caption], i) => `| \`${String(i + 1).padStart(2, '0')}-${name}.png\` | ${caption} |`).join('\n')}
`,
  );
  // Keep the file as `pnpm format` would write it.
  execFileSync('pnpm', ['exec', 'prettier', '--write', join(OUT_STORE, 'captions.md')], {
    cwd: root,
    stdio: 'ignore',
  });
} finally {
  rmSync(temp, { recursive: true, force: true });
}

console.log(`\n${captured.length} screenshots captured.`);
if (failures.length) {
  console.error(`Failed: ${failures.join(', ')}`);
  process.exit(1);
}
