import { GMAIL } from './selectors';
import type { OpenEmail } from './types';

/**
 * Reads the email open in Gmail: subject, sender, plain-text body and links of the newest
 * expanded received message in the open thread. Reads inside the main pane only (never the
 * inbox list), skips quoted history, reply boxes, drafts and attachments. Returns null when no
 * email is open. Nothing here is stored; the caller keeps it in memory only.
 */

/** Text longer than this is cut (rules only need the first part). */
const MAX_BODY = 20_000;

/** Elements that start a new line in plain text. */
const BLOCK = new Set([
  'ADDRESS',
  'ARTICLE',
  'BLOCKQUOTE',
  'BR',
  'DD',
  'DIV',
  'DL',
  'DT',
  'FIGCAPTION',
  'FIGURE',
  'FOOTER',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'HEADER',
  'HR',
  'LI',
  'OL',
  'P',
  'PRE',
  'SECTION',
  'TABLE',
  'TD',
  'TH',
  'TR',
  'UL',
]);

/** Plain text and link targets of a body, skipping quoted and excluded parts. */
export function bodyText(root: Element): { text: string; links: string[] } {
  const parts: string[] = [];
  const links: string[] = [];
  const skip = `${GMAIL.quoted}, ${GMAIL.excluded}`;
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      parts.push(node.nodeValue ?? '');
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    if (el.matches(skip)) return;
    if (
      el.getAttribute('aria-hidden') === 'true' ||
      /display:\s*none/i.test(el.getAttribute('style') ?? '')
    ) {
      return;
    }
    const block = BLOCK.has(el.tagName);
    if (block) parts.push('\n');
    if (el.tagName === 'A') {
      const href = el.getAttribute('href');
      if (href && /^https?:/i.test(href)) links.push(href);
    }
    for (const child of el.childNodes) walk(child);
    if (block) parts.push('\n');
  };
  walk(root);
  const text = parts
    .join('')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_BODY);
  return { text, links: [...new Set(links)].slice(0, 50) };
}

/**
 * When a message arrived, from its Gmail id: the hex id's upper bits are the time in ms
 * (id >> 20). Undefined when it doesn't look like one.
 */
export function gmailIdTime(id: string | null | undefined, now = Date.now()): number | undefined {
  if (!id) return undefined;
  let n: bigint;
  try {
    const raw = id.replace(/^#?msg-f:/, '');
    n = /^\d+$/.test(raw) ? BigInt(raw) : /^[0-9a-f]{12,16}$/i.test(raw) ? BigInt(`0x${raw}`) : -1n;
  } catch {
    return undefined;
  }
  if (n <= 0n) return undefined;
  const ms = Number(n >> 20n);
  // Gmail launched in 2004; nothing arrives from the future.
  return ms > Date.UTC(2004, 0, 1) && ms < now + 24 * 60 * 60 * 1000 ? ms : undefined;
}

function isMine(message: Element): boolean {
  return (message.getAttribute('data-message-id') ?? '').startsWith('#msg-a:');
}

/** The open thread's messages that show their body (expanded), oldest first. */
function expandedMessages(main: ParentNode): Element[] {
  return [...main.querySelectorAll(GMAIL.message)].filter((m) => {
    if (isMine(m)) return false;
    // Nested matches (Gmail repeats the attribute inside a message) belong to the outer one.
    if (m.parentElement?.closest(GMAIL.message)) return false;
    const body = m.querySelector(GMAIL.body);
    return !!body && visible(body) && !!body.textContent?.trim();
  });
}

/** Shown on screen (where the browser can tell). */
const visible = (el: Element) =>
  typeof el.checkVisibility === 'function' ? el.checkVisibility() : true;

/**
 * The open conversation's subject heading and its main pane. Gmail can keep more than one main
 * pane (the hidden list behind an open thread), so the visible heading decides.
 */
function openThread(doc: Document): { main: Element; heading: Element } | null {
  for (const main of doc.querySelectorAll(GMAIL.main)) {
    for (const heading of main.querySelectorAll(GMAIL.subject)) {
      if (visible(heading)) return { main, heading };
    }
  }
  return null;
}

/** The open thread's newest expanded received message and its id. */
function newestMessage(doc: Document) {
  const thread = openThread(doc);
  if (!thread) return null;
  const messages = expandedMessages(thread.main);
  // Newest expanded message: the last one in the thread.
  const message = messages[messages.length - 1];
  if (!message) return null;
  const legacy = message.getAttribute('data-legacy-message-id');
  const messageId = legacy || (message.getAttribute('data-message-id') ?? '').replace(/^#/, '');
  return messageId ? { ...thread, message, legacy, messageId } : null;
}

/** The id of the message `readOpenEmail` would read, without reading it (to spot a change). */
export function openMessageId(doc: Document): string | null {
  return newestMessage(doc)?.messageId ?? null;
}

export function readOpenEmail(doc: Document, now = Date.now()): OpenEmail | null {
  const newest = newestMessage(doc);
  if (!newest) return null;
  const { heading, message, legacy, messageId } = newest;

  const sender = message.querySelector(GMAIL.sender);
  const body = message.querySelector(GMAIL.body)!;
  const { text, links } = bodyText(body);

  let date = gmailIdTime(legacy, now) ?? gmailIdTime(message.getAttribute('data-message-id'), now);
  if (date === undefined) {
    const title = message.querySelector(GMAIL.date)?.getAttribute('title');
    const parsed = title ? Date.parse(title.replace(/ at /, ' ')) : NaN;
    if (Number.isFinite(parsed) && parsed <= now) date = parsed;
  }

  return {
    messageId,
    subject: (heading.textContent ?? '').trim(),
    senderName: (sender?.getAttribute('name') ?? sender?.textContent ?? '').trim(),
    senderEmail: (sender?.getAttribute('email') ?? '').trim().toLowerCase(),
    body: text,
    links,
    ...(date !== undefined ? { date } : {}),
  };
}

/** Whether a conversation is open (cheap: a few lookups). */
export function isEmailOpen(doc: Document): boolean {
  return !!openThread(doc);
}

/** Where the banner goes: the subject heading's row (the banner goes just above it). */
export function bannerAnchor(doc: Document): Element | null {
  return openThread(doc)?.heading.parentElement ?? null;
}

/**
 * The only thing ever stored about an email: a SHA-256 of its Gmail id (salted with the app's
 * name), so a dismissed or handled suggestion stays away. Hex, 32 characters.
 */
export async function hashMessageId(messageId: string): Promise<string> {
  const data = new TextEncoder().encode(`applicliq-gmail:${messageId}`);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return [...digest.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
