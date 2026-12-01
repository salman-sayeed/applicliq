import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '../settings';
import { CASES, JOBS, NOW } from './__fixtures__/emails';
import { classifyEmail } from './classify';
import { domainName, linkMatches } from './domains';
import { matchEmailToJob } from './match';
import { suggestFromEmail, suggestedStatus } from './suggest';
import { isNegated, looksEnglish, withoutQuotes } from './text';

const settings = (gmail: Partial<Settings['gmail']> = {}) => ({
  gmail: { ...DEFAULT_SETTINGS.gmail, ...gmail },
});

describe('the fixture set', () => {
  it('covers every category, alerts, outreach and unclear emails', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(40);
    const counts = new Map<string, number>();
    for (const c of CASES)
      counts.set(String(c.category), (counts.get(String(c.category)) ?? 0) + 1);
    for (const category of ['rejected', 'interview', 'assessment', 'offer', 'received', 'null']) {
      expect(counts.get(category), category).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('classifyEmail', () => {
  for (const c of CASES) {
    it(`${c.name} → ${c.category ?? 'nothing'}`, () => {
      expect(classifyEmail(c.email)?.category ?? null).toBe(c.category);
    });
  }

  it('gives a confidence between 0 and 1', () => {
    for (const c of CASES) {
      const found = classifyEmail(c.email);
      if (!found) continue;
      expect(found.confidence, c.name).toBeGreaterThan(0);
      expect(found.confidence, c.name).toBeLessThanOrEqual(1);
    }
  });

  it('asks for clearer emails when strict', () => {
    const borderline = {
      senderName: 'Diego Alvarez',
      senderEmail: 'diego@fabrikam.example',
      subject: 'Data Analyst',
      body: 'Hi Sam, could you let me know your availability next week to chat about your application? Thanks, Diego',
    };
    expect(classifyEmail(borderline, 'normal')?.category).toBe('interview');
    expect(classifyEmail(borderline, 'strict')).toBeNull();
    // Clear emails pass either way.
    const clear = CASES.find((c) => c.name.startsWith('Greenhouse rejection'))!;
    expect(classifyEmail(clear.email, 'strict')?.category).toBe('rejected');
  });

  it('ignores quoted history', () => {
    const reply = {
      senderName: 'Mei Tanaka',
      senderEmail: 'mei@treyresearch.example',
      subject: 'Re: lunch',
      body: `Sounds good, see you then!

On Mon, Nov 30, 2026 at 9:00 AM Mei wrote:
> Unfortunately we have decided to move forward with other candidates.`,
    };
    expect(classifyEmail(reply)).toBeNull();
  });
});

describe('matchEmailToJob', () => {
  it('needs the company somewhere', () => {
    const email = {
      senderName: 'Recruiting',
      senderEmail: 'jobs@unknown.example',
      subject: 'Your application',
      body: 'Unfortunately we have decided to move forward with other candidates for the Frontend Engineer role.',
    };
    expect(matchEmailToJob(email, JOBS, 'rejected', { now: NOW })).toBeNull();
  });

  it('tells two jobs at one company apart by title', () => {
    const c = CASES.find((x) => x.name.startsWith('HackerRank'))!;
    const match = matchEmailToJob(c.email, JOBS, 'assessment', { now: NOW })!;
    expect(match.best.jobId).toBe('nw-be');
    expect(match.alternatives.map((a) => a.jobId)).toContain('nw-fe');
    expect(match.best.confidence).toBeGreaterThan(match.alternatives[0]!.confidence);
  });

  it('prefers the more recent application when the email names no title, less sure', () => {
    const c = CASES.find((x) => x.name.startsWith('rejection without a title'))!;
    const match = matchEmailToJob(c.email, JOBS, 'rejected', { now: NOW })!;
    expect(match.best.jobId).toBe('nw-fe');
    expect(match.alternatives[0]!.jobId).toBe('nw-be');
    expect(match.best.confidence).toBeLessThan(0.8);
  });

  it('leaves out deleted, rejected and (for non-offer emails) offer-stage jobs', () => {
    const email = {
      senderName: 'Coho Winery',
      senderEmail: 'jobs@cohowinery.example',
      subject: 'Operations Lead',
      body: 'We would like to schedule an interview for the Operations Lead role.',
    };
    expect(matchEmailToJob(email, JOBS, 'interview', { now: NOW })).toBeNull();
    const offer = {
      ...email,
      senderName: 'Blue Yonder Airlines',
      senderEmail: 'talent@blueyonderairlines.example',
    };
    expect(matchEmailToJob(offer, JOBS, 'interview', { now: NOW })).toBeNull();
    expect(matchEmailToJob(offer, JOBS, 'offer', { now: NOW })?.best.jobId).toBe('blueyonder');
  });

  it('needs a single-word company capitalized in running text', () => {
    const jobs = [{ ...JOBS.find((j) => j.id === 'lamna')!, company: 'Notion', title: 'Writer' }];
    const email = (body: string) => ({
      senderName: 'Hiring',
      senderEmail: 'jobs@careers.example',
      subject: 'Your application',
      body,
    });
    expect(
      matchEmailToJob(
        email(
          'We have no notion of when we will decide. Unfortunately we will not be moving forward with your application.',
        ),
        jobs,
        'rejected',
        { now: NOW },
      ),
    ).toBeNull();
    expect(
      matchEmailToJob(
        email(
          'Thanks for applying to Notion for the Writer role. Unfortunately we will not be moving forward with your application.',
        ),
        jobs,
        'rejected',
        { now: NOW },
      )?.best.jobId,
    ).toBe('lamna');
  });

  it('is stricter when asked', () => {
    // The company in the subject, no title: likely, but not sure.
    const email = {
      senderName: 'Hiring',
      senderEmail: 'jobs@careers.example',
      subject: 'Your application to Litware',
      body: 'Thanks for applying to Litware. We would like to make you an offer.',
    };
    const jobs = JOBS.filter((j) => j.id === 'litware');
    expect(matchEmailToJob(email, jobs, 'offer', { now: NOW })?.best.jobId).toBe('litware');
    expect(matchEmailToJob(email, jobs, 'offer', { now: NOW, sensitivity: 'strict' })).toBeNull();
  });
});

describe('suggestedStatus', () => {
  it('moves forward only, except to Rejected', () => {
    expect(suggestedStatus('applied', 'interview')).toBe('interview');
    expect(suggestedStatus('saved', 'assessment')).toBe('assessment');
    expect(suggestedStatus('interview', 'assessment')).toBeUndefined();
    expect(suggestedStatus('interview', 'interview')).toBeUndefined();
    expect(suggestedStatus('interview', 'rejected')).toBe('rejected');
    expect(suggestedStatus('offer', 'rejected')).toBe('rejected');
    expect(suggestedStatus('interview', 'offer')).toBe('offer');
    expect(suggestedStatus('rejected', 'interview')).toBeUndefined();
    expect(suggestedStatus('ghosted', 'rejected')).toBeUndefined();
  });

  it('suggests Applied from a confirmation only for a job still at Saved', () => {
    expect(suggestedStatus('saved', 'received')).toBe('applied');
    expect(suggestedStatus('applied', 'received')).toBeUndefined();
    expect(suggestedStatus('interview', 'received')).toBeUndefined();
  });
});

/** Classify, then suggest (as the page and the background do). */
const suggest = (email: Parameters<typeof classifyEmail>[0], gmail = settings()) =>
  suggestFromEmail(email, classifyEmail(email, gmail.gmail.sensitivity), JOBS, gmail, { now: NOW });

describe('suggestFromEmail', () => {
  for (const c of CASES) {
    if (c.suggestion === undefined && c.category !== null) continue;
    const expected = c.category === null ? null : c.suggestion;
    it(`${c.name} → ${expected ? `${expected.jobId}: ${expected.status}` : 'no suggestion'}`, () => {
      const found = suggest(c.email);
      expect(found && { jobId: found.jobId, status: found.status }).toEqual(expected ?? null);
      if (found && c.alternatives) {
        expect(found.alternatives.map((a) => a.jobId)).toEqual(c.alternatives);
      }
    });
  }

  it('offers a date for interviews and assessments', () => {
    const interview = CASES.find((c) => c.name.startsWith('invite with a GoodTime'))!;
    expect(suggest(interview.email)?.dateField).toBe('interviewAt');
    const test = CASES.find((c) => c.name.startsWith('take-home'))!;
    expect(suggest(test.email)?.dateField).toBe('followUpAt');
  });

  it('skips categories the user turned off', () => {
    const c = CASES.find((x) => x.name.startsWith('Greenhouse rejection'))!;
    expect(suggest(c.email, settings({ rejected: false }))).toBeNull();
    expect(suggest(c.email, settings({ interview: false }))).not.toBeNull();
  });

  it('takes the classification made in the page', () => {
    const c = CASES.find((x) => x.name.startsWith('Greenhouse rejection'))!;
    const rejected = { category: 'rejected' as const, confidence: 0.9 };
    expect(suggestFromEmail(c.email, rejected, JOBS, settings(), { now: NOW })?.status).toBe(
      'rejected',
    );
    expect(suggestFromEmail(c.email, null, JOBS, settings(), { now: NOW })).toBeNull();
  });
});

describe('helpers', () => {
  it('reads negation in the same clause only', () => {
    const s = "unfortunately we can't make tuesday, could you do wednesday for the interview";
    expect(isNegated(s, s.indexOf('interview'))).toBe(false);
    const t = 'we are not able to extend an offer';
    expect(isNegated(t, t.indexOf('extend'))).toBe(true);
  });

  it('drops quoted replies', () => {
    expect(withoutQuotes('Hi\n> old\nOn Mon, Dec 1 Sam wrote:\nolder')).toBe('Hi');
  });

  it('tells English from other languages', () => {
    expect(looksEnglish('Thank you for your application. We will be in touch.')).toBe(true);
    expect(looksEnglish('Lamentablemente, hemos decidido no continuar con tu candidatura.')).toBe(
      false,
    );
    expect(looksEnglish('Vielen Dank für Ihre Bewerbung. Leider müssen wir Ihnen mitteilen')).toBe(
      false,
    );
  });

  it('reads domains and links', () => {
    expect(domainName('careers.northwind.com')).toBe('northwind');
    expect(domainName('acme.co.uk')).toBe('acme');
    expect(
      linkMatches('https://calendar.google.com/calendar/appointments/schedules/x', [
        'calendar.google.com/calendar/appointments',
      ]),
    ).toBe(true);
    expect(
      linkMatches('https://calendar.google.com/calendar/r', [
        'calendar.google.com/calendar/appointments',
      ]),
    ).toBe(false);
    expect(linkMatches('https://evilcalendly.com/x', ['calendly.com'])).toBe(false);
    expect(linkMatches('javascript:alert(1)', ['calendly.com'])).toBe(false);
  });
});
