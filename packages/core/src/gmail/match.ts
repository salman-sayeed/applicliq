import { lastAppliedAt } from '../history';
import { normalizeCompany, titleTokens } from '../smart/duplicates';
import type { Job, JobStatus } from '../types';
import {
  ATS_DOMAINS,
  JOB_BOARD_DOMAINS,
  PERSONAL_MAIL_DOMAINS,
  domainName,
  emailDomain,
  inList,
} from './domains';
import { tokenLine, tokens, withoutQuotes } from './text';
import type { EmailCategory, EmailText, MatchResult, Sensitivity } from './types';

/**
 * Which saved job an email is about. Signals, with weights:
 *
 * - the company: in the sender's name (3), the sender's domain (3), the subject (2.5) or the
 *   body (1.5); a second place adds a little. Required: no company, no match.
 * - the job title, or most of its words, in the subject (3) or body (2.5).
 * - an applicant tracking system's sender domain with the company in the text (1).
 * - recently applied jobs rank higher (up to 1), and a status the email fits (up to 0.5).
 *
 * Several jobs at one company without a title in the email: the most recent wins, at lower
 * confidence, with the others as alternatives.
 */

const DAY = 24 * 60 * 60 * 1000;

/** Statuses an email can be about; offers only for offer emails (and rejections after them). */
export function candidateStatuses(category: EmailCategory): readonly JobStatus[] {
  const open: JobStatus[] = ['saved', 'applied', 'assessment', 'interview'];
  return category === 'offer' ? [...open, 'offer'] : open;
}

/** Words too common to identify a company on their own ("Global", "Digital"…). */
const GENERIC = new Set(
  'the a an global digital united american international national general first data tech technologies technology group health bank capital systems solutions labs lab software studio studios media partners consulting services network networks cloud energy financial new open smart one'.split(
    ' ',
  ),
);

type CompanyForms = {
  /** "northwind traders" */
  full: string;
  /** "northwindtraders" */
  compact: string;
  /** "northwind": the first word, when distinctive enough to stand alone. */
  short?: string;
  /** Single-word names must be capitalized in running text ("Notion", not "a notion"). */
  needsCapital: boolean;
  /** The name as typed, for the capital check. */
  raw: string;
};

function companyForms(company: string): CompanyForms | undefined {
  const full = normalizeCompany(company);
  if (!full) return undefined;
  const parts = full.split(' ');
  const first = parts[0]!;
  return {
    full,
    compact: parts.join(''),
    short: parts.length > 1 && first.length >= 4 && !GENERIC.has(first) ? first : undefined,
    needsCapital: parts.length === 1,
    raw: company.trim(),
  };
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 1 for the full name, 0.7 for its distinctive first word, 0 for none. */
function mentions(text: string, line: string, forms: CompanyForms, inProse: boolean): number {
  if (line.includes(` ${forms.full} `)) {
    if (!inProse || !forms.needsCapital) return 1;
    // A one-word name in running text must look like a name: "Notion", "NOTION".
    const word = escape(forms.raw.split(/\s+/)[0]!.replace(/[.,]/g, ''));
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${word}(?:$|[^\\p{L}\\p{N}])`, 'u').test(text) ||
      new RegExp(`\\b${word.toUpperCase()}\\b`).test(text)
      ? 1
      : 0;
  }
  if (forms.short && line.includes(` ${forms.short} `)) return 0.7;
  return 0;
}

/** How well a domain stands for the company: 1 same name, 0.8 one starts with the other. */
function domainFits(label: string, forms: CompanyForms): number {
  const l = label.replace(/[^a-z0-9]/g, '');
  if (l.length < 2) return 0;
  if (l === forms.compact) return 1;
  if (l.length >= 4 && forms.compact.startsWith(l)) return 0.8;
  if (forms.compact.length >= 4 && l.startsWith(forms.compact)) return 0.8;
  if (forms.short && l === forms.short) return 0.8;
  return 0;
}

function senderDomainFit(email: EmailText, forms: CompanyForms): { fit: number; ats: boolean } {
  const host = emailDomain(email.senderEmail);
  if (!host) return { fit: 0, ats: false };
  if (inList(host, ATS_DOMAINS)) {
    // ATS mail often names the company in the address or a subdomain: northwind@myworkday.com.
    const local = email.senderEmail.slice(0, email.senderEmail.lastIndexOf('@')).toLowerCase();
    const labels = [local, ...host.split('.').slice(0, -2)];
    return { fit: Math.max(0, ...labels.map((l) => domainFits(l, forms))), ats: true };
  }
  if (inList(host, JOB_BOARD_DOMAINS) || inList(host, PERSONAL_MAIL_DOMAINS)) {
    return { fit: 0, ats: false };
  }
  const labels = host.split('.');
  // careers.northwind.com, northwind.co.uk, mail.northwind-traders.io
  const fit = Math.max(
    domainFits(domainName(host), forms),
    ...labels.slice(0, -1).map((l) => domainFits(l, forms) * 0.9),
  );
  return { fit, ats: false };
}

/** Share of the title's words found in the text (titles of one word need all of it). */
function titleScore(
  title: string,
  subjectLine: string,
  bodyLine: string,
  bodyWords: Set<string>,
): number {
  const words = titleTokens(title);
  if (!words.length) return 0;
  const phrase = ` ${words.join(' ')} `;
  if (subjectLine.includes(phrase)) return 3;
  if (bodyLine.includes(phrase)) return 2.5;
  if (words.length < 2) return 0;
  const found = words.filter((w) => bodyWords.has(w)).length / words.length;
  return found >= 0.75 ? 1.5 * found : 0;
}

function recency(job: Job, now: number): number {
  const at = lastAppliedAt(job) ?? job.importedAt ?? job.createdAt;
  const days = (now - at) / DAY;
  if (days <= 14) return 1;
  if (days <= 45) return 0.7;
  if (days <= 90) return 0.4;
  return 0.1;
}

/** A small nudge toward jobs whose status the email fits. */
function statusFit(job: Job, category: EmailCategory): number {
  switch (category) {
    case 'received':
      return job.status === 'saved' ? 0.5 : 0;
    case 'offer':
      return job.status === 'interview' ? 0.5 : job.status === 'assessment' ? 0.2 : 0;
    case 'interview':
      return job.status === 'applied' || job.status === 'assessment' ? 0.3 : 0;
    case 'assessment':
      return job.status === 'applied' ? 0.3 : 0;
    case 'rejected':
      return job.status === 'saved' ? 0 : 0.2;
  }
}

/** Score that maps to full confidence. */
const FULL = 7;
const MIN_CONFIDENCE: Record<Sensitivity, number> = { normal: 0.45, strict: 0.6 };

export function scoreJob(
  email: EmailText,
  job: Job,
  category: EmailCategory,
  now: number = Date.now(),
): number {
  const forms = companyForms(job.company);
  if (!forms) return 0;
  const body = withoutQuotes(email.body);
  const subjectLine = tokenLine(email.subject);
  const bodyLine = tokenLine(body);
  const nameLine = tokenLine(email.senderName);

  const places = [
    3 * mentions(email.senderName, nameLine, forms, false),
    2.5 * mentions(email.subject, subjectLine, forms, false),
    1.5 * mentions(body, bodyLine, forms, true),
  ];
  const domain = senderDomainFit(email, forms);
  places.push(3 * domain.fit);
  const found = places.filter((p) => p > 0).sort((a, b) => b - a);
  if (!found.length) return 0;
  // The best place, plus a little for each other one.
  let total =
    found[0]! +
    Math.min(
      1,
      found.slice(1).reduce((s, p) => s + p * 0.25, 0),
    );
  const inText = places[0]! + places[1]! + places[2]! > 0;
  if (domain.ats && inText) total += 1;

  total += titleScore(
    job.title,
    subjectLine,
    bodyLine,
    new Set(tokens(`${email.subject} ${body}`)),
  );
  total += recency(job, now);
  total += statusFit(job, category);
  return total;
}

/**
 * The saved job the email is most likely about, with up to 3 alternatives, or null when none
 * is likely enough. `jobs` are live jobs; the ones an email of this category can't be about
 * (by status) are left out.
 */
export function matchEmailToJob(
  email: EmailText,
  jobs: readonly Job[],
  category: EmailCategory,
  { sensitivity = 'normal', now = Date.now() }: { sensitivity?: Sensitivity; now?: number } = {},
): MatchResult | null {
  const statuses = candidateStatuses(category);
  const scored = jobs
    .filter((j) => !j.deletedAt && statuses.includes(j.status))
    .map((job) => ({ job, score: scoreJob(email, job, category, now) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || b.job.updatedAt - a.job.updatedAt);
  const [first, second] = scored;
  if (!first) return null;
  let confidence = Math.min(1, first.score / FULL);
  // Two jobs about as likely: still suggest the first, less sure (the banner offers the other).
  if (second && first.score - second.score < 0.75) confidence *= 0.85;
  if (confidence < MIN_CONFIDENCE[sensitivity]) return null;
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    best: { jobId: first.job.id, confidence: round(confidence) },
    alternatives: scored
      .slice(1, 4)
      .map((s) => ({ jobId: s.job.id, confidence: round(Math.min(1, s.score / FULL)) })),
  };
}
