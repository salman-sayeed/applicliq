/**
 * Sender and link domains the Gmail suggestions use. Matched as a suffix of the host
 * (`us.greenhouse-mail.io` matches `greenhouse-mail.io`).
 */

/** Applicant tracking systems that send mail on a company's behalf (checked 2026-12). */
export const ATS_DOMAINS = [
  'greenhouse.io',
  'greenhouse-mail.io',
  'lever.co',
  'ashbyhq.com',
  'myworkday.com',
  'workday.com',
  'smartrecruiters.com',
  'smartrecruitersmail.com',
  'workable.com',
  'workablemail.com',
  'icims.com',
  'teamtailor.com',
  'teamtailor-mail.com',
  'bamboohr.com',
  'jobvite.com',
  'applytojob.com',
  'jazzhr.com',
  'recruitee.com',
  'personio.de',
  'personio.com',
  'breezy.hr',
  'taleo.net',
  'successfactors.com',
  'successfactors.eu',
  'oraclecloud.com',
  'pinpointhq.com',
  'rippling.com',
  'comeet.co',
  'gem.com',
  'hirebridge.com',
  'paylocity.com',
  'ultipro.com',
  'ukg.com',
  'dayforcehcm.com',
  'adp.com',
  'freshteam.com',
  'zohorecruit.com',
  'homerun.co',
  'join.com',
  'manatal.com',
  'jobylon.com',
];

/** Job boards: they send confirmations and alerts, but their domain says nothing of the company. */
export const JOB_BOARD_DOMAINS = [
  'linkedin.com',
  'indeed.com',
  'indeedemail.com',
  'glassdoor.com',
  'ziprecruiter.com',
  'monster.com',
  'dice.com',
  'wellfound.com',
  'angel.co',
  'otta.com',
  'welcometothejungle.com',
  'hired.com',
  'stackoverflow.com',
  'weworkremotely.com',
  'remoteok.com',
  'builtin.com',
  'xing.com',
  'seek.com.au',
  'reed.co.uk',
  'totaljobs.com',
  'naukri.com',
  'simplyhired.com',
  'careerbuilder.com',
  'handshake.com',
  'joinhandshake.com',
];

/** Personal mail providers: a recruiter writing from one tells nothing of the company. */
export const PERSONAL_MAIL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'yahoo.com',
  'ymail.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'pm.me',
  'gmx.com',
  'gmx.de',
  'gmx.net',
  'mail.com',
  'zoho.com',
  'yandex.com',
  'fastmail.com',
  'hey.com',
];

/** Scheduling tools: a link to one is a strong sign of an interview invite. */
export const SCHEDULING_LINKS = [
  'calendly.com',
  'goodtime.io',
  'cal.com',
  'savvycal.com',
  'zcal.co',
  'meetings.hubspot.com',
  'calendar.app.google',
  'calendar.google.com/calendar/appointments',
  'outlook.office365.com/owa/calendar',
  'outlook.office.com/bookwithme',
  'outlook.office.com/book',
  'doodle.com',
  'youcanbook.me',
  'acuityscheduling.com',
  'chilipiper.com',
  'modernloop.io',
  'prelude.co',
  'karat.com',
  'coderpad.io',
  'app.greenhouse.io/scheduling',
  'ashbyhq.com/scheduling',
];

/** Assessment platforms: a link to one is a strong sign of a test or take-home. */
export const ASSESSMENT_LINKS = [
  'hackerrank.com',
  'codility.com',
  'codesignal.com',
  'testgorilla.com',
  'coderbyte.com',
  'hackerearth.com',
  'codingame.com',
  'qualified.io',
  'devskiller.com',
  'testdome.com',
  'mettl.com',
  'imocha.io',
  'vervoe.com',
  'canditech.io',
  'pymetrics.ai',
  'criteriacorp.com',
  'shl.com',
  'harver.com',
  'woven.com',
  'woventeams.com',
];

/** The host part of an email address, lowercase ('' if none). */
export function emailDomain(address: string): string {
  const at = address.lastIndexOf('@');
  return at < 0
    ? ''
    : address
        .slice(at + 1)
        .trim()
        .toLowerCase();
}

/** Whether `host` is `domain` or one of its subdomains. */
export function hostIs(host: string, domain: string): boolean {
  return host === domain || host.endsWith('.' + domain);
}

export const inList = (host: string, list: readonly string[]) =>
  !!host && list.some((d) => hostIs(host, d));

/**
 * Whether a link points at one of `targets` (a domain, or a domain + path prefix like
 * `calendar.google.com/calendar/appointments`).
 */
export function linkMatches(href: string, targets: readonly string[]): boolean {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();
  return targets.some((t) => {
    const slash = t.indexOf('/');
    if (slash < 0) return hostIs(host, t);
    return hostIs(host, t.slice(0, slash)) && path.startsWith(t.slice(slash));
  });
}

/** Two-part public suffixes, so `acme.co.uk` gives `acme`. */
const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu', 'ne', 'or']);

/** The name part of a domain: `careers.northwind.com` → `northwind`, `acme.co.uk` → `acme`. */
export function domainName(host: string): string {
  const labels = host.split('.').filter(Boolean);
  if (labels.length < 2) return labels[0] ?? '';
  const second = labels[labels.length - 2]!;
  if (labels.length >= 3 && SECOND_LEVEL.has(second) && labels[labels.length - 1]!.length === 2) {
    return labels[labels.length - 3]!;
  }
  return second;
}
