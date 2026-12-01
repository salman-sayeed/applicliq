# Gmail suggestions: manual test plan

Gmail suggestions reads the one email open in Gmail, classifies it, matches it to a saved job and
offers a status change. It never changes anything without a click. Test with emails **you send
to yourself** from a second address (any account you own); never forward real recruiters' emails
into a test.

Automated coverage: `packages/core/src/gmail/gmail.test.ts` (49 synthetic emails: every
category, negations, mixed messages, alerts, outreach, ATS senders, two jobs at one company) and
`dom.test.ts` (a saved Gmail conversation, `__fixtures__/gmail-thread.html`). When Gmail changes
its markup, fix `packages/core/src/gmail/selectors.ts` and the fixture together.

## Setup

- [ ] Save these jobs (any URL; Settings → Import → CSV is quickest), all at **Applied** unless noted:
  - Northwind Traders · Frontend Engineer
  - Northwind Traders · Backend Engineer (applied earlier than the one above)
  - Fabrikam · Data Analyst
  - Litware · Platform Engineer (**Interview**)
  - Proseware · QA Engineer (**Saved**)
- [ ] Settings → Features → Gmail suggestions: turn it on. The browser asks for access to
      **mail.google.com only** (not "all sites"). Deny: it stays off and says so. Allow: it turns on.
- [ ] `chrome://extensions` → AppliCliq → Details → Site access lists only mail.google.com (plus
      anything other features asked for).
- [ ] Settings → Gmail suggestions appears in the nav, with categories (all on), Sensitivity
      (Normal) and "Show banner".

## Test emails to send yourself

Send each from your second address. Put the company in the sender name where noted (most mail
apps let you set the display name), or in the subject.

| #   | From (display name) | Subject                               | Body (paste)                                                                                                                     | Expected banner                                                                        |
| --- | ------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | Northwind Traders   | Your application to Northwind Traders | Thank you for applying for the Frontend Engineer role. Unfortunately, we have decided to move forward with other candidates.     | "Looks like a rejection from Northwind Traders · Frontend Engineer. Mark as Rejected?" |
| 2   | Northwind Traders   | Coding challenge: Backend Engineer    | Please complete the HackerRank coding challenge for the Backend Engineer role within 5 days: https://www.hackerrank.com/test/abc | an assessment, **Backend** Engineer, "Mark as Assessment?", Add date                   |
| 3   | Diego (Fabrikam)    | Data Analyst - next steps             | Thanks for applying to Fabrikam. Could you share your availability for a call next week?                                         | an interview invite, Fabrikam · Data Analyst, Add date                                 |
| 4   | Mei (Fabrikam)      | Re: Data Analyst interview            | Unfortunately we can't make Tuesday, could you do Wednesday at 2pm for the interview instead?                                    | an interview invite (**not** a rejection)                                              |
| 5   | Litware People Team | Your offer from Litware               | We are delighted to offer you the position of Platform Engineer. Your offer letter is attached.                                  | an offer, "Mark as Offer?"                                                             |
| 6   | Proseware           | Thanks for applying to Proseware      | Thank you for applying for the QA Engineer position. We have received your application.                                          | an application confirmation, "Mark as Applied?"                                        |
| 7   | Job Alerts          | 30 new jobs for Frontend Engineer     | Your job alert: Frontend Engineer · Northwind Traders. Apply now. See all jobs. Unsubscribe                                      | **no banner**                                                                          |
| 8   | Casey (recruiter)   | Opportunity at Contoso                | I came across your profile and I'm a recruiter at Contoso. Are you open to new opportunities? Would you be available for a call? | **no banner**                                                                          |
| 9   | Northwind Traders   | Tu candidatura                        | Lamentablemente, hemos decidido no continuar con tu candidatura.                                                                 | **no banner** (not English)                                                            |
| 10  | Fabrikam Careers    | Update on your application            | We are unable to extend an offer at this time.                                                                                   | a rejection                                                                            |

## Reading the right email

- [ ] Open email 1: the banner shows above the subject within a second. Light theme and dark theme
      (Gmail → Settings → Theme) both look right; the banner follows Gmail's colours.
- [ ] The inbox list alone never shows a banner, even with job emails in view (and with the reading
      pane on: only the email open in the pane counts).
- [ ] Reply to email 1 from Gmail and leave the reply as a draft: the banner still describes
      email 1 (your draft and your own sent message are never read).
- [ ] A thread with an older interview email and a newer rejection (reply to email 3 from your
      second address with the text of email 1): the banner follows the **newest** expanded message.
- [ ] Collapse the newest message: the banner follows the newest message still expanded.
- [ ] Switch accounts (`/mail/u/1/`): it works there too.
- [ ] Open email 7, 8 and 9: no banner, no dot.

## The banner

- [ ] **Yes** on email 1: "Updated Northwind Traders · Frontend Engineer to Rejected." The job is
      Rejected in the dashboard; its history shows "Rejected · … · from email" dated when the
      email arrived (not now). The toolbar badge and Drive sync follow.
- [ ] **Undo**: the job is back at Applied (history too) and the banner offers the suggestion again.
- [ ] Reopen email 1 after Yes (without Undo): no banner.
- [ ] Email 2: the job is **Backend** Engineer, not Frontend (two jobs at one company).
- [ ] Email 3 → **Add date** → pick a time → **Yes**: the job is at Interview with that interview
      date (the interview reminder is scheduled). Email 2 with a date sets the follow-up date.
- [ ] **Change…**: the suggested job and alternatives are listed; search "litware" finds Litware;
      pick another job and status → **Save** updates that job instead. Escape or **Cancel** goes back.
- [ ] **Dismiss** on email 6: the banner goes. Reload Gmail and reopen email 6: it stays away.
- [ ] Keyboard only: Tab reaches every button, focus rings are visible, Escape closes "Change…".
- [ ] With "Reduce motion" on in the OS, the banner appears without animation.
- [ ] Gmail re-renders the header (open and close the "Show details" sender popup, star the
      email): the banner stays above the subject, never duplicated.

## Options

- [ ] Settings → Gmail suggestions → turn off **Rejections**: email 1 (on a fresh job) shows no banner.
- [ ] **Strict**: email 3 still shows; a vague one ("let me know your availability next week to chat
      about your application", with the company only in the subject) no longer does.
- [ ] **Only a dot**: open email 3 → no banner, a "•" on the AppliCliq toolbar icon for that tab
      only. Click the icon: the popup shows the suggestion at the top with Yes / Change… / Dismiss
      and Undo after Yes. Open another email without a suggestion: the dot goes.
- [ ] Nothing in the job is ever changed without a click, in either mode.

## Privacy checks

- [ ] DevTools → Network on the Gmail tab and on the extension's service worker: opening and
      answering suggestions makes **no** requests (other than Drive sync of the job change).
- [ ] DevTools → Application → Extension storage (local): only `gmail-handled` with 32-character
      hashes and timestamps, no subjects, addresses or text. Session storage holds the dot's
      suggestion (job, status, the hash) and Undo's copy of the job, nothing from the email.
- [ ] Export a backup (Settings → Sync & data): no email content, no hashes.
- [ ] The extension's console stays empty of email text.

## Turning it off

- [ ] Settings → Features → Gmail suggestions off: the mail.google.com access disappears from the
      extension's site access; open Gmail tabs stop showing banners (after reload at the latest);
      dots are cleared.
- [ ] Remove the mail.google.com access in the browser's extension settings while the feature is
      on: on the next start AppliCliq turns the feature off and Settings → Features says why.
- [ ] Firefox: the same, with the permission in about:addons → AppliCliq → Permissions.
