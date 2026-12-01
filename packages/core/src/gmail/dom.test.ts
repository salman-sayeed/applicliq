// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { classifyEmail } from './classify';
import { bannerAnchor, gmailIdTime, hashMessageId, isEmailOpen, readOpenEmail } from './dom';

const FIXTURE = readFileSync(
  join(import.meta.dirname, '__fixtures__', 'gmail-thread.html'),
  'utf8',
);
const NOW = Date.UTC(2026, 11, 1, 12);

function load(html = FIXTURE) {
  const body = /<body>([\s\S]*)<\/body>/.exec(html)?.[1] ?? html;
  document.body.innerHTML = body;
  return document;
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('readOpenEmail on a saved Gmail conversation', () => {
  it('reads the newest expanded received message', () => {
    const email = readOpenEmail(load(), NOW)!;
    expect(email.messageId).toBe('1a230fa9be05a3c1');
    expect(email.subject).toBe('Your application to Northwind Traders');
    expect(email.senderName).toBe('Northwind Traders Hiring Team');
    expect(email.senderEmail).toBe('no-reply@us.greenhouse-mail.io');
    expect(email.date).toBe(Date.UTC(2026, 11, 1, 9, 41));
    expect(email.body).toContain('Frontend Engineer role at Northwind Traders.');
    expect(email.body).toContain(
      'Unfortunately, we have decided to move forward with other candidates',
    );
    expect(email.links).toEqual(['https://careers.northwind.example/process']);
  });

  it('never reads quoted history, attachments, the draft, the inbox list or styles', () => {
    const { body } = readOpenEmail(load(), NOW)!;
    expect(body).not.toContain('availability');
    expect(body).not.toContain('wrote:');
    expect(body).not.toContain('feedback.pdf');
    expect(body).not.toContain('strong offer candidate');
    expect(body).not.toContain('Draft');
    expect(body).not.toContain('20% off');
    expect(body).not.toContain('color: red');
  });

  it('classifies what it read', () => {
    expect(classifyEmail(readOpenEmail(load(), NOW)!)?.category).toBe('rejected');
  });

  it("skips the user's own messages", () => {
    const doc = load();
    // Without the rejection, the newest received expanded message is Ana's, not Sam's reply.
    doc.querySelector('[data-legacy-message-id="1a230fa9be05a3c1"]')!.remove();
    const email = readOpenEmail(doc, NOW)!;
    expect(email.senderName).toBe('Ana Silva');
    expect(email.body).toContain('Could you share your availability');
    expect(email.body).not.toContain('Tuesday works for me');
  });

  it('ignores collapsed messages', () => {
    const doc = load();
    for (const id of ['1a230fa9be05a3c1', '1a20e1225805a3c1']) {
      doc.querySelector(`[data-legacy-message-id="${id}"]`)!.remove();
    }
    expect(readOpenEmail(doc, NOW)).toBeNull();
  });

  it('returns null when no conversation is open (the inbox list)', () => {
    const doc = load();
    doc.querySelectorAll('[role="main"]')[1]!.remove();
    (doc.querySelector('[role="main"]') as HTMLElement).style.display = '';
    expect(isEmailOpen(doc)).toBe(false);
    expect(readOpenEmail(doc, NOW)).toBeNull();
    expect(bannerAnchor(doc)).toBeNull();
  });

  it('finds where the banner goes', () => {
    const doc = load();
    expect(isEmailOpen(doc)).toBe(true);
    expect(bannerAnchor(doc)?.className).toBe('ha');
  });

  it('falls back to the date tooltip without a usable id', () => {
    const doc = load();
    const message = doc.querySelector('[data-legacy-message-id="1a230fa9be05a3c1"]')!;
    message.setAttribute('data-legacy-message-id', 'x');
    message.setAttribute('data-message-id', '#msg-f:x');
    const email = readOpenEmail(doc, NOW)!;
    expect(email.messageId).toBe('x');
    expect(new Date(email.date!).getDate()).toBe(1);
  });
});

describe('helpers', () => {
  it('reads the time from a Gmail id, hex or decimal', () => {
    expect(gmailIdTime('1a230fa9be05a3c1', NOW)).toBe(Date.UTC(2026, 11, 1, 9, 41));
    expect(gmailIdTime('#msg-f:1883366290882929601', NOW)).toBe(Date.UTC(2026, 11, 1, 9, 41));
    expect(gmailIdTime('r-123', NOW)).toBeUndefined();
    expect(gmailIdTime('ffffffffffffffff', NOW)).toBeUndefined();
  });

  it('hashes message ids (stable, not the id)', async () => {
    const a = await hashMessageId('1a230fa9be05a3c1');
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(a).toBe(await hashMessageId('1a230fa9be05a3c1'));
    expect(a).not.toBe(await hashMessageId('1a20e1225805a3c1'));
    expect(a).not.toContain('1a230fa9be05a3c1');
  });
});
