import type { JobStatus } from '../types';

/**
 * The email open in Gmail, as read from the page. Lives in memory only: never stored, synced or
 * logged. `messageId` is Gmail's own id; only a hash of it is ever kept (`hashMessageId`).
 */
export type OpenEmail = {
  messageId: string;
  subject: string;
  senderName: string;
  senderEmail: string;
  /** Plain text of the newest expanded message, without quoted replies. */
  body: string;
  /** Link targets in that message (scheduling and assessment links are a signal). */
  links: string[];
  /** When it arrived (epoch ms), if the page says. */
  date?: number;
};

/** The email's text, as classification and matching need it. */
export type EmailText = Pick<OpenEmail, 'subject' | 'senderName' | 'senderEmail' | 'body'> & {
  links?: string[];
};

export const EMAIL_CATEGORIES = [
  'rejected',
  'interview',
  'assessment',
  'offer',
  'received',
] as const;
export type EmailCategory = (typeof EMAIL_CATEGORIES)[number];

export type Sensitivity = 'normal' | 'strict';

export type Classification = {
  category: EmailCategory;
  /** 0–1. */
  confidence: number;
};

export type JobMatch = {
  jobId: string;
  /** 0–1. */
  confidence: number;
};

export type MatchResult = {
  best: JobMatch;
  /** Up to 3 other likely jobs, best first. */
  alternatives: JobMatch[];
};

/** What the banner offers: move `jobId` to `status`. */
export type EmailSuggestion = {
  category: EmailCategory;
  categoryConfidence: number;
  jobId: string;
  status: JobStatus;
  confidence: number;
  alternatives: JobMatch[];
  /** Interview / assessment emails also offer "Add date" for this field. */
  dateField?: 'interviewAt' | 'followUpAt';
};
