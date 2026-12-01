<script lang="ts">
  import Seo from '#lib/Seo.svelte';
  import { GITHUB_URL } from '#lib/links.ts';

  const EFFECTIVE = 'December 1, 2026';
</script>

<Seo
  title="Privacy policy · AppliCliq"
  description="AppliCliq has no server. Your job data stays in your browser and in a hidden app folder in your own Google Drive."
  path="/privacy"
  crumbs={[{ name: 'Privacy policy', path: '/privacy' }]}
/>

<main
  class="[&_a]:text-accent mx-auto max-w-3xl px-4 py-14 text-[15px] leading-relaxed [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-2 [&_a:hover]:decoration-2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
>
  <h1 class="text-3xl font-semibold tracking-tight">Privacy policy</h1>
  <p class="text-ink-muted">Effective {EFFECTIVE}</p>

  <div class="bg-surface-muted mt-6 rounded-xl p-5">
    <p class="mt-0! font-medium">In short</p>
    <ul>
      <li>
        AppliCliq has <strong>no server and no database</strong>. We never receive, store or see
        your data.
      </li>
      <li>
        Your jobs are stored in your browser and, if you turn on sync, in a hidden app folder in
        <strong>your own Google Drive</strong>. Nowhere else.
      </li>
      <li>
        No accounts, tracking, ads or cookies. Nothing is sold or shared. The public pages of this
        website count visits with Cloudflare Web Analytics, which uses no cookies and collects no
        personal data; the extension and the dashboard have no analytics at all.
      </li>
    </ul>
  </div>

  <h2>Who we are</h2>
  <p>
    AppliCliq is a free, open-source job application tracker made up of a browser extension (Chrome,
    Edge, Firefox) and this website. Its full source code is public on
    <a href={GITHUB_URL} rel="external">GitHub</a>, so anyone can check that it does what this
    policy says.
  </p>

  <h2>What data AppliCliq handles</h2>
  <p>Only what you choose to save about your job search:</p>
  <ul>
    <li>
      job postings you save: title, company, location, salary, link, and a text snapshot of the
      description;
    </li>
    <li>
      what you add yourself: status and its history, notes, tags, which resume you sent, contact
      name and email, interview and follow-up dates;
    </li>
    <li>
      resumes you paste in Settings → Resumes (for Resume match), and skills you chose to ignore;
    </li>
    <li>
      if you turn on Gmail suggestions: hashes of the Gmail email IDs whose suggestion you answered
      or dismissed (never the email itself);
    </li>
    <li>your settings: application goals, when to mark a job ghosted, and theme.</li>
  </ul>
  <p>
    The extension reads a job page only when you save it (or, if you turn on the saved-job badge, to
    check whether the page's address matches a job you already saved). It doesn't track your
    browsing and never sends page contents anywhere.
  </p>

  <h2>Where your data is stored</h2>
  <ul>
    <li>
      <strong>In your browser</strong> (IndexedDB), on each device where you use the extension or this
      website. This copy works offline.
    </li>
    <li>
      <strong>In your Google Drive</strong>, only if you sign in to sync: a single file,
      <code>career-pocket.json</code>, in Drive's hidden application data folder. It doesn't appear
      among your files and counts toward your Drive storage. With encrypted sync on, that file holds
      only a small marker, and your data is in <code>applicliq.enc.json</code>, encrypted (see
      below).
    </li>
  </ul>
  <p>
    Data travels only between your browser and Google, over HTTPS. AppliCliq has no servers it could
    send it to.
  </p>

  <h2>Autofill</h2>
  <p>
    Autofill (off unless you turn it on) fills application forms you choose with details you typed
    in Settings → Autofill profile: your name, pronouns, email, phone, city, country and address,
    profile links, current title and company, years of experience, work authorization, sponsorship,
    notice period and start date, relocation and remote preferences, expected salary, education, a
    “How did you hear about us?” answer, and answers you saved to common questions. It never stores
    your answers to voluntary equal-opportunity questions (gender, ethnicity, veteran or disability
    status): it leaves them empty or, if you choose, picks “Decline to self-identify”.
  </p>
  <ul>
    <li>
      Your profile is used only to fill a form when you click “Autofill this form” (or the optional
      on-page button), after a preview. AppliCliq never submits a form for you.
    </li>
    <li>
      It stays in your browser. It goes to your Google Drive only if you turn on
      <strong>Sync autofill profile</strong>; AppliCliq suggests turning on encryption first. It is
      never sent anywhere else.
    </li>
    <li>
      Reading a form uses access to the tab you opened AppliCliq on. The optional on-page button
      asks for access to the supported form sites only (Greenhouse, Lever, Ashby, Google Docs for
      Google Forms, Microsoft Forms) and gives it back when turned off.
    </li>
  </ul>

  <h2 id="gmail-suggestions">Gmail suggestions</h2>
  <p>
    Gmail suggestions (off unless you turn it on, in the browser extension only) notices when you
    open a job email in Gmail, such as a rejection, an interview invite, an assessment or an offer,
    and suggests updating the matching saved job. It works inside the Gmail page in your browser. It
    does not use the Gmail API, asks Google for no extra permissions, and makes no network requests.
  </p>
  <ul>
    <li>
      <strong>Only the email you open.</strong> AppliCliq reads the one email open on your screen: its
      subject, sender name and address, and the text of the newest message. It never reads your inbox
      list, other emails, attachments or drafts.
    </li>
    <li>
      <strong>Processed in memory only.</strong> The email is read, compared with your saved jobs and
      forgotten. Its content, subject and addresses are never stored, synced, logged or sent anywhere.
    </li>
    <li>
      <strong>The only thing kept:</strong> when you answer or dismiss a suggestion, a one-way hash of
      Gmail's ID for that email, so the suggestion doesn't come back. It stays in your browser (never
      synced) and is deleted after 90 days.
    </li>
    <li>
      <strong>You decide.</strong> A job's status never changes unless you click. When you accept, the
      job's history notes the change came from an email and when the email arrived, and nothing else about
      it.
    </li>
    <li>
      Turning it on asks your browser for access to <code>mail.google.com</code> only; turning it off
      gives that access back. English emails only for now.
    </li>
  </ul>

  <h2>Resumes and Resume match</h2>
  <p>
    Resume match compares a job description with a resume you pasted, entirely in your browser: it
    looks for skills from a word list that ships with AppliCliq. No AI service is used, and neither
    the description nor your resume is sent anywhere to be analysed.
  </p>
  <ul>
    <li>
      Your resumes stay in your browser. They go to your Google Drive only if you turn on
      <strong>Sync resumes to Google Drive</strong> (Settings → Resumes). That switch is on by default
      only when encrypted sync is on, so resumes synced by default are always encrypted.
    </li>
    <li>
      If you turn resume sync on without encryption, your resume text is stored in the sync file in
      your Drive's hidden app folder, like your jobs. Turning it off removes them from Drive on the
      next sync; the copy in your browser stays.
    </li>
    <li>A JSON export (your backup file) includes your resumes.</li>
  </ul>

  <h2>Encrypted sync (optional)</h2>
  <p>
    You can turn on encrypted sync in Settings → Sync &amp; data. Your jobs and settings are then
    locked with a passphrase you choose <strong>before</strong> they leave your browser, so the copy in
    your Google Drive is scrambled data that Google, AppliCliq's developers or anyone else who got hold
    of the file cannot read. Only your own devices, once you type the passphrase on them, can unlock it.
  </p>
  <ul>
    <li>
      It uses the encryption built into your browser (AES-256, with your passphrase strengthened by
      600,000 rounds of PBKDF2). No extra code is downloaded for it.
    </li>
    <li>
      Your passphrase and recovery code are never stored, never sent anywhere and never written to a
      log. Each device keeps only the unlocked key, in a form scripts can use but can't read out,
      until you press "Lock now" (or, if you choose, until the browser closes).
    </li>
    <li>
      You also get a one-time recovery code in case you forget the passphrase. If you lose both,
      nobody, including us, can recover your synced data. The jobs already in your browsers are not
      affected.
    </li>
    <li>
      The copy in your browser itself is not encrypted: it is protected the same way as the rest of
      your browser profile.
    </li>
  </ul>

  <h2>Google user data</h2>
  <p>
    When you sign in with Google, AppliCliq asks for one permission:
    <code>https://www.googleapis.com/auth/drive.appdata</code> ("See, create, and delete its own
    configuration data in your Google Drive"). With it, AppliCliq can only see the files it created
    in its own hidden folder. It <strong>cannot</strong> see, read or change any other file in your Drive,
    and it does not ask for your name, email address, contacts or anything else.
  </p>
  <ul>
    <li>
      <strong>Use:</strong> the permission is used only to read and write the sync file, so your jobs
      are the same on every browser where you sign in.
    </li>
    <li>
      <strong>Storage:</strong> the access token Google issues is kept in your browser only, for the session,
      and is never sent anywhere except to Google's APIs.
    </li>
    <li>
      <strong>Sharing:</strong> your Google data is not transferred to us or to anyone else. It is not
      used for advertising, not sold, not used to train AI or machine-learning models, and no human reads
      it.
    </li>
  </ul>
  <p>
    Gmail suggestions doesn't use any Google API or permission: it reads the email you open in the
    Gmail page itself, in your browser (see <a href="#gmail-suggestions">Gmail suggestions</a>).
  </p>
  <p>
    AppliCliq's use and transfer of information received from Google APIs adheres to the
    <a href="https://developers.google.com/terms/api-services-user-data-policy">
      Google API Services User Data Policy
    </a>, including the Limited Use requirements.
  </p>

  <h2>Third parties</h2>
  <ul>
    <li>
      <strong>Google</strong> provides sign-in (Google Identity Services, loaded from Google on the
      dashboard page only) and stores the sync file in your Drive. Google's own
      <a href="https://policies.google.com/privacy">privacy policy</a> applies to your Google account.
    </li>
    <li>
      <strong>Cloudflare Pages</strong> hosts this website's static files. Like any web host, it processes
      standard request data such as IP addresses to deliver pages and protect against abuse. The website
      sends Cloudflare none of your job data.
    </li>
    <li id="web-analytics">
      <strong>Cloudflare Web Analytics</strong> counts visits to this website’s public pages (the
      home page, guides, FAQ and the like), so we can see which pages are read. It sets no cookies,
      doesn’t use local storage or fingerprinting, and doesn’t track you across sites or build a
      profile of you. For each page view it records the page address, the referring site, the
      browser, operating system and country (worked out from the request), and page-load timings,
      and shows us only totals. It is not loaded on the web dashboard (<code>/app</code>) or in the
      extension, and never sees your job data. See Cloudflare’s
      <a href="https://www.cloudflare.com/privacypolicy/">privacy policy</a>.
    </li>
    <li>
      The browser stores (Chrome Web Store, Firefox Add-ons, Edge Add-ons) distribute the extension
      under their own policies.
    </li>
  </ul>
  <p>
    Apart from the visit counts above, there are no analytics, advertising, error-reporting or
    tracking services of any kind, and none at all in the extension or the dashboard.
  </p>

  <h2>Your choices and deleting your data</h2>
  <ul>
    <li>
      <strong>Use it without sync:</strong> the extension works fully without signing in; your data then
      stays on that device only.
    </li>
    <li>
      <strong>Sign out</strong> from the sync menu to stop syncing. On this website, signing out also
      removes your jobs from the browser.
    </li>
    <li>
      <strong>Revoke access</strong> at any time in your
      <a href="https://myaccount.google.com/connections">Google Account connections</a>.
    </li>
    <li>
      <strong>Delete the Drive copy:</strong> in Google Drive, open Settings → Manage apps → AppliCliq
      → Options → Delete hidden app data.
    </li>
    <li>
      <strong>Delete the local copy:</strong> delete jobs in the dashboard, uninstall the extension, or
      clear this site's data in your browser settings.
    </li>
  </ul>
  <p>
    Deleted jobs are kept as a minimal marker (an ID and a deletion time, no job details) for up to
    30 days so the deletion reaches your other devices, then removed.
  </p>

  <h2>Children</h2>
  <p>AppliCliq is not directed at children under 13 and doesn't knowingly handle their data.</p>

  <h2>Changes to this policy</h2>
  <p>
    If this policy changes, the new version will be posted on this page with a new effective date.
    Its full history is public in the project's GitHub repository.
  </p>

  <h2>Contact</h2>
  <p>
    Questions or concerns? Open an issue on
    <a href="{GITHUB_URL}/issues" rel="external">GitHub</a>.
  </p>
</main>
