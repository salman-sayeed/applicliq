/**
 * Every Gmail selector Gmail suggestions uses, in one place: when Gmail changes its markup, fix
 * it here (and in `__fixtures__/gmail-thread.html`, then run the tests).
 *
 * Stable hooks first (attributes Gmail itself relies on: `data-message-id`, `email=`, `role`,
 * `data-thread-perm-id`), obfuscated class names only where nothing else exists, each with a
 * fallback. Checked against Gmail's web markup, 2026-12.
 */
export const GMAIL = {
  /** The main pane. Everything is read inside it: never the inbox list or other panes. */
  main: '[role="main"]',
  /** The open thread's subject heading. Present only while a conversation is open. */
  subject: 'h2[data-thread-perm-id], h2[data-legacy-thread-id]',
  /**
   * One message of the thread. `data-message-id` is `#msg-f:<decimal id>` for received mail and
   * `#msg-a:…` for the user's own messages and drafts (skipped). `data-legacy-message-id` is the
   * same id in hex.
   */
  message: '[data-message-id]',
  /** The sender: the first element with `email=` and `name=` in the message header. */
  sender: 'h3 [email][name], [email][name]',
  /** The message body. `.a3s` has held it for over a decade; `.ii.gt` wraps it. */
  body: '.a3s, .ii.gt',
  /** When the message arrived, as a tooltip ("Mon, Dec 1, 2026, 9:41 AM"). */
  date: 'span[title][role="gridcell"], .g3[title]',
  /**
   * Parts of a body that are not the message: quoted history ("…wrote:"), the "show trimmed
   * content" part, signatures stay. Never read.
   */
  quoted: 'blockquote, .gmail_quote, .gmail_extra, .yj6qo, .adm',
  /** Reply boxes and drafts, attachments and their previews: never read. */
  excluded:
    '[contenteditable="true"], [role="textbox"], form, textarea, input, .aQH, [download_url], .aZo, .ade, style, script, noscript, template',
} as const;
