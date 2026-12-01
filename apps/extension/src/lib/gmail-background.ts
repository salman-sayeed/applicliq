import {
  GMAIL_ORIGIN,
  JOB_STATUSES,
  type Job,
  type JobStatus,
  type Settings,
  isFeatureEnabled,
  statusLabel,
} from '@applicliq/core';
import { type EmailCategory, suggestFromEmail } from '@applicliq/core/gmail';
import { STATUS_LABELS } from '@applicliq/ui';
import { repo } from './db';
import { clearDraftBadge } from './draft';
import type {
  GmailApplyReply,
  GmailConfig,
  GmailEmailReply,
  GmailJobOption,
  GmailJobsReply,
  GmailMessage,
  GmailSuggestionView,
} from './messages';
import { actionApi } from './tabs';

/**
 * The background's side of Gmail suggestions. The Gmail page script reads the open email and
 * classifies it; an email that looks like a job email comes here, in memory only, to be matched
 * against saved jobs. Nothing about the email is stored: only a hash of its message id once the
 * user dismisses or answers the suggestion (`storage.local`, this browser, 90 days).
 */

const SCRIPT_ID = 'applicliq-gmail';
const MATCHES = ['https://mail.google.com/*'];

/** Hashes of message ids whose suggestion was dismissed or answered → when. Never synced. */
const HANDLED_KEY = 'gmail-handled';
const HANDLED_TTL = 90 * 24 * 60 * 60 * 1000;
/** Per Gmail tab: the suggestion behind its toolbar dot (session only). */
const TABS_KEY = 'gmail-tabs';
/** Per email hash: the job as it was before Yes, for Undo (session only). */
const UNDO_KEY = 'gmail-undo';

export function isGmailUrl(url: string | undefined): boolean {
  return !!url && url.startsWith('https://mail.google.com/');
}

/**
 * Registers the Gmail page script when the feature is on and mail.google.com access is granted;
 * unregisters it otherwise. Safe to call any time.
 */
export async function syncGmailScript(): Promise<void> {
  const scripting = browser.scripting;
  if (!scripting?.registerContentScripts) return;
  const settings = await repo.getSettings();
  const wanted =
    isFeatureEnabled(settings, 'gmailSuggestions') &&
    (await browser.permissions.contains({ origins: [GMAIL_ORIGIN] }).catch(() => false));
  const registered = await scripting
    .getRegisteredContentScripts({ ids: [SCRIPT_ID] })
    .catch(() => []);
  if (wanted && !registered.length) {
    await scripting
      .registerContentScripts([
        {
          id: SCRIPT_ID,
          matches: MATCHES,
          js: ['content-scripts/gmail.js'],
          runAt: 'document_idle',
        },
      ])
      .catch(() => {});
  } else if (!wanted && registered.length) {
    await scripting.unregisterContentScripts({ ids: [SCRIPT_ID] }).catch(() => {});
  }
  if (!wanted) await clearAllDots();
}

// --- Stores -------------------------------------------------------------------------------------

async function readArea<T>(area: 'local' | 'session', key: string): Promise<T> {
  const storage =
    area === 'session' ? (browser.storage.session ?? browser.storage.local) : browser.storage.local;
  const stored = await storage.get(key).catch(() => ({}));
  return ((stored as Record<string, unknown>)[key] as T | undefined) ?? ({} as T);
}

async function writeArea(area: 'local' | 'session', key: string, value: unknown): Promise<void> {
  const storage =
    area === 'session' ? (browser.storage.session ?? browser.storage.local) : browser.storage.local;
  await storage.set({ [key]: value }).catch(() => {});
}

const isHash = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{32}$/.test(value);

async function handled(): Promise<Record<string, number>> {
  const all = await readArea<Record<string, number>>('local', HANDLED_KEY);
  const cutoff = Date.now() - HANDLED_TTL;
  return Object.fromEntries(
    Object.entries(all).filter(([, at]) => typeof at === 'number' && at > cutoff),
  );
}

async function markHandled(hash: string, on: boolean): Promise<void> {
  const all = await handled(); // also drops entries older than 90 days
  if (on) all[hash] = Date.now();
  else delete all[hash];
  await writeArea('local', HANDLED_KEY, all);
}

/** Drops hashes older than 90 days (at start-up; every write does it too). */
export async function purgeGmailHandled(): Promise<void> {
  const all = await readArea<Record<string, number>>('local', HANDLED_KEY);
  if (!Object.keys(all).length) return;
  await writeArea('local', HANDLED_KEY, await handled());
}

// --- Toolbar dot ("Only show a dot on the toolbar icon") ----------------------------------------

async function setDot(tabId: number, suggestion: GmailSuggestionView | undefined): Promise<void> {
  const tabs = await readArea<Record<string, GmailSuggestionView>>('session', TABS_KEY);
  if (suggestion) tabs[tabId] = suggestion;
  else if (!(tabId in tabs)) return;
  else delete tabs[tabId];
  await writeArea('session', TABS_KEY, tabs);
  if (suggestion) {
    await actionApi.setBadgeText({ tabId, text: '•' }).catch(() => {});
    await actionApi
      .setTitle({ tabId, title: 'AppliCliq: a suggestion for this email. Click to see it.' })
      .catch(() => {});
  } else {
    await clearDraftBadge(tabId);
    await actionApi.setTitle({ tabId, title: null as unknown as string }).catch(() => {});
  }
}

async function clearAllDots(): Promise<void> {
  const tabs = await readArea<Record<string, GmailSuggestionView>>('session', TABS_KEY);
  for (const id of Object.keys(tabs)) await setDot(Number(id), undefined);
}

/** The suggestion waiting behind a tab's dot (the popup shows it). */
export async function tabSuggestion(tabId: number): Promise<GmailSuggestionView | undefined> {
  return (await readArea<Record<string, GmailSuggestionView>>('session', TABS_KEY))[tabId];
}

export async function forgetGmailTab(tabId: number): Promise<void> {
  const tabs = await readArea<Record<string, GmailSuggestionView>>('session', TABS_KEY);
  if (!(tabId in tabs)) return;
  delete tabs[tabId];
  await writeArea('session', TABS_KEY, tabs);
}

// --- Views --------------------------------------------------------------------------------------

const jobName = (job: Pick<Job, 'company' | 'title'>) =>
  [job.company, job.title].filter(Boolean).join(' · ');

const label = (settings: Settings, status: JobStatus) =>
  statusLabel(settings, status, STATUS_LABELS[status]);

function option(job: Job, settings: Settings): GmailJobOption {
  return {
    jobId: job.id,
    jobName: jobName(job),
    status: job.status,
    statusLabel: label(settings, job.status),
  };
}

const CATEGORIES: readonly EmailCategory[] = [
  'rejected',
  'interview',
  'assessment',
  'offer',
  'received',
];

function config(settings: Settings): GmailConfig {
  return {
    enabled: isFeatureEnabled(settings, 'gmailSuggestions'),
    sensitivity: settings.gmail.sensitivity,
    categories: CATEGORIES.filter((c) => settings.gmail[c]),
  };
}

// --- Messages -----------------------------------------------------------------------------------

type Sender = { tab?: { id?: number; url?: string }; url?: string };

/**
 * Handles Gmail suggestions' messages. Returns the reply (a promise), or undefined for messages
 * that aren't Gmail's.
 */
export function handleGmailMessage(
  message: GmailMessage,
  sender: Sender,
  onChange: () => void,
): Promise<unknown> | undefined {
  const fromGmail = isGmailUrl(sender.tab?.url ?? sender.url);
  const gmailTab = fromGmail ? sender.tab?.id : undefined;

  switch (message.type) {
    case 'applicliq:gmail-config':
      return repo.getSettings().then(config);

    case 'applicliq:gmail-email':
      return (async (): Promise<GmailEmailReply> => {
        if (!fromGmail) return { action: 'none' };
        const settings = await repo.getSettings();
        if (!isFeatureEnabled(settings, 'gmailSuggestions')) return { action: 'off' };
        const { hash, email, classification } = message;
        const clear = async () => {
          if (gmailTab !== undefined) await setDot(gmailTab, undefined);
          return { action: 'none' } as const;
        };
        if (!isHash(hash) || !email || !classification) return clear();
        if (hash in (await handled())) return clear();
        const jobs = await repo.getJobs();
        const now = Date.now();
        const found = suggestFromEmail(email, classification, jobs, settings, { now });
        if (!found) return clear();
        const byId = new Map(jobs.map((j) => [j.id, j]));
        const emailAt =
          typeof message.emailAt === 'number' && message.emailAt <= now ? message.emailAt : now;
        const view: GmailSuggestionView = {
          hash,
          category: found.category,
          job: option(byId.get(found.jobId)!, settings),
          status: found.status,
          statusLabel: label(settings, found.status),
          alternatives: found.alternatives.map((a) => option(byId.get(a.jobId)!, settings)),
          ...(found.dateField ? { dateField: found.dateField } : {}),
          emailAt,
          statuses: JOB_STATUSES.map((value) => ({ value, label: label(settings, value) })),
        };
        if (settings.gmail.display === 'dot') {
          if (gmailTab !== undefined) await setDot(gmailTab, view);
          return { action: 'dot' };
        }
        if (gmailTab !== undefined) await setDot(gmailTab, undefined);
        return { action: 'banner', suggestion: view };
      })();

    case 'applicliq:gmail-apply':
      return (async (): Promise<GmailApplyReply> => {
        const { hash, jobId, status, emailAt } = message;
        if (!isHash(hash) || typeof jobId !== 'string' || !JOB_STATUSES.includes(status)) {
          return { ok: false };
        }
        const settings = await repo.getSettings();
        if (!isFeatureEnabled(settings, 'gmailSuggestions')) return { ok: false };
        const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
        try {
          const { before, after } = await repo.updateJobFromEmail(jobId, {
            status,
            emailAt: time(emailAt) ?? Date.now(),
            interviewAt: time(message.interviewAt),
            followUpAt: time(message.followUpAt),
          });
          const undo = await readArea<Record<string, Job>>('session', UNDO_KEY);
          undo[hash] = before;
          await writeArea('session', UNDO_KEY, undo);
          await markHandled(hash, true);
          const tabId = gmailTab ?? message.tabId;
          if (typeof tabId === 'number') await setDot(tabId, undefined);
          onChange();
          return { ok: true, jobName: jobName(after), statusLabel: label(settings, after.status) };
        } catch {
          return { ok: false };
        }
      })();

    case 'applicliq:gmail-undo':
      return (async () => {
        if (!isHash(message.hash)) return { ok: false };
        const undo = await readArea<Record<string, Job>>('session', UNDO_KEY);
        const before = undo[message.hash];
        if (!before) return { ok: false };
        await repo.revertJob(before);
        delete undo[message.hash];
        await writeArea('session', UNDO_KEY, undo);
        await markHandled(message.hash, false);
        onChange();
        return { ok: true };
      })();

    case 'applicliq:gmail-dismiss':
      return (async () => {
        if (!isHash(message.hash)) return;
        await markHandled(message.hash, true);
        const tabId = gmailTab ?? message.tabId;
        if (typeof tabId === 'number') await setDot(tabId, undefined);
      })();

    case 'applicliq:gmail-jobs':
      return (async (): Promise<GmailJobsReply> => {
        const settings = await repo.getSettings();
        if (!isFeatureEnabled(settings, 'gmailSuggestions')) return { jobs: [] };
        const words = String(message.query ?? '')
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 8);
        const jobs = (await repo.getJobs())
          .filter((j) => {
            const text = `${j.company} ${j.title}`.toLowerCase();
            return words.every((w) => text.includes(w));
          })
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .slice(0, 8);
        return { jobs: jobs.map((j) => option(j, settings)) };
      })();

    case 'applicliq:gmail-closed':
      return (async () => {
        if (gmailTab !== undefined) await setDot(gmailTab, undefined);
      })();

    default:
      return undefined;
  }
}
