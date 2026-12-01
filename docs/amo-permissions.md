# Notes for addons.mozilla.org reviewers: optional permissions

AppliCliq asks for **no host permissions at install**. Its optional permissions are requested
only from the click that turns the matching feature on, and removed when it is turned off. This
page explains the optional `https://mail.google.com/*` permission added with Gmail suggestions.
(For the other permissions see [store-listing.md](store-listing.md).)

## `https://mail.google.com/*` (optional) — Gmail suggestions

**What the feature does.** Gmail suggestions is off by default. When the user turns it on in
Settings → Features, and opens an email in Gmail that looks like news about a job they saved in
AppliCliq (a rejection, an interview invite, an assessment, an offer, an application
confirmation), a small banner above that email offers to update the job's status: "Looks like a
rejection from Northwind · Frontend Engineer. Mark as Rejected? [Yes] [Change…] [Dismiss]".

**Why it needs this permission.** The only way to see the email the user has open, without the
Gmail API and without asking Google for access to their mailbox, is a content script on
mail.google.com. With the permission granted, the background registers one content script
(`content-scripts/gmail.js`) with `scripting.registerContentScripts`, matching
`https://mail.google.com/*` only. When the feature is turned off, the script is unregistered and
the permission is removed with `permissions.remove`. If the user removes the permission in
about:addons, AppliCliq turns the feature off at its next start and tells the user why.

**How the permission is requested.** `permissions.request({ origins: ['https://mail.google.com/*'] })`
straight from the click on the feature's switch (a user gesture). A refusal leaves the feature
off. It is listed in the manifest's `optional_permissions` only.

**What the content script reads.** Only the one email open on screen, inside Gmail's main pane:

- the subject heading of the open conversation;
- the sender's name and address (`[email][name]` in the message header);
- the plain text of the newest expanded message received in that conversation (link targets
  included, e.g. to spot a scheduling link).

It never reads the inbox list, other messages of the thread, the user's own messages or drafts,
reply boxes, or attachments. Quoted earlier messages inside the email are skipped. All selectors
are in `packages/core/src/gmail/selectors.ts`; the reader is `packages/core/src/gmail/dom.ts`.

**Where the data goes.** Nowhere outside the user's browser.

- The email text is classified in the content script (rule-based, `classify.ts`). Only if it looks
  like a job email is it passed to the extension's own background page with
  `runtime.sendMessage`, in memory, to be compared with the user's saved jobs (stored locally in
  IndexedDB). It is then discarded.
- No network requests are made by the feature. No Gmail API, no OAuth scope, no remote code.
- Email content, subjects and addresses are never stored, synced or logged. The only stored value
  is a SHA-256 hash (truncated) of Gmail's message id for suggestions the user answered or
  dismissed, in `storage.local`, never synced, deleted after 90 days.
- A job's status changes only when the user clicks Yes (or Save). The job's history then records
  that the change came from an email and the email's date, nothing else.

**Page safety.** Gmail enforces Trusted Types and a strict CSP. The banner is built with DOM APIs
(`createElement`, `textContent`) inside a closed shadow root; no `innerHTML`, no `eval`, no inline
scripts, no remote resources. The content script stays idle (a throttled check, at most every
400 ms) until a conversation is open.

**Data collection declaration.** Unchanged: `data_collection_permissions: { required: ['none'] }`.
Nothing is transmitted to the developer or any third party.

**How to test.** See [gmail-testing.md](gmail-testing.md): test emails to send to yourself, and
what each should show.
