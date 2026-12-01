# SEO and launch checklist

Manual steps that can't live in code. The site does the technical part by itself: every public
page has a unique title and description, a canonical link, Open Graph/Twitter tags, JSON-LD
(`apps/web/src/lib/seo.ts`), and appears in `/sitemap.xml` (built from the routes). `/robots.txt`
allows every crawler, AI crawlers included, and `/llms.txt` summarises AppliCliq for AI assistants.

Base URL: <https://applicliq.pages.dev>

## Before you start: verify the comparison pages

`apps/web/src/lib/compare.ts` holds facts about Huntr and Teal, read from their public sites on
`LAST_CHECKED` (2026-12-01). Search it for `TODO(verify)` and check each one by hand:

- [ ] Huntr: open source? (nothing on huntr.co says either way)
- [ ] Huntr: import/export, offline use, email/mailbox integration (not mentioned on the pages read)
- [ ] Teal: where data is stored (confirm in Teal's privacy policy)
- [ ] Teal: open source? mobile app? autofill of application forms? import/export? offline?
- [ ] Re-check both pricing pages (prices change); update rows and `LAST_CHECKED`

When something changes, update the row and the date. If a fact can't be confirmed, keep it as "Not
stated" rather than guessing.

## Cloudflare Web Analytics

Already set up: a Web Analytics site for `applicliq.pages.dev` exists in the Cloudflare account
(automatic injection **off**), and its public token is `CF_BEACON_TOKEN` in
`apps/web/src/lib/links.ts`. The beacon loads only on the live host, only on public pages (never on
`/app`), and the privacy policy says so.

- [ ] After the next deploy, open Cloudflare dashboard → Analytics & Logs → Web Analytics →
      applicliq.pages.dev and check that visits appear (it can take a few minutes).
- [ ] Don't turn on automatic injection for the Pages project, or visits count twice.

## Google Search Console

1. [ ] Go to <https://search.google.com/search-console> → **Add property** → **URL prefix** →
       `https://applicliq.pages.dev/`. (A Domain property isn't possible: you don't control DNS for
       `pages.dev`.)
2. [ ] Verify with **HTML tag**: copy the `content` value of the `google-site-verification` meta
       tag, then add it to `apps/web/src/routes/(site)/+layout.svelte` in a `<svelte:head>`:
       `<meta name="google-site-verification" content="…" />`. Deploy, then click **Verify**.
       (Alternatively **HTML file**: put the file Google gives you in `apps/web/static/`.)
3. [ ] **Sitemaps** → submit `sitemap.xml`.
4. [ ] **URL inspection** → request indexing for `/`, `/faq`, `/guides/how-to-track-job-applications`
       and `/job-application-tracker-template`.
5. [ ] A week later: **Pages** report (indexed vs not), **Enhancements** (FAQ, breadcrumbs), and
       **Performance** queries. Check structured data with
       <https://search.google.com/test/rich-results>.

## Bing Webmaster Tools

1. [ ] Go to <https://www.bing.com/webmasters> → **Import from Google Search Console** (fastest:
       imports the verified site and its sitemap). Or add the site and verify with a meta tag
       (`msvalidate.01`), same place as Google's.
2. [ ] Check **Sitemaps** lists `https://applicliq.pages.dev/sitemap.xml`.
3. [ ] Turn on **IndexNow** if offered (Bing, Yandex and others pick up changes faster).

Bing's index also feeds DuckDuckGo, Ecosia, Yahoo and ChatGPT search, so this one matters.

## Firefox Add-ons listing

On <https://addons.mozilla.org/developers/addon/applicliq/edit>:

- [ ] **Name**: AppliCliq – Job Application Tracker
- [ ] **Summary** (250 chars max) should contain the words people search for: _job application
      tracker_, _job tracker_, _job search_, _save jobs_, _LinkedIn_, _Indeed_. For example: "Free job
      application tracker: save jobs from LinkedIn, Indeed and any job site in one click, track
      every application from saved to offer, get follow-up reminders. Private: no account, your data
      stays with you."
- [ ] **Tags**: up to 10 (e.g. productivity, job search, tracker, organizer, bookmarks).
- [ ] **Categories**: Productivity (and Search Tools or Other if relevant).
- [ ] **Homepage**: `https://applicliq.pages.dev`; **Support site**: GitHub issues.
- [ ] Screenshots from `store-screenshots/` with captions from `store-screenshots/captions.md`.
- [ ] Keep `docs/store-listing.md` in step when you change any of this.

## GitHub repository

On <https://github.com/salman-sayeed/applicliq> → ⚙ next to **About**:

- [ ] **Website**: `https://applicliq.pages.dev`
- [ ] **Description**: "Free, open-source job application tracker: a browser extension that saves
      jobs from any site. Your data stays in your browser and your own Google Drive."
- [ ] **Topics** (up to 20): `job-tracker`, `job-application-tracker`, `job-search`,
      `browser-extension`, `firefox-addon`, `chrome-extension`, `web-extension`, `privacy`,
      `local-first`, `offline-first`, `svelte`, `sveltekit`, `typescript`, `indexeddb`,
      `google-drive`, `career`, `open-source`
- [ ] Add a social preview image (Settings → General → Social preview): `apps/web/static/og-image.png`.

## Launch checklist

Do these after the Chrome Web Store listing is live if you can: most readers use Chrome. Space them
out over a couple of weeks rather than one day.

- [ ] **AlternativeTo** (<https://alternativeto.net>): add AppliCliq, then mark it as an alternative
      to Huntr, Teal, Simplify and spreadsheet trackers. Free, open source, Firefox/Chrome/Edge.
- [ ] **Product Hunt**: prepare a gallery (store screenshots, the save-a-job video), a tagline under
      60 characters ("Free, private job application tracker for your browser"), and a first comment
      saying why you built it. Launch at 00:01 Pacific, Tuesday–Thursday; be around all day to reply.
- [ ] **Show HN** (<https://news.ycombinator.com/showhn.html>): title like "Show HN: AppliCliq – an
      open-source job tracker that stores nothing on a server". Link the GitHub repo. HN readers
      care about how it works: no backend, Drive `appDataFolder`, encrypted sync with Web Crypto.
      Post a comment with that story; answer questions plainly.
- [ ] **Reddit**: read each subreddit's rules on self-promotion first, and lead with something
      useful (the guide or the free template), not the extension. Candidates: r/jobsearchhacks,
      r/jobs (check rules), r/cscareerquestions (weekly threads only), r/firefox, r/opensource,
      r/selfhosted (local-first angle), r/privacy (no-server angle), r/bangladesh / r/dhaka for the
      Bangladesh page.
- [ ] **dev.to post**: "Building a job tracker with no backend: IndexedDB, Google Drive appDataFolder
      and Web Crypto" — technical, links to the repo and the site at the end. Cross-post to Hashnode
      and Medium with the canonical URL set to dev.to.
- [ ] Ask early users for a review on Firefox Add-ons (ratings help store ranking).
- [ ] Add the site link to your own profiles (LinkedIn Featured, GitHub profile README, personal site).

## After each release

- [ ] `pnpm screenshots`, and update store screenshots.
- [ ] If a page was added under `apps/web/src/routes/(site)/`, it is in the sitemap automatically;
      add it to the footer (`(site)/+layout.svelte`) and to `/llms.txt`
      (`apps/web/src/routes/llms.txt/+server.ts`) if it's a main page.
- [ ] Re-check the comparison pages every few months.
