import type { Settings } from '../settings';
import type { Job, JobStatus } from '../types';
import { matchEmailToJob } from './match';
import type { Classification, EmailCategory, EmailSuggestion, EmailText } from './types';

/** Forward order of an application. Rejected, ghosted and withdrawn are outside it. */
const STAGE: Partial<Record<JobStatus, number>> = {
  saved: 0,
  applied: 1,
  assessment: 2,
  interview: 3,
  offer: 4,
};

/**
 * The status an email of `category` moves a job at `current` to, or undefined for none. Never
 * backwards (an assessment email doesn't move an interview back), except to Rejected; never to
 * the status it already has.
 */
export function suggestedStatus(
  current: JobStatus,
  category: EmailCategory,
): JobStatus | undefined {
  const target: JobStatus = category === 'received' ? 'applied' : category;
  if (target === current) return undefined;
  if (category === 'received') return current === 'saved' ? 'applied' : undefined;
  if (category === 'rejected') return current in STAGE ? 'rejected' : undefined;
  const from = STAGE[current];
  const to = STAGE[target]!;
  if (from === undefined || from > to) return undefined;
  return target;
}

/** Which categories the user wants suggestions for (Settings → Gmail suggestions). */
export function categoryEnabled(
  settings: Pick<Settings, 'gmail'>,
  category: EmailCategory,
): boolean {
  return settings.gmail[category];
}

/**
 * From a classified email (`classifyEmail`, run in the Gmail page) to a suggestion: find the job,
 * decide the status. Null when it isn't sure enough or the user turned the category off. (The
 * classifier isn't imported here, so the background doesn't carry it.)
 */
export function suggestFromEmail(
  email: EmailText,
  found: Classification | null,
  jobs: readonly Job[],
  settings: Pick<Settings, 'gmail'>,
  { now = Date.now() }: { now?: number } = {},
): EmailSuggestion | null {
  const { sensitivity } = settings.gmail;
  if (!found || !categoryEnabled(settings, found.category)) return null;
  const match = matchEmailToJob(email, jobs, found.category, { sensitivity, now });
  if (!match) return null;
  const byId = new Map(jobs.map((j) => [j.id, j]));
  const job = byId.get(match.best.jobId)!;
  const status = suggestedStatus(job.status, found.category);
  if (!status) return null;
  return {
    category: found.category,
    categoryConfidence: found.confidence,
    jobId: job.id,
    status,
    confidence: match.best.confidence,
    alternatives: match.alternatives.filter((a) => {
      const other = byId.get(a.jobId);
      return other && suggestedStatus(other.status, found.category);
    }),
    ...(found.category === 'interview'
      ? { dateField: 'interviewAt' as const }
      : found.category === 'assessment'
        ? { dateField: 'followUpAt' as const }
        : {}),
  };
}

/** "a rejection", "an interview invite"… for the banner. */
export const CATEGORY_PHRASE: Record<EmailCategory, string> = {
  rejected: 'a rejection',
  interview: 'an interview invite',
  assessment: 'an assessment',
  offer: 'an offer',
  received: 'an application confirmation',
};
