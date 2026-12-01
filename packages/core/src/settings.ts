import {
  DEFAULT_FEATURES,
  DEVICE_FEATURE_IDS,
  FEATURE_IDS,
  type FeatureId,
  type FeatureSettings,
} from './features';
import { canonical } from './merge';
import { DEFAULT_FOLLOW_UP_TEMPLATES, type FollowUpTemplate } from './smart/templates';
import { APPLIED_STATUSES } from './stats';
import { JOB_STATUSES, type JobStatus, type SalaryPeriod } from './types';

/**
 * App preferences. One typed object, split in storage:
 *
 * - **Synced** keys go to Drive with the jobs (`settings` in `career-pocket.json`) and merge by
 *   last write wins on `updatedAt`, as a whole.
 * - **Device** keys ({@link DEVICE_KEYS}) stay in this browser: notifications and the page badge
 *   depend on the browser's permissions and on where the user is.
 *
 * Every value read from storage, Drive or an import goes through {@link sanitizeSettings}, so the
 * rest of the app can trust the shape.
 */

/** Bump when a stored value changes meaning. Newer settings from Drive are never overwritten. */
export const SETTINGS_VERSION = 1;

export type Theme = 'system' | 'light' | 'dark';
export const WEEK_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
/** A day of the week; index in `WEEK_DAYS` = `Date.getDay()`. */
export type WeekDay = (typeof WEEK_DAYS)[number];
export type WeekStartDay = 'sat' | 'sun' | 'mon';
export type ToolbarBadgeMode = 'today' | 'goal' | 'off';
/** Where the toolbar button opens AppliCliq: its popup or the browser's sidebar. */
export type OpenInMode = 'popup' | 'sidebar';
export type BadgePosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
export type Density = 'comfortable' | 'compact';
export type DashboardViewSetting = 'list' | 'board' | 'stats';
export type DateFormat = 'system' | 'dmy' | 'mdy' | 'ymd';
/** `HH:MM`, 24-hour, local time. */
export type TimeOfDay = string;
export type QuietHours = { start: TimeOfDay; end: TimeOfDay };

export const ACCENT_COLORS = ['indigo', 'blue', 'teal', 'green', 'amber', 'rose'] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

export const TAG_COLORS = [
  'gray',
  'red',
  'orange',
  'amber',
  'green',
  'teal',
  'blue',
  'violet',
  'pink',
] as const;
export type TagColor = (typeof TAG_COLORS)[number];
export type TagSetting = { name: string; color: TagColor };

/** `null` turns a target off. */
export type Goals = { daily: number | null; weekly: number | null; monthly: number | null };

export type Settings = {
  version: number;
  /** Last change to a synced key; decides merges. 0 = never changed (defaults). */
  updatedAt: number;
  goals: Goals & {
    weekStartsOn: WeekStartDay;
    /** A job counts toward the goals from the first time it reaches one of these statuses. */
    countStatuses: JobStatus[];
  };
  automation: {
    /** `applied` jobs untouched this many days become `ghosted`; null = off. */
    ghostedAfterDays: number | null;
    defaultSaveStatus: JobStatus;
    saveDescriptionSnapshot: boolean;
    /** Strip tracking parameters from saved URLs. */
    cleanUrls: boolean;
  };
  notifications: {
    followUpReminders: boolean;
    /** Minutes before an interview to notify; null = no interview reminders. */
    interviewReminderOffset: number | null;
    /** Nudge at this time when today's goal isn't met yet; null = off. */
    dailyGoalReminder: TimeOfDay | null;
    /** No notifications in this window (it may cross midnight); null = off. */
    quietHours: QuietHours | null;
  };
  jobPages: {
    showBadge: boolean;
    badgePosition: BadgePosition;
    /** Hostnames (no `www.`) where the page badge is never shown. */
    sitesWithBadgeOff: string[];
    duplicateWarning: boolean;
    toolbarBadge: ToolbarBadgeMode;
    /** What the toolbar button opens (extension only; the sidebar where the browser has one). */
    openIn: OpenInMode;
  };
  appearance: {
    theme: Theme;
    accentColor: AccentColor;
    /** Always reduce motion; `prefers-reduced-motion` is followed either way. */
    reduceMotion: boolean;
    defaultDashboardView: DashboardViewSetting;
    density: Density;
  };
  regional: {
    /** ISO 4217 code used as the default for new salaries; '' = none. */
    currency: string;
    salaryPeriod: SalaryPeriod;
    dateFormat: DateFormat;
  };
  labels: {
    /** Display names; the stored status keys never change. */
    statusLabels: Partial<Record<JobStatus, string>>;
    /** Left out of pickers and the board (jobs already in them still show). */
    hiddenStatuses: JobStatus[];
    tags: TagSetting[];
    resumeVersions: string[];
  };
  sync: { syncIntervalMinutes: number };
  /** Smart helpers (feature `smartHelpers`): its sub-switches and their options. */
  helpers: {
    /** "Heads up" notes on job pages: old posting, possibly closed, no salary, applied before. */
    redFlags: boolean;
    /** A posting older than this many days gets a note. */
    oldPostingDays: number;
    /** "You applied to this company before" looks back this many days. */
    appliedBeforeDays: number;
    /** Spot the same job saved from two sites. */
    duplicates: boolean;
    /** Pairs of job ids the user said are not duplicates (`idA|idB`, sorted). */
    notDuplicatePairs: string[];
    /** Follow-up templates and the "Needs follow-up" list. */
    followUps: boolean;
    /** Jobs `applied` this many days with no follow-up reminder are listed as needing one. */
    followUpAfterDays: number;
    followUpTemplates: FollowUpTemplate[];
    /** Fills `{myName}` in templates. */
    myName: string;
    /** Offer details and the side-by-side comparison. */
    offers: boolean;
  };
  /** Insights (feature `insights`). The weekly recap is a notification, so it's per device. */
  insights: {
    weeklyRecap: boolean;
    weeklyRecapDay: WeekDay;
    weeklyRecapTime: TimeOfDay;
  };
  /** Resumes and Resume match (feature `resumeMatch`). */
  resumes: {
    /**
     * Sync resume text to Google Drive. `null` = not chosen: on when encrypted sync is on, off
     * otherwise (see `resumeSyncEnabled`).
     */
    sync: boolean | null;
    /** The resume Resume match uses when a job has none linked; '' = none. */
    defaultResumeId: string;
    /** Skills never flagged as missing (lowercase matching), e.g. "communication". */
    ignoredSkills: string[];
  };
  /** Autofill (feature `autofill`). The profile itself is in the `autofill` table. */
  autofill: {
    /** Sync the profile and saved answers to Google Drive (off: they stay in this browser). */
    syncProfile: boolean;
    /** A floating "Autofill with AppliCliq" button on supported sites (needs their access). */
    showButton: boolean;
    /** Fill straight away, without the preview. */
    skipPreview: boolean;
    /** Offer "Save this answer for next time?" for questions Autofill couldn't fill. */
    offerToSaveAnswers: boolean;
    /** On a confirmation page, mark the job applied without asking. */
    markAppliedAutomatically: boolean;
    /** Without access to see the confirmation page, mark the job applied when "Fill" is clicked. */
    markAppliedOnFill: boolean;
    /** Voluntary EEO questions: leave them empty, or answer "Decline to self-identify". */
    eeo: EeoChoice;
  };
  /**
   * Gmail suggestions (feature `gmailSuggestions`): which kinds of email to suggest a status
   * change for, how sure it must be, and how to show it.
   */
  gmail: {
    rejected: boolean;
    interview: boolean;
    assessment: boolean;
    offer: boolean;
    /** "We received your application": suggests Applied for a job still at Saved. */
    received: boolean;
    sensitivity: GmailSensitivity;
    /** A banner above the open email, or only a dot on the toolbar icon (the popup shows it). */
    display: GmailDisplay;
  };
  /** Feature switches (see `features.ts`); device-scoped ones are in `DEVICE_KEYS`. */
  features: FeatureSettings;
};

/** Strict asks for clearer emails and closer job matches before suggesting anything. */
export type GmailSensitivity = 'normal' | 'strict';
export type GmailDisplay = 'banner' | 'dot';

/** What Autofill does with voluntary EEO questions. The user's own answers are never stored. */
export type EeoChoice = 'skip' | 'decline';

export type SettingsSection = Exclude<keyof Settings, 'version' | 'updatedAt'>;
export type SettingsPatch = { [K in SettingsSection]?: Partial<Settings[K]> };

export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  'goals',
  'automation',
  'notifications',
  'jobPages',
  'appearance',
  'regional',
  'labels',
  'sync',
  'helpers',
  'insights',
  'resumes',
  'autofill',
  'gmail',
  'features',
];

export const SYNC_INTERVALS = [5, 15, 30, 60] as const;
export const INTERVIEW_REMINDER_OFFSETS = [0, 15, 60, 120, 1440] as const;

export const DEFAULT_SETTINGS: Settings = {
  version: SETTINGS_VERSION,
  updatedAt: 0,
  goals: {
    daily: 2,
    weekly: 10,
    monthly: 40,
    weekStartsOn: 'mon',
    countStatuses: [...APPLIED_STATUSES],
  },
  automation: {
    ghostedAfterDays: 21,
    defaultSaveStatus: 'saved',
    saveDescriptionSnapshot: true,
    cleanUrls: true,
  },
  notifications: {
    followUpReminders: true,
    interviewReminderOffset: 60,
    dailyGoalReminder: null,
    quietHours: null,
  },
  jobPages: {
    showBadge: false,
    badgePosition: 'bottom-right',
    sitesWithBadgeOff: [],
    duplicateWarning: true,
    toolbarBadge: 'goal',
    openIn: 'popup',
  },
  appearance: {
    theme: 'system',
    accentColor: 'indigo',
    reduceMotion: false,
    defaultDashboardView: 'list',
    density: 'comfortable',
  },
  regional: { currency: '', salaryPeriod: 'year', dateFormat: 'system' },
  labels: { statusLabels: {}, hiddenStatuses: [], tags: [], resumeVersions: [] },
  sync: { syncIntervalMinutes: 15 },
  helpers: {
    redFlags: true,
    oldPostingDays: 30,
    appliedBeforeDays: 90,
    duplicates: true,
    notDuplicatePairs: [],
    followUps: true,
    followUpAfterDays: 7,
    followUpTemplates: structuredClone(DEFAULT_FOLLOW_UP_TEMPLATES) as FollowUpTemplate[],
    myName: '',
    offers: true,
  },
  insights: { weeklyRecap: true, weeklyRecapDay: 'sun', weeklyRecapTime: '20:00' },
  resumes: { sync: null, defaultResumeId: '', ignoredSkills: [] },
  autofill: {
    syncProfile: false,
    showButton: false,
    skipPreview: false,
    offerToSaveAnswers: true,
    markAppliedAutomatically: false,
    markAppliedOnFill: false,
    eeo: 'skip',
  },
  gmail: {
    rejected: true,
    interview: true,
    assessment: true,
    offer: true,
    received: true,
    sensitivity: 'normal',
    display: 'banner',
  },
  features: { ...DEFAULT_FEATURES },
};

/** Keys kept on this device only; everything else syncs through Drive. */
export const DEVICE_KEYS: { readonly [K in SettingsSection]?: readonly (keyof Settings[K])[] } = {
  notifications: [
    'followUpReminders',
    'interviewReminderOffset',
    'dailyGoalReminder',
    'quietHours',
  ],
  jobPages: ['showBadge', 'badgePosition', 'sitesWithBadgeOff', 'openIn'],
  insights: ['weeklyRecap', 'weeklyRecapDay', 'weeklyRecapTime'],
  // The button needs host access, which is granted per browser.
  autofill: ['showButton'],
  features: DEVICE_FEATURE_IDS,
};

export function isDeviceKey<K extends SettingsSection>(
  section: K,
  key: keyof Settings[K],
): boolean {
  return (DEVICE_KEYS[section] as readonly PropertyKey[] | undefined)?.includes(key) ?? false;
}

// ---------------------------------------------------------------------------------------------
// Validation. Each check returns the clean value, or undefined when the input is unusable.

type Check<T> = (value: unknown) => T | undefined;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const bool: Check<boolean> = (v) => (typeof v === 'boolean' ? v : undefined);

const oneOf =
  <T extends string>(list: readonly T[]): Check<T> =>
  (v) =>
    list.includes(v as T) ? (v as T) : undefined;

const int =
  (min: number, max: number): Check<number> =>
  (v) =>
    typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : undefined;

/** `null` is off; so is 0, which is how older versions stored "off". Decimals round down. */
const countOrOff =
  (max: number): Check<number | null> =>
  (v) => {
    if (v === null) return null;
    if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
    const n = Math.floor(v);
    return n === 0 ? null : int(1, max)(n);
  };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const time: Check<TimeOfDay> = (v) => (typeof v === 'string' && TIME.test(v) ? v : undefined);
const timeOrOff: Check<TimeOfDay | null> = (v) => (v === null ? null : time(v));

const status = oneOf(JOB_STATUSES);

const statusList =
  (minLength: number): Check<JobStatus[]> =>
  (v) => {
    if (!Array.isArray(v)) return undefined;
    // Kept in the canonical order so equal choices compare equal.
    const list = JOB_STATUSES.filter((s) => v.includes(s));
    return list.length >= minLength ? list : undefined;
  };

const text =
  (maxLength: number): Check<string> =>
  (v) =>
    typeof v === 'string' && v.trim().length <= maxLength ? v.trim() : undefined;

/** Unique (case-insensitive), trimmed, non-empty strings. */
const textList =
  (maxItems: number, maxLength: number, clean: (s: string) => string = (s) => s): Check<string[]> =>
  (v) => {
    if (!Array.isArray(v)) return undefined;
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of v) {
      if (typeof item !== 'string') continue;
      const value = clean(item.trim());
      if (!value || value.length > maxLength || seen.has(value.toLowerCase())) continue;
      seen.add(value.toLowerCase());
      out.push(value);
    }
    return out.slice(0, maxItems);
  };

/** `example.com` from `https://www.example.com/jobs` or `www.Example.com`. */
export function siteHost(input: string): string {
  const raw = input.trim().toLowerCase();
  let host: string;
  try {
    host = new URL(raw.includes('://') ? raw : `https://${raw}`).hostname;
  } catch {
    return '';
  }
  host = host.replace(/^www\./, '');
  return /^[a-z0-9.-]+\.[a-z0-9-]+$/.test(host) ? host : '';
}

const currency: Check<string> = (v) =>
  v === ''
    ? ''
    : typeof v === 'string' && /^[A-Za-z]{3}$/.test(v.trim())
      ? v.trim().toUpperCase()
      : undefined;

const quietHours: Check<QuietHours | null> = (v) => {
  if (v === null) return null;
  if (!isObject(v)) return undefined;
  const start = time(v.start);
  const end = time(v.end);
  return start && end && start !== end ? { start, end } : undefined;
};

const statusLabels: Check<Partial<Record<JobStatus, string>>> = (v) => {
  if (!isObject(v)) return undefined;
  const out: Partial<Record<JobStatus, string>> = {};
  for (const key of JOB_STATUSES) {
    const label = text(30)(v[key]);
    if (label) out[key] = label;
  }
  return out;
};

const tags: Check<TagSetting[]> = (v) => {
  if (!Array.isArray(v)) return undefined;
  const seen = new Set<string>();
  const out: TagSetting[] = [];
  for (const item of v) {
    if (!isObject(item)) continue;
    const name = text(40)(item.name);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ name, color: oneOf(TAG_COLORS)(item.color) ?? 'gray' });
  }
  return out.slice(0, 200);
};

const followUpTemplates: Check<FollowUpTemplate[]> = (v) => {
  if (!Array.isArray(v)) return undefined;
  const out: FollowUpTemplate[] = [];
  const ids = new Set<string>();
  for (const [index, item] of v.entries()) {
    if (!isObject(item)) continue;
    const name = text(60)(item.name);
    const subject = typeof item.subject === 'string' ? item.subject.slice(0, 200) : '';
    const body = typeof item.body === 'string' ? item.body.slice(0, 5000) : undefined;
    if (!name || body === undefined) continue;
    let id = text(60)(item.id) || `t${index}`;
    while (ids.has(id)) id = `${id}-${index}`;
    ids.add(id);
    out.push({ id, name, subject: subject.trim(), body });
  }
  return out.slice(0, 30);
};

/** Every field's check. Also used by the settings page to validate input before saving. */
export const SETTINGS_SCHEMA: {
  [K in SettingsSection]: { [F in keyof Settings[K]]-?: Check<Settings[K][F]> };
} = {
  goals: {
    daily: countOrOff(100),
    weekly: countOrOff(500),
    monthly: countOrOff(2000),
    weekStartsOn: oneOf(['sat', 'sun', 'mon']),
    countStatuses: statusList(1),
  },
  automation: {
    ghostedAfterDays: countOrOff(365),
    defaultSaveStatus: status,
    saveDescriptionSnapshot: bool,
    cleanUrls: bool,
  },
  notifications: {
    followUpReminders: bool,
    interviewReminderOffset: (v) => (v === null ? null : int(0, 7 * 24 * 60)(v)),
    dailyGoalReminder: timeOrOff,
    quietHours,
  },
  jobPages: {
    showBadge: bool,
    badgePosition: oneOf(['bottom-right', 'bottom-left', 'top-right', 'top-left']),
    sitesWithBadgeOff: textList(500, 253, siteHost),
    duplicateWarning: bool,
    toolbarBadge: oneOf(['today', 'goal', 'off']),
    openIn: oneOf(['popup', 'sidebar']),
  },
  appearance: {
    theme: oneOf(['system', 'light', 'dark']),
    accentColor: oneOf(ACCENT_COLORS),
    reduceMotion: bool,
    defaultDashboardView: oneOf(['list', 'board', 'stats']),
    density: oneOf(['comfortable', 'compact']),
  },
  regional: {
    currency,
    salaryPeriod: oneOf(['hour', 'month', 'year']),
    dateFormat: oneOf(['system', 'dmy', 'mdy', 'ymd']),
  },
  labels: {
    statusLabels,
    hiddenStatuses: statusList(0),
    tags,
    resumeVersions: textList(100, 60),
  },
  sync: { syncIntervalMinutes: int(5, 24 * 60) },
  helpers: {
    redFlags: bool,
    oldPostingDays: int(1, 365),
    appliedBeforeDays: int(1, 3650),
    duplicates: bool,
    notDuplicatePairs: textList(5000, 200),
    followUps: bool,
    followUpAfterDays: int(1, 90),
    followUpTemplates,
    myName: text(80),
    offers: bool,
  },
  insights: {
    weeklyRecap: bool,
    weeklyRecapDay: oneOf(WEEK_DAYS),
    weeklyRecapTime: time,
  },
  resumes: {
    sync: (v) => (v === null ? null : bool(v)),
    defaultResumeId: text(100),
    ignoredSkills: textList(500, 80),
  },
  autofill: {
    syncProfile: bool,
    showButton: bool,
    skipPreview: bool,
    offerToSaveAnswers: bool,
    markAppliedAutomatically: bool,
    markAppliedOnFill: bool,
    eeo: oneOf(['skip', 'decline']),
  },
  gmail: {
    rejected: bool,
    interview: bool,
    assessment: bool,
    offer: bool,
    received: bool,
    sensitivity: oneOf(['normal', 'strict']),
    display: oneOf(['banner', 'dot']),
  },
  features: Object.fromEntries(FEATURE_IDS.map((id) => [id, bool])) as Record<
    FeatureId,
    Check<boolean>
  >,
};

/**
 * Checks one value against the schema. Returns the clean value, or undefined if it's invalid.
 * Note `null` is a valid answer for keys that can be turned off.
 */
export function checkSetting<K extends SettingsSection, F extends keyof Settings[K]>(
  section: K,
  key: F,
  value: unknown,
): Settings[K][F] | undefined {
  const check = SETTINGS_SCHEMA[section][key] as Check<Settings[K][F]>;
  return check(value);
}

/** The pre-settings-page shape: top-level `ghostedAfterDays` and `theme`, 0 meaning off. */
function upgradeLegacy(raw: Record<string, unknown>): Record<string, unknown> {
  if (raw.version !== undefined) return raw;
  const goals = isObject(raw.goals) ? { ...raw.goals } : {};
  if (goals.weekly === undefined && goals.applicationsPerWeek !== undefined) {
    goals.weekly = goals.applicationsPerWeek;
  }
  return {
    ...raw,
    goals,
    automation: { ghostedAfterDays: raw.ghostedAfterDays, ...(raw.automation as object) },
    appearance: { theme: raw.theme, ...(raw.appearance as object) },
  };
}

/**
 * A complete, valid `Settings` from untrusted input: anything missing or invalid falls back to
 * `fallback` (the defaults, or the current settings when applying a patch). Reads the old shape.
 */
export function sanitizeSettings(input: unknown, fallback: Settings = DEFAULT_SETTINGS): Settings {
  const raw = isObject(input) ? upgradeLegacy(input) : {};
  const out = {
    version: SETTINGS_VERSION,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) && raw.updatedAt >= 0
        ? raw.updatedAt
        : fallback.updatedAt,
  } as Settings;
  for (const section of SETTINGS_SECTIONS) {
    const given = isObject(raw[section]) ? raw[section] : {};
    const schema = SETTINGS_SCHEMA[section] as Record<string, Check<unknown>>;
    const base = fallback[section] as Record<string, unknown>;
    const clean: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(schema)) {
      const value = key in given ? check(given[key]) : undefined;
      clean[key] = value === undefined ? structuredClone(base[key]) : value;
    }
    (out as Record<string, unknown>)[section] = clean;
  }
  // Resume match was listed as a planned feature (always off, hidden) before it was built, and
  // settings saved then hold its default `false`. Settings without a `resumes` section come from
  // those versions, where that value was never the user's choice: use the current default.
  if (isObject(input) && !isObject(raw.resumes) && isObject(raw.features)) {
    out.features.resumeMatch = DEFAULT_FEATURES.resumeMatch;
  }
  return out;
}

/** Applies a patch; invalid values in it are ignored. Doesn't touch `updatedAt`. */
export function applySettingsPatch(current: Settings, patch: SettingsPatch): Settings {
  const merged: Record<string, unknown> = { ...current };
  for (const section of SETTINGS_SECTIONS) {
    const change = patch[section];
    if (isObject(change)) merged[section] = { ...current[section], ...change };
  }
  return sanitizeSettings(merged, current);
}

// ---------------------------------------------------------------------------------------------
// Synced vs device parts

/** What goes to Drive: every key except the device ones, plus `version` and `updatedAt`. */
export type SyncedSettings = { version: number; updatedAt: number } & {
  [K in SettingsSection]?: Partial<Settings[K]>;
};

/** What stays local: only the device keys. */
export type DeviceSettings = { [K in SettingsSection]?: Partial<Settings[K]> };

export function splitSettings(settings: Settings): {
  synced: SyncedSettings;
  device: DeviceSettings;
} {
  const synced: SyncedSettings = { version: settings.version, updatedAt: settings.updatedAt };
  const device: DeviceSettings = {};
  for (const section of SETTINGS_SECTIONS) {
    const values = settings[section] as Record<string, unknown>;
    for (const [key, value] of Object.entries(values)) {
      const target = (isDeviceKey(section, key as never) ? device : synced) as Record<
        string,
        Record<string, unknown>
      >;
      (target[section] ??= {})[key] = value;
    }
  }
  return { synced, device };
}

/** Drops device keys from a stored or downloaded synced part (older rows may contain them). */
function withoutDeviceKeys(value: Record<string, unknown>): Record<string, unknown> {
  const out = { ...value };
  for (const [section, keys] of Object.entries(DEVICE_KEYS)) {
    if (!isObject(out[section])) continue;
    const copy = { ...out[section] };
    for (const key of keys as readonly string[]) delete copy[key];
    out[section] = copy;
  }
  return out;
}

/** Full settings from the synced and device parts (each untrusted, either may be missing). */
export function combineSettings(synced: unknown, device: unknown): Settings {
  const shared = isObject(synced) ? withoutDeviceKeys(upgradeLegacy(synced)) : {};
  const local = isObject(device) ? device : {};
  const merged: Record<string, unknown> = { ...shared };
  for (const [section, keys] of Object.entries(DEVICE_KEYS)) {
    const given = isObject(local[section]) ? local[section] : {};
    const picked: Record<string, unknown> = {};
    for (const key of keys as readonly string[]) if (key in given) picked[key] = given[key];
    merged[section] = { ...(isObject(shared[section]) ? shared[section] : {}), ...picked };
  }
  return sanitizeSettings(merged);
}

/** The synced part of untrusted settings (from Drive or an import), cleaned. */
export function sanitizeSyncedSettings(value: unknown): SyncedSettings {
  return splitSettings(combineSettings(value, undefined)).synced;
}

/** Whether a downloaded settings object was written by a newer app version. */
export function isNewerSettings(value: unknown): boolean {
  return isObject(value) && typeof value.version === 'number' && value.version > SETTINGS_VERSION;
}

/**
 * Last write wins on `updatedAt`; equal timestamps with different content are ordered by
 * content, so every device picks the same winner (as for jobs).
 */
export function mergeSyncedSettings(a: SyncedSettings, b: SyncedSettings): SyncedSettings {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  return canonical(a) >= canonical(b) ? a : b;
}

/** Whether two synced parts hold the same values, ignoring `updatedAt`. */
export function sameSyncedValues(a: SyncedSettings, b: SyncedSettings): boolean {
  return canonical({ ...a, updatedAt: 0 }) === canonical({ ...b, updatedAt: 0 });
}

// ---------------------------------------------------------------------------------------------
// Helpers for the apps

export const WEEK_START_INDEX: Record<WeekStartDay, 0 | 1 | 6> = { sun: 0, mon: 1, sat: 6 };

/** Display name of a status: the user's label, or `fallback` (the built-in one). */
export function statusLabel(settings: Settings, status: JobStatus, fallback: string): string {
  return settings.labels.statusLabels[status] || fallback;
}

/** Statuses to offer in pickers and board columns; `keep` stays even if hidden (current value). */
export function visibleStatuses(settings: Settings, keep?: JobStatus): JobStatus[] {
  const hidden = settings.labels.hiddenStatuses;
  return JOB_STATUSES.filter((s) => s === keep || !hidden.includes(s));
}

export function tagColor(settings: Settings, tag: string): TagColor {
  const name = tag.toLowerCase();
  return settings.labels.tags.find((t) => t.name.toLowerCase() === name)?.color ?? 'gray';
}

/** Whether the page badge may show on this URL (badge on, site not turned off). */
export function pageBadgeAllowed(settings: Settings, url: string): boolean {
  if (!settings.jobPages.showBadge) return false;
  const host = siteHost(url);
  return !settings.jobPages.sitesWithBadgeOff.some(
    (site) => host === site || host.endsWith(`.${site}`),
  );
}
