/** Text helpers for reading emails: plain words, sentences, clauses, language. */

/** Lowercase, accents and curly quotes flattened, spaces collapsed. */
export function plain(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[‐‑‒–—]/g, '-')
    .toLowerCase()
    .replace(/[ \t\u00a0]+/g, ' ');
}

/** Letters and digits only, any script, lowercase. */
export function tokens(text: string): string[] {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** ` word word word ` (spaces around), for whole-word phrase lookups with `includes`. */
export const tokenLine = (text: string) => ` ${tokens(text).join(' ')} `;

/**
 * Drops the quoted history of a reply: everything from "On … wrote:" or a "-----Original
 * Message-----" line, and lines starting with ">".
 */
export function withoutQuotes(body: string): string {
  const lines = body.split(/\r?\n/);
  const out: string[] = [];
  for (const [i, line] of lines.entries()) {
    const t = line.trim();
    if (/^on .{3,200} wrote:$/i.test(t) || /^-{2,}\s*original message\s*-{2,}$/i.test(t)) break;
    // Outlook-style quote: "From: …" followed by "Sent: …".
    if (/^from: /i.test(t) && /^sent: /i.test(lines[i + 1]?.trim() ?? '')) break;
    if (t.startsWith('>')) continue;
    out.push(line);
  }
  return out.join('\n');
}

/** Sentences (and lines), plain-cased. */
export function sentences(text: string): string[] {
  return plain(text)
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

/** The part of `sentence` before `index`, back to the start of its clause. */
export function clauseBefore(sentence: string, index: number): string {
  const before = sentence.slice(0, index);
  const cut = Math.max(
    before.lastIndexOf(','),
    before.lastIndexOf(';'),
    before.lastIndexOf(':'),
    before.lastIndexOf(' but '),
    before.lastIndexOf(' however '),
    before.lastIndexOf(' - '),
  );
  return cut < 0 ? before : before.slice(cut + 1);
}

const NEGATION =
  /\b(not|no|never|unable to|without|cannot|can't|won't|wouldn't|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't|shouldn't|neither|nor)\b/;

/** Whether the few words before a match (same clause) negate it: "not able to extend an offer". */
export function isNegated(sentence: string, index: number): boolean {
  const words = clauseBefore(sentence, index).trim().split(/\s+/).slice(-5).join(' ');
  return NEGATION.test(words);
}

const CONDITIONAL = /\b(if|should (you|your|we)|in case|whether|once you|unless)\b/;

/** "If your profile matches, we'll schedule an interview": a maybe, not an invitation. */
export function isConditional(sentence: string, index: number): boolean {
  return CONDITIONAL.test(sentence.slice(0, index));
}

/** Common English words; an English email has plenty of them. */
const ENGLISH = new Set(
  'the and to you your we for of a an in is our with this that be have will thank thanks on at are it as from by please us would like if not can about team'.split(
    ' ',
  ),
);

/** Rough check that a text is English (the only language the rules know for now). */
export function looksEnglish(text: string): boolean {
  const words = tokens(text).filter((w) => /^\p{L}+$/u.test(w));
  if (words.length < 6) return words.some((w) => ENGLISH.has(w));
  const hits = words.filter((w) => ENGLISH.has(w)).length;
  return hits / words.length >= 0.12;
}
