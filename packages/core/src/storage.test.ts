import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Dexie } from 'dexie';
import { AppliCliqDB, createJobRepository } from './storage';
import { DEFAULT_SETTINGS } from './settings';
import { type Job, type JobRecord, TOMBSTONE_TTL_MS } from './types';

let db: AppliCliqDB;
let clock: number;
const repo = () => createJobRepository(db, () => clock);
const input = (extra: Partial<Job> = {}) => ({
  url: 'https://jobs.test/1',
  title: 'Dev',
  company: 'Acme',
  ...extra,
});

beforeEach(() => {
  clock = 1_000;
  db = new AppliCliqDB(`test-${crypto.randomUUID()}`);
});

afterEach(async () => {
  await db.delete();
});

describe('addJob / getJob', () => {
  it('creates a saved job with an initial history entry', async () => {
    const job = await repo().addJob(input());
    expect(job).toMatchObject({ status: 'saved', createdAt: 1_000, updatedAt: 1_000 });
    expect(job.history).toEqual([{ status: 'saved', at: 1_000 }]);
    expect(await repo().getJob(job.id)).toEqual(job);
  });

  it('honours an initial status', async () => {
    const job = await repo().addJob(input({ status: 'applied' }));
    expect(job.history).toEqual([{ status: 'applied', at: 1_000 }]);
  });

  it('stores the normalized URL and a trimmed company', async () => {
    const job = await repo().addJob(
      input({ url: 'https://jobs.test/1/?utm_source=x#apply', company: '  Acme  ' }),
    );
    expect(job.url).toBe('https://jobs.test/1');
    expect(job.company).toBe('Acme');
  });
});

describe('updateJob', () => {
  it('appends to history only when the status changes', async () => {
    const job = await repo().addJob(input());
    clock = 2_000;
    await repo().updateJob(job.id, { status: 'applied' });
    clock = 3_000;
    await repo().updateJob(job.id, { status: 'applied', notes: 'sent cover letter' });
    clock = 4_000;
    const updated = await repo().updateJob(job.id, { status: 'interview' });
    expect(updated.history).toEqual([
      { status: 'saved', at: 1_000 },
      { status: 'applied', at: 2_000 },
      { status: 'interview', at: 4_000 },
    ]);
    expect(updated.notes).toBe('sent cover letter');
  });

  it('always bumps updatedAt, even for an empty patch', async () => {
    const job = await repo().addJob(input());
    clock = 2_000;
    expect((await repo().updateJob(job.id, {})).updatedAt).toBe(2_000);
  });

  it('bumps updatedAt past the previous value even if the clock went backwards', async () => {
    const job = await repo().addJob(input());
    clock = 500;
    expect((await repo().updateJob(job.id, { notes: 'x' })).updatedAt).toBe(1_001);
  });

  it('ignores protected fields smuggled into the patch', async () => {
    const job = await repo().addJob(input());
    clock = 2_000;
    const sneaky = { id: 'other', createdAt: 0, updatedAt: 0, deletedAt: 1, history: [] };
    const updated = await repo().updateJob(job.id, sneaky as never);
    expect(updated).toMatchObject({ id: job.id, createdAt: 1_000, updatedAt: 2_000 });
    expect(updated.history).toHaveLength(1);
    expect(updated.deletedAt).toBeUndefined();
  });

  it('normalizes an updated URL', async () => {
    const job = await repo().addJob(input());
    const updated = await repo().updateJob(job.id, { url: 'https://jobs.test/2#top' });
    expect(updated.url).toBe('https://jobs.test/2');
  });

  it('throws for a missing or deleted job', async () => {
    await expect(repo().updateJob('nope', {})).rejects.toThrow('Job not found');
    const job = await repo().addJob(input());
    await repo().deleteJob(job.id);
    await expect(repo().updateJob(job.id, { notes: 'x' })).rejects.toThrow('Job not found');
  });
});

describe('deleteJob', () => {
  it('leaves a tombstone with only id + deletedAt, hidden from every query', async () => {
    const job = await repo().addJob(input());
    clock = 5_000;
    expect(await repo().deleteJob(job.id)).toBe(true);
    expect(await repo().getAllRecords()).toEqual([{ id: job.id, deletedAt: 5_000 }]);
    expect(await repo().getJobs()).toEqual([]);
    expect(await repo().getJob(job.id)).toBeUndefined();
    expect(await repo().getJobByUrl(job.url)).toBeUndefined();
    expect(await repo().findSameCompany('Acme')).toEqual([]);
  });

  it('returns false and changes nothing for unknown or already-deleted jobs', async () => {
    expect(await repo().deleteJob('nope')).toBe(false);
    const job = await repo().addJob(input());
    await repo().deleteJob(job.id);
    clock = 9_000;
    expect(await repo().deleteJob(job.id)).toBe(false);
    expect(await repo().getAllRecords()).toEqual([{ id: job.id, deletedAt: 1_000 }]);
  });

  it('never dates the tombstone before the last edit', async () => {
    const job = await repo().addJob(input());
    clock = 500;
    await repo().deleteJob(job.id);
    expect(await repo().getAllRecords()).toEqual([{ id: job.id, deletedAt: 1_000 }]);
  });
});

describe('getJobs', () => {
  it('returns live jobs, most recently updated first', async () => {
    const a = await repo().addJob(input({ title: 'a' }));
    clock = 2_000;
    const b = await repo().addJob(input({ title: 'b' }));
    clock = 3_000;
    await repo().updateJob(a.id, { notes: 'touched' });
    const c = await repo().addJob(input({ title: 'c' }));
    await repo().deleteJob(c.id);
    expect((await repo().getJobs()).map((j) => j.id)).toEqual([a.id, b.id]);
  });
});

describe('getJobByUrl', () => {
  it('matches regardless of tracking params, hash, param order and trailing slash', async () => {
    const job = await repo().addJob(input({ url: 'https://jobs.test/view?id=7&team=web' }));
    const found = await repo().getJobByUrl(
      'https://JOBS.test/view/?team=web&utm_campaign=x&id=7&gclid=abc#details',
    );
    expect(found?.id).toBe(job.id);
  });

  it('keeps meaningful query params apart', async () => {
    await repo().addJob(input({ url: 'https://jobs.test/view?id=7' }));
    expect(await repo().getJobByUrl('https://jobs.test/view?id=8')).toBeUndefined();
  });

  it('returns undefined when nothing matches', async () => {
    expect(await repo().getJobByUrl('https://jobs.test/none')).toBeUndefined();
  });
});

describe('findSameCompany', () => {
  it('finds other live jobs at the company, case-insensitively, newest first', async () => {
    const a = await repo().addJob(input({ company: 'Acme' }));
    clock = 2_000;
    const b = await repo().addJob(input({ company: 'ACME' }));
    clock = 3_000;
    const c = await repo().addJob(input({ company: 'acme' }));
    await repo().addJob(input({ company: 'Acme Labs' }));
    const d = await repo().addJob(input({ company: 'Acme' }));
    await repo().deleteJob(d.id);

    const found = await repo().findSameCompany(' acme ', c.id);
    expect(found.map((j) => j.id)).toEqual([b.id, a.id]);
  });

  it('returns nothing for a blank company', async () => {
    await repo().addJob(input({ company: '' }));
    expect(await repo().findSameCompany('   ')).toEqual([]);
  });
});

describe('purgeOldTombstones', () => {
  it('deletes only tombstones at least 30 days old', async () => {
    const a = await repo().addJob(input());
    const b = await repo().addJob(input());
    const live = await repo().addJob(input());
    await repo().deleteJob(a.id);
    clock += 1;
    await repo().deleteJob(b.id);
    clock = 1_000 + TOMBSTONE_TTL_MS;
    expect(await repo().purgeOldTombstones()).toBe(1);
    expect((await repo().getAllRecords()).map((r) => r.id).sort()).toEqual([b.id, live.id].sort());
  });

  it('accepts a custom TTL', async () => {
    const a = await repo().addJob(input());
    await repo().deleteJob(a.id);
    clock += 10;
    expect(await repo().purgeOldTombstones(10)).toBe(1);
  });
});

describe('settings', () => {
  it('returns defaults before anything is saved', async () => {
    expect(await repo().getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('merges partial section updates and persists them', async () => {
    await repo().updateSettings({ appearance: { theme: 'dark' } });
    await repo().updateSettings({ automation: { ghostedAfterDays: 14 }, goals: { weekly: 3 } });
    const settings = await createJobRepository(db).getSettings();
    expect(settings.appearance.theme).toBe('dark');
    expect(settings.automation.ghostedAfterDays).toBe(14);
    expect(settings.goals).toMatchObject({ daily: 2, weekly: 3, monthly: 40 });
  });

  it('bumps updatedAt for synced keys only', async () => {
    clock = 5_000;
    const a = await repo().updateSettings({ jobPages: { badgePosition: 'top-left' } });
    expect(a.updatedAt).toBe(0);
    const b = await repo().updateSettings({ regional: { currency: 'eur' } });
    expect(b.regional.currency).toBe('EUR');
    expect(b.updatedAt).toBe(5_000);
    // Saving the same value again is not a change.
    expect((await repo().updateSettings({ regional: { currency: 'EUR' } })).updatedAt).toBe(5_000);
  });

  it('keeps device keys out of the synced part', async () => {
    await repo().updateSettings({
      jobPages: { showBadge: true, sitesWithBadgeOff: ['https://www.Example.com/x'] },
      notifications: { quietHours: { start: '22:00', end: '07:00' } },
    });
    const synced = await repo().getSyncedSettings();
    expect(synced.jobPages).toEqual({ duplicateWarning: true, toolbarBadge: 'goal' });
    expect(synced.notifications).toBeUndefined();
    const settings = await repo().getSettings();
    expect(settings.jobPages.sitesWithBadgeOff).toEqual(['example.com']);
    expect(settings.notifications.quietHours).toEqual({ start: '22:00', end: '07:00' });
  });

  it('resets one section to its defaults', async () => {
    await repo().updateSettings({ goals: { daily: 9 }, appearance: { density: 'compact' } });
    const settings = await repo().resetSettingsSection('goals');
    expect(settings.goals).toEqual(DEFAULT_SETTINGS.goals);
    expect(settings.appearance.density).toBe('compact');
  });

  it('merges incoming settings by updatedAt, keeping device keys', async () => {
    clock = 1_000;
    await repo().updateSettings({ goals: { daily: 3 }, jobPages: { badgePosition: 'top-left' } });
    const older = { version: 1, updatedAt: 500, goals: { daily: 7 } };
    expect((await repo().mergeSettingsIntoLocal(older)).changed).toBe(false);
    const newer = {
      version: 1,
      updatedAt: 2_000,
      goals: { daily: 7 },
      jobPages: { badgePosition: 'top-right' },
    };
    expect((await repo().mergeSettingsIntoLocal(newer)).changed).toBe(true);
    const settings = await repo().getSettings();
    expect(settings.goals.daily).toBe(7);
    // A device key in someone else's file never overrides this device's choice.
    expect(settings.jobPages.badgePosition).toBe('top-left');
    // Settings from a newer app version are left alone.
    await repo().mergeSettingsIntoLocal({ version: 99, updatedAt: 9_000, goals: { daily: 1 } });
    expect((await repo().getSettings()).goals.daily).toBe(7);
  });

  it('notifies watchers of changes', async () => {
    const seen: number[] = [];
    const stop = repo().watchSettings((s) => seen.push(s.sync.syncIntervalMinutes));
    await new Promise((r) => setTimeout(r, 20));
    await repo().updateSettings({ sync: { syncIntervalMinutes: 30 } });
    await new Promise((r) => setTimeout(r, 20));
    stop();
    expect(seen).toEqual([15, 30]);
  });
});

describe('settings migration', () => {
  it('reads the pre-settings-page shape, where 0 meant off', async () => {
    await db.settings.put({
      id: 'app',
      goals: { daily: 0, weekly: 5, monthly: 40 },
      ghostedAfterDays: 0,
      theme: 'dark',
    });
    const settings = await repo().getSettings();
    expect(settings.goals).toMatchObject({ daily: null, weekly: 5, monthly: 40 });
    expect(settings.automation.ghostedAfterDays).toBeNull();
    expect(settings.appearance.theme).toBe('dark');
    expect(settings.updatedAt).toBe(0);
  });

  it('reads the old weekly-only goal shape', async () => {
    await db.settings.put({ id: 'app', goals: { applicationsPerWeek: 7 } });
    expect((await repo().getSettings()).goals).toMatchObject({ daily: 2, weekly: 7, monthly: 40 });
  });

  it('ignores negative or non-numeric goals and rounds down', async () => {
    const settings = await repo().updateSettings({
      goals: { daily: -1, weekly: 4.7, monthly: Number.NaN },
    });
    expect(settings.goals).toMatchObject({ daily: 2, weekly: 4, monthly: 40 });
  });

  it('accepts null or 0 to turn a goal off', async () => {
    expect((await repo().updateSettings({ goals: { daily: 0 } })).goals.daily).toBeNull();
    expect((await repo().updateSettings({ goals: { weekly: null } })).goals.weekly).toBeNull();
  });
});

describe('renameTag', () => {
  it('renames a tag on every job and in the tag list, merging duplicates', async () => {
    const a = await repo().addJob(input({ tags: ['Remote', 'dream'] }));
    const b = await repo().addJob(input({ url: 'https://b.test', tags: ['remote', 'wfh'] }));
    await repo().updateSettings({ labels: { tags: [{ name: 'remote', color: 'green' }] } });
    clock += 10;
    expect(await repo().renameTag('REMOTE', 'wfh')).toBe(2);
    expect((await repo().getJob(a.id))!.tags).toEqual(['wfh', 'dream']);
    expect((await repo().getJob(b.id))!.tags).toEqual(['wfh']);
    expect((await repo().getSettings()).labels.tags).toEqual([{ name: 'wfh', color: 'green' }]);
  });
});

describe('cleanUrls', () => {
  it('keeps URLs as given when off, and still finds them by their clean form', async () => {
    await repo().updateSettings({ automation: { cleanUrls: false } });
    const job = await repo().addJob(input({ url: 'https://jobs.test/1?utm_source=x' }));
    expect(job.url).toBe('https://jobs.test/1?utm_source=x');
    expect((await repo().getJobByUrl('https://jobs.test/1'))?.id).toBe(job.id);
  });
});

describe('legacy database', () => {
  it('moves jobs and settings from the old database once, then deletes it', async () => {
    const oldName = `old-${crypto.randomUUID()}`;
    const old = new AppliCliqDB(oldName, { legacyName: undefined });
    const job = await createJobRepository(old, () => 1).addJob(input());
    await old.settings.put({ id: 'app', theme: 'dark' });
    old.close();

    const fresh = new AppliCliqDB(`new-${crypto.randomUUID()}`, { legacyName: oldName });
    const repo2 = createJobRepository(fresh);
    expect(await repo2.getJobs()).toEqual([job]);
    expect((await repo2.getSettings()).appearance.theme).toBe('dark');
    await new Promise((r) => setTimeout(r, 20));
    expect(await Dexie.exists(oldName)).toBe(false);
    await fresh.delete();
  });

  it('leaves a database that already has data alone', async () => {
    const oldName = `old-${crypto.randomUUID()}`;
    const old = new AppliCliqDB(oldName, { legacyName: undefined });
    await createJobRepository(old, () => 1).addJob(input());
    old.close();

    const name = `new-${crypto.randomUUID()}`;
    const first = new AppliCliqDB(name, { legacyName: undefined });
    const mine = await createJobRepository(first, () => 1).addJob(input({ url: 'https://b.test' }));
    first.close();
    const reopened = new AppliCliqDB(name, { legacyName: oldName });
    expect(await createJobRepository(reopened).getJobs()).toEqual([mine]);
    await reopened.delete();
  });
});

describe('local state and clearing', () => {
  it('remembers onboarding and clears everything local', async () => {
    expect(await repo().getLocalState()).toEqual({ onboardingDone: false });
    await repo().setLocalState({ onboardingDone: true });
    await repo().addJob(input());
    await repo().updateSettings({ goals: { daily: 5 } });
    expect(await repo().getLocalState()).toEqual({ onboardingDone: true });
    await repo().clearLocalData();
    expect(await repo().getAllRecords()).toEqual([]);
    expect(await repo().getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await repo().getLocalState()).toEqual({ onboardingDone: false });
  });
});

describe('exportJSON / importJSON', () => {
  it('round-trips every record, tombstones included, into another database', async () => {
    const kept = await repo().addJob(input({ tags: ['a'], salary: { min: 1, currency: 'EUR' } }));
    const gone = await repo().addJob(input());
    await repo().deleteJob(gone.id);
    const json = await repo().exportJSON();
    expect(JSON.parse(json)).toMatchObject({ schemaVersion: 2, updatedAt: 1_000 });

    const other = new AppliCliqDB(`test-${crypto.randomUUID()}`);
    try {
      const otherRepo = createJobRepository(other, () => clock);
      expect(await otherRepo.importJSON(json)).toEqual({
        imported: 2,
        skipped: 0,
        settingsApplied: false,
      });
      expect(await otherRepo.getJobs()).toEqual([kept]);
      expect(await otherRepo.getAllRecords()).toContainEqual({ id: gone.id, deletedAt: 1_000 });
    } finally {
      await other.delete();
    }
  });

  it('merges instead of overwriting: newer local edits survive, newer file versions win', async () => {
    const a = await repo().addJob(input({ title: 'a' }));
    const b = await repo().addJob(input({ title: 'b' }));
    const backup = await repo().exportJSON();

    clock = 2_000;
    await repo().updateJob(a.id, { title: 'a edited after backup' });
    const c = await repo().addJob(input({ title: 'c, only local' }));
    // A newer version of b, e.g. from another device's export.
    const file = JSON.parse(backup) as { records: JobRecord[] };
    file.records = file.records.map((r) =>
      r.id === b.id ? { ...r, title: 'b from file', updatedAt: 3_000 } : r,
    );

    await repo().importJSON(backup);
    await repo().importJSON(JSON.stringify(file));

    const titles = Object.fromEntries((await repo().getJobs()).map((j) => [j.id, j.title]));
    expect(titles).toEqual({
      [a.id]: 'a edited after backup',
      [b.id]: 'b from file',
      [c.id]: 'c, only local',
    });
  });

  it('applies deletions from the file', async () => {
    const a = await repo().addJob(input());
    const file = { version: 1, updatedAt: 2_000, records: [{ id: a.id, deletedAt: 2_000 }] };
    await repo().importJSON(JSON.stringify(file));
    expect(await repo().getJobs()).toEqual([]);
  });

  it('skips malformed records and reports them', async () => {
    const good = {
      id: 'g',
      url: 'https://jobs.test/g',
      title: 't',
      company: 'c',
      status: 'saved',
      history: [],
      createdAt: 1,
      updatedAt: 1,
    };
    const file = {
      version: 1,
      updatedAt: 1,
      records: [good, { id: 'bad', title: 'missing fields' }, null, 'junk'],
    };
    expect(await repo().importJSON(JSON.stringify(file))).toEqual({
      imported: 1,
      skipped: 3,
      settingsApplied: false,
    });
    expect((await repo().getJobs()).map((j) => j.id)).toEqual(['g']);
  });

  it('rejects files that are not exports, without touching local data', async () => {
    const a = await repo().addJob(input());
    await expect(repo().importJSON('{nope')).rejects.toThrow('not valid JSON');
    await expect(repo().importJSON('null')).rejects.toThrow('not a AppliCliq export');
    await expect(repo().importJSON('{"schemaVersion":3,"records":[]}')).rejects.toThrow(
      'newer version',
    );
    await expect(repo().importJSON('[]')).rejects.toThrow('not a AppliCliq export');
    expect(await repo().getJobs()).toEqual([a]);
  });
});

describe('updateJobFromEmail / revertJob', () => {
  it('sets the status with a history entry marked from email, dated when it arrived', async () => {
    const job = await repo().addJob(input({ status: 'applied' }));
    clock = 50_000;
    const { before, after } = await repo().updateJobFromEmail(job.id, {
      status: 'interview',
      emailAt: 20_000,
      interviewAt: 90_000,
    });
    expect(before).toEqual(job);
    expect(after.status).toBe('interview');
    expect(after.interviewAt).toBe(90_000);
    expect(after.updatedAt).toBe(50_000);
    expect(after.history.at(-1)).toEqual({ status: 'interview', at: 20_000, via: 'email' });
    // Survives a round trip through export / import validation.
    const exported = JSON.parse(await repo().exportJSON());
    expect(exported.records[0].history.at(-1).via).toBe('email');
  });

  it('keeps the history in order and never in the future', async () => {
    const job = await repo().addJob(input({ status: 'applied' }));
    clock = 5_000;
    const early = await repo().updateJobFromEmail(job.id, { status: 'rejected', emailAt: 10 });
    expect(early.after.history.at(-1)!.at).toBe(1_000);
    const job2 = await repo().addJob(input({ url: 'https://jobs.test/2', status: 'applied' }));
    const late = await repo().updateJobFromEmail(job2.id, { status: 'rejected', emailAt: 99_999 });
    expect(late.after.history.at(-1)!.at).toBe(late.after.updatedAt);
  });

  it('undoes by putting the old version back, dated after the change', async () => {
    const job = await repo().addJob(input({ status: 'applied' }));
    clock = 2_000;
    const { before } = await repo().updateJobFromEmail(job.id, {
      status: 'rejected',
      emailAt: 1_500,
    });
    clock = 3_000;
    const reverted = await repo().revertJob(before);
    expect(reverted).toMatchObject({ status: 'applied', history: job.history, updatedAt: 3_000 });
    await repo().deleteJob(job.id);
    expect(await repo().revertJob(before)).toBeUndefined();
  });
});

describe('restoreJob', () => {
  it('undoes a delete, dated after the tombstone so it also wins a sync', async () => {
    const job = await repo().addJob(input({ tags: ['x'] }));
    clock = 5_000;
    await repo().deleteJob(job.id);
    clock = 4_000; // even if the clock went backwards
    const restored = await repo().restoreJob(job);
    expect(restored).toEqual({ ...job, updatedAt: 5_001 });
    expect(await repo().getJobs()).toEqual([restored]);
  });

  it('leaves a live job alone', async () => {
    const job = await repo().addJob(input());
    clock = 2_000;
    const edited = await repo().updateJob(job.id, { notes: 'kept' });
    expect(await repo().restoreJob(job)).toEqual(edited);
  });
});

describe('watchJobs', () => {
  it('emits the current jobs, then again after each change', async () => {
    const seen: string[][] = [];
    let notify = () => {};
    const unsubscribe = repo().watchJobs((jobs) => {
      seen.push(jobs.map((j) => j.title));
      notify();
    });
    const next = () => new Promise<void>((resolve) => (notify = resolve));

    await next();
    await Promise.all([next(), repo().addJob(input({ title: 'First' }))]);
    unsubscribe();
    await repo().addJob(input({ title: 'Second' }));
    await new Promise((r) => setTimeout(r, 50));

    expect(seen).toEqual([[], ['First']]);
  });
});

describe('merged duplicates', () => {
  it('finds a job by any of its alternate URLs', async () => {
    const job = await repo().addJob(input({ url: 'https://careers.test/1' }));
    const merged = await repo().updateJob(job.id, {
      alternateUrls: ['https://www.linkedin.com/jobs/view/42/'],
    });
    expect(await repo().getJobByUrl('https://www.linkedin.com/jobs/view/42/?utm_source=x')).toEqual(
      merged,
    );
    expect(await repo().getJobByUrl('https://careers.test/1')).toEqual(merged);
    expect(await repo().getJobByUrl('https://other.test/')).toBeUndefined();
  });

  it('finds alternate URLs with URL cleaning off too', async () => {
    await repo().updateSettings({ automation: { cleanUrls: false } });
    const job = await repo().addJob(input({ url: 'https://careers.test/1' }));
    await repo().updateJob(job.id, { alternateUrls: ['https://board.test/x?id=1&utm_source=a'] });
    expect((await repo().getJobByUrl('https://board.test/x?id=1'))?.id).toBe(job.id);
  });

  it('merges two jobs in one step and tombstones the other', async () => {
    const keep = await repo().addJob(input({ url: 'https://careers.test/1', notes: 'A' }));
    clock = 2_000;
    const other = await repo().addJob(
      input({ url: 'https://board.test/1', notes: 'B', tags: ['x'] }),
    );
    clock = 3_000;
    const merged = await repo().mergeDuplicates(keep.id, other.id);
    expect(merged).toMatchObject({
      id: keep.id,
      alternateUrls: ['https://board.test/1'],
      notes: 'A\n\nB',
      tags: ['x'],
      createdAt: 1_000,
      updatedAt: 3_000,
    });
    expect(await repo().getJobs()).toEqual([merged]);
    expect(await repo().getAllRecords()).toContainEqual({ id: other.id, deletedAt: 3_000 });
    expect((await repo().getJobByUrl('https://board.test/1'))?.id).toBe(keep.id);
  });

  it('refuses to merge a job with itself or a deleted job', async () => {
    const a = await repo().addJob(input());
    const b = await repo().addJob(input({ url: 'https://jobs.test/2' }));
    await expect(repo().mergeDuplicates(a.id, a.id)).rejects.toThrow();
    await repo().deleteJob(b.id);
    await expect(repo().mergeDuplicates(a.id, b.id)).rejects.toThrow('no longer exists');
  });

  it('remembers pairs that are not duplicates, once', async () => {
    await repo().markNotDuplicate('b', 'a');
    await repo().markNotDuplicate('a', 'b');
    const settings = await repo().getSettings();
    expect(settings.helpers.notDuplicatePairs).toEqual(['a|b']);
    expect(settings.updatedAt).toBeGreaterThan(0);
  });
});

describe('database upgrade', () => {
  it('opens a version 2 database and keeps its jobs', async () => {
    const name = `test-${crypto.randomUUID()}`;
    const old = new Dexie(name);
    old
      .version(2)
      .stores({ jobs: 'id, url, company, status, updatedAt, deletedAt', settings: 'id' });
    const job: Job = {
      id: 'old',
      url: 'https://jobs.test/old',
      title: 'Dev',
      company: 'Acme',
      status: 'saved',
      history: [{ status: 'saved', at: 1 }],
      createdAt: 1,
      updatedAt: 1,
    };
    await old.table('jobs').put(job);
    old.close();

    const upgraded = new AppliCliqDB(name, { legacyName: undefined });
    const r = createJobRepository(upgraded, () => clock);
    expect(await r.getJobs()).toEqual([job]);
    expect(upgraded.verno).toBe(5);
    await upgraded.delete();
  });
});
