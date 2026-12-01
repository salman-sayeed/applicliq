# Changelog

All notable changes to AppliCliq. Versions follow [semantic versioning](https://semver.org).

## 2.0.0

The biggest update so far. Everything new is optional: each feature can be switched on or off in
**Settings → Features**, and your jobs, settings and sync carry over as they are.

### Permissions

- **Every new permission is optional.** AppliCliq asks for it only when you turn on the feature
  that needs it, and gives it back when you turn the feature off. Nothing new is granted at
  install. If you remove a permission in the browser, the feature that needed it turns itself off
  and Settings → Features tells you.
- The only new install-time permission is `sidePanel` on Chrome and Edge, for the sidebar. It
  shows no warning. Firefox's install-time permissions are unchanged.

### New name: AppliCliq

- Career Pocket is now **AppliCliq**, with a new logo and website
  ([applicliq.pages.dev](https://applicliq.pages.dev)). Your saved jobs, settings and Google Drive
  sync carry over without any action from you.

### Import

- **LinkedIn**: drop your LinkedIn data export (.zip or .csv) and your past applications come in
  with their dates, companies, titles and links.
- **CSV**: import from any spreadsheet. AppliCliq guesses the columns and status values, and you
  can change them before importing.
- A review step shows what will be added, possible duplicates and rows it couldn't read.
- Every import can be undone, also later from **Past imports**.
- Imported applications count in your stats, but not toward daily goals or streaks.

### Smart helpers

- **Heads up** notes on postings that look old or closed, have no salary, or are at a company you
  applied to recently.
- **Same job on two sites**: AppliCliq spots likely duplicates and can merge them, keeping both
  links, the notes and the history.
- **Follow-up templates** with placeholders: copy them, open them in your email app, or set a
  reminder. A "Needs follow-up" list shows who to nudge.
- **Offer comparison**: put 2–3 offers side by side, with a conversion rate you type in. You get a
  reminder a day before an offer's deadline.

### Insights

- Response, interview and offer rates, and how long companies take to reply, by source and work
  type.
- An optional weekly recap notification.
- A shareable summary card (saved as a picture on your device).

### Encrypted sync

- Optional end-to-end encryption for your Google Drive data, set up in **Settings → Sync & data →
  Encryption**. Only your passphrase or recovery code can unlock it. Not even Google can read it.
- Change your passphrase or reset your recovery code at any time, or turn encryption off again.
- Older versions of AppliCliq stop syncing with "update to keep syncing" instead of touching the
  encrypted data.

### Resume match

- Save your resumes in **Settings → Resumes** and link one to each application.
- **Resume match** shows which skills a posting asks for that your resume covers and which it
  misses, split into required and nice-to-have. It runs on your device, with no AI and no network.
- Resumes sync to Google Drive only if you choose to (on by default with encrypted sync).

### Autofill

- Fill application forms on Greenhouse, Lever, Ashby, Google Forms and Microsoft Forms from your
  profile and saved answers, with a preview you can edit first and an Undo.
- Never fills hidden fields, passwords, CAPTCHAs, file uploads or consent questions, and never
  submits the form for you. Equal-opportunity answers are never stored.
- Links the form to your saved job and can mark it as applied.
- An optional on-page "Autofill" button (asks for access to the supported sites only).
- Off by default.

### Gmail suggestions

- When you open a job email in Gmail (rejection, interview, assessment, offer or "application
  received"), AppliCliq suggests updating that job's status. Nothing changes until you click.
- Reads only the email open on your screen, in memory. It doesn't store, sync or send email
  content. No Gmail API and no Google account access.
- Show the suggestion as a banner above the email, or only as a dot on the toolbar icon.
- Off by default. Turning it on asks for access to mail.google.com only.

### Popup and sidebar

- **Drafts are kept**: if the popup closes while you edit a job, your changes are still there next
  time (for 24 hours), with a dot on the toolbar icon.
- **Right-click to fill**: select text on the page and set it as the job's title, company,
  location or salary, or add it to the notes.
- **Pick from page**: click the target next to a field, then click the text on the page.
- **Sidebar** on Chrome, Edge and Firefox: the same form, and it follows the tab you're on. Choose
  popup or sidebar in Settings.

### Fixes

- Google sign-in now works in the manually installed Chrome, Brave, Edge and Opera builds.
