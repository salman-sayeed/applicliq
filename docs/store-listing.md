# Store listings

Copy-ready text for the Chrome Web Store (also used for Microsoft Edge Add-ons and Opera
add-ons) and addons.mozilla.org (AMO). Upload the zips that the release workflow attaches to each GitHub
Release (see [Releasing](../CONTRIBUTING.md#releasing)).

Links used below:

- Website: https://applicliq.pages.dev
- Privacy policy: https://applicliq.pages.dev/privacy
- Source code / support: https://github.com/salman-sayeed/applicliq (issues for support)

---

## Shared text

**Name:** AppliCliq

**Short description** (Chrome and Edge: max 132 characters; this is 132):

> Save jobs from any site in one click and track every application. Autofill, resume match, Gmail updates. Free, private, open source.

**Category:** Chrome: **Productivity** (Workflow & Planning). Firefox: **Productivity**.

**Full description** (Chrome: max 16,000 characters; Edge: 250 to 10,000; this is 3,933):

```text
AppliCliq is a free, open-source job application tracker that lives in your browser. Save a job in one click, follow it from Saved to Offer, and keep everything on your own device.

SAVE JOBS FROM ANY SITE
• Click the AppliCliq icon on a job posting (or press Alt+Shift+S): the title, company, location, salary and work type fill themselves in
• Built-in support for LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, Wellfound and BDJobs, and most other job sites read through their page data
• Open it as a popup or in the side panel, which follows you as you switch tabs
• Something not picked up right? "Pick from page" lets you click the text you want, or select text and right-click "Set as Title / Company / …"
• Right-click a link to save the job behind it
• A small badge tells you when you've already saved a job, so you never apply twice

TRACK EVERY APPLICATION
• Saved, Applied, Assessment, Interview, Offer, Rejected, Ghosted and Withdrawn, in a sortable list or a drag-and-drop board
• Notes, tags, contacts, the resume you sent and a copy of the job description
• Interview and follow-up dates with reminders, and calendar files for your own calendar
• Jobs with no reply are marked "ghosted" automatically after a few weeks (you choose when)
• Daily and weekly goals, streaks and a funnel of where your applications end up
• Rename statuses, hide the ones you don't use, and pick your theme, accent colour and density

BRING YOUR HISTORY
Import the jobs you applied to on LinkedIn, or any spreadsheet (CSV) from Excel, Google Sheets, Notion, Huntr or Teal. Columns are matched for you, duplicates are caught, and one click undoes an import.

SMART HELPERS (worked out on your device)
• Heads up: a note on old or closed postings, missing salaries and companies you applied to recently
• The same job saved from two sites is spotted and merged with one click
• Follow-up messages from your own templates, and a list of applications waiting on one
• Offers side by side (pay per month or year, bonus, equity, benefits, pros and cons), with a reminder before each deadline

RESUME MATCH
Paste your resume and see which skills a job asks for are on it, and which are missing, required or nice to have. No AI and no score: it compares the words on your device, and nothing is uploaded. Keep several resumes and link each application to the one you sent.

AUTOFILL (optional)
Fill applications on Greenhouse, Lever, Ashby, Google Forms and Microsoft Forms from your profile and saved answers. You see a preview first, can change anything, and can undo. AppliCliq never submits a form, never touches CAPTCHAs or file uploads, and never stores diversity (EEO) answers.

STATUS UPDATES FROM GMAIL (optional, off by default)
Open a rejection, an interview invite or an assessment in Gmail and AppliCliq offers to update the matching job. Only the one email you have open is read, on your device. Nothing is stored or sent, and nothing changes until you click.

INSIGHTS
Response rates and reply times by source and work type, a weekly recap, and a card of your numbers you can share (never company names).

PRIVATE BY DESIGN
• No account, no server, no ads, no tracking or analytics
• Your jobs are stored in your browser and everything works offline
• Optional: sign in with Google to back up and sync through a hidden folder in your own Google Drive. AppliCliq can only see that folder, never your other files
• Optional encrypted sync: your data is encrypted with your own passphrase before it reaches Drive, with a recovery code in case you forget it
• Optional features ask for extra browser permissions only when you turn them on, and give them back when you turn them off
• Use the same data on any computer at https://applicliq.pages.dev

YOURS TO KEEP
Export everything as JSON (a full backup you can import again) or CSV for spreadsheets.

Free and open source (MIT): https://github.com/salman-sayeed/applicliq
```

**Screenshots** (Chrome: 1280×800, up to 5; Firefox: any size; Edge: 1280×800, up to 10).
Ready-made 1280×800 PNGs are in [store-screenshots](../store-screenshots), numbered in the
suggested order, with a caption for each in
[store-screenshots/captions.md](../store-screenshots/captions.md). They use fictional demo data and
are made by `pnpm screenshots` (scripts/screenshots.ts); re-run it before each release. Chrome
takes the first five.

**Store icon:** `apps/extension/public/icon/128.png`.

**Small promo tile** (Chrome, required; Edge too): `store-screenshots/promo-tile-440x280.png`,
440×280, no transparency, rendered from
[scripts/screenshots/promo-tile.html](../scripts/screenshots/promo-tile.html) by the same script.

**Large promo tile** (Edge, 1400×560): `store-screenshots/promo-tile-1400x560.png`, from
[scripts/screenshots/promo-tile-large.html](../scripts/screenshots/promo-tile-large.html).

---

## Chrome Web Store

### Privacy practices tab

**Single purpose:**

> Save job postings from web pages and track the status of your job applications.

**Permission justifications:**

| Permission                                                               | Justification                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `activeTab`                                                              | Reads the job posting on the current tab only when the user opens the popup, presses the save shortcut or uses the right-click menu.                                                                                                                               |
| `scripting`                                                              | Injects the job-details extractor, the "pick from page" helper and a short confirmation into that tab (granted through `activeTab`), and the optional "already saved" badge.                                                                                       |
| `contextMenus`                                                           | Adds "Save job to AppliCliq" to links, and "Set as Title / Company / …" to selected text to fix a detail the page didn't give correctly.                                                                                                                           |
| `storage`                                                                | Keeps the sign-in state, sync status, which reminders were already shown, and unsaved form drafts (in session storage, deleted after 24 hours).                                                                                                                    |
| `sidePanel`                                                              | Shows the same save-job form in the browser's side panel when the user chooses it, so it stays open beside the posting.                                                                                                                                            |
| `alarms`                                                                 | Runs the periodic ghosted-job check, reminders and background sync.                                                                                                                                                                                                |
| `notifications`                                                          | Shows interview and follow-up reminders and goal nudges the user turned on.                                                                                                                                                                                        |
| `identity`                                                               | Signs in to Google so the user can sync their data to their own Google Drive (`drive.appdata` scope only).                                                                                                                                                         |
| Optional host permission `<all_urls>`                                    | Only requested when the user turns on the "saved job" badge or lets the side panel follow their tabs; used to read the job page they switch to. Never requested otherwise.                                                                                         |
| Optional site access (Autofill)                                          | Only when the user turns on "Show Autofill button on supported sites": the Greenhouse, Lever, Ashby, Google Docs (Forms) and Microsoft Forms sites, to show the button and notice the confirmation page. Given back when turned off.                               |
| Optional host permission `https://mail.google.com/*` (Gmail suggestions) | Only when the user turns on Gmail suggestions (off by default): reads the one email open in Gmail to suggest a status change for a saved job, and shows the suggestion above it. No Gmail API, no OAuth scope, nothing stored or sent. Given back when turned off. |
| Remote code                                                              | No. All code is in the package.                                                                                                                                                                                                                                    |

**Data usage** (check these boxes):

- Personally identifiable information: **No**
- Health, financial, authentication, personal communications, location, web history, user
  activity: **No**
- **Website content: Yes.** Job posting text (title, company, description) from pages the user
  chooses to save. It is stored locally and, only if the user signs in, in their own Google Drive.

Certify all three disclosures (not sold, not used for unrelated purposes, not used for
creditworthiness).

**Privacy policy URL:** https://applicliq.pages.dev/privacy

### Before the first upload

- Build with the production OAuth client: the release workflow uses the
  `WXT_GOOGLE_CLIENT_ID_WEB` repository secret. The store assigns a new extension ID, so add
  `https://<store-extension-id>.chromiumapp.org/` to the Web client's **Authorized redirect URIs**
  (see [google-setup.md](google-setup.md)) once the item exists.
- The uploaded zip must not contain a `key` field. Store builds leave it out
  (`WXT_STORE_BUILD=true`); the release's `-edge-store.zip` is built that way. The plain
  `-chrome.zip` and `-edge.zip` keep the key, for loading unpacked.

### Microsoft Edge Add-ons

Same text and answers. Upload the `-edge-store.zip`. After the first upload, add its
`https://<edge-extension-id>.chromiumapp.org/` redirect URI as well.

---

## Opera add-ons

Submit at https://addons.opera.com/developer/ (free). Upload the release's `-edge-store.zip` (the
Chromium build without a `key`).

- **Text:** the shared name, summary (the short description) and full description above.
  **Category:** Productivity.
- **Icon:** `apps/extension/public/icon/128.png`.
- **Screenshots:** Opera wants 612×408 up to 800×600. Use the 800×500 copies in
  [store-screenshots/opera](../store-screenshots/opera) (same order as above).
- **Privacy policy / support:** https://applicliq.pages.dev/privacy and the GitHub issues page.
- **Side panel:** Opera has no `sidePanel` API. The extension hides "Open in sidebar" there and
  uses the popup (`open-in.ts`); say so if a reviewer asks about the `sidePanel` permission.
- **Sign-in:** Opera supports `identity.launchWebAuthFlow`. Once the item exists, add its
  `https://<opera-extension-id>.chromiumapp.org/` redirect URI to the Web client.
- **Source code:** Opera's review rules ask for readable code; the bundle is minified. Paste
  this in the notes for the reviewer:

```text
The package is built and minified with WXT/Vite from open-source TypeScript and Svelte.
Source: https://github.com/salman-sayeed/applicliq (tag v<version>); the same sources are attached
to that release as applicliq-<version>-sources.zip.

Build: Node.js 22, pnpm 10.28.2.
  pnpm install --frozen-lockfile
  WXT_STORE_BUILD=true WXT_GOOGLE_CLIENT_ID_WEB=<client id> pnpm --filter @applicliq/extension build:edge
Output: apps/extension/.output/edge-mv3. No remote code; nothing is sent anywhere except the
user's own Google Drive, and only after they sign in.
```

---

## Firefox Add-ons (AMO)

The listing already exists: https://addons.mozilla.org/en-US/firefox/addon/applicliq/ (slug
`applicliq`; the add-on ID stays `career-pocket@career-pocket` and never changes). Upload each release as a new version of it (Developer Hub → Manage Status & Versions →
Upload New Version) with the `-firefox.zip` and the `-sources.zip`. The listing's name and text
are edited separately under Edit Product Page: rename it to AppliCliq there.

**Summary** (max 250 characters; this is 238):

> Save jobs from any site in one click and track every application from saved to offer. Reminders, insights, resume match, autofill and Gmail status updates. Private and free: no account, no tracking; optional sync to your own Google Drive.

**Description:** the full description above (AMO accepts the same text; bullets can stay).

**Categories:** Productivity. **Tags:** jobs, job search, productivity, tracker, career.

**License:** MIT License.

**Privacy policy:** paste the text of https://applicliq.pages.dev/privacy (AMO wants the text,
not a link).

**Data collection:** the manifest declares `data_collection_permissions: { required: ["none"] }`:
nothing is sent to the developers or any third party. Optional sync writes only to the user's own
Google Drive after they sign in.

### Source code for reviewers

AMO asks for source code because the add-on is bundled. Upload the `applicliq-<version>-sources.zip`
from the release and paste these notes:

```text
Build environment: Node.js 22 (see .node-version), pnpm 10.28.2 (corepack or
`npm i -g pnpm@10.28.2`), macOS or Linux.

Build steps, from the root of the sources zip:
  pnpm install --frozen-lockfile
  WXT_GOOGLE_CLIENT_ID_WEB=<client id> pnpm --filter @applicliq/extension build:firefox

The add-on is in apps/extension/.output/firefox-mv2. WXT_GOOGLE_CLIENT_ID_WEB is our public
Google OAuth client ID (it appears in the built background.js); with it set to the same value
the output matches the submitted package byte for byte. Without it the build is identical except
that Google Drive sync is turned off.

The code is open source: https://github.com/salman-sayeed/applicliq
```

After the first upload, check the redirect URL: it is
`https://7dfefee70c143dcba27a0e03d052a74559f6ba72.extensions.allizom.org/` for the add-on ID
`career-pocket@career-pocket` and must be in the Web client's **Authorized redirect URIs**.
