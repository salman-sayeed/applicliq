import { ASSESSMENT_LINKS, SCHEDULING_LINKS, linkMatches } from './domains';
import { isConditional, isNegated, looksEnglish, sentences, withoutQuotes } from './text';
import {
  type Classification,
  EMAIL_CATEGORIES,
  type EmailCategory,
  type EmailText,
  type Sensitivity,
} from './types';

/**
 * Rule-based classification of a job email: weighted phrase patterns per category, checked
 * sentence by sentence. Each pattern counts once per email (its best sentence). English only.
 *
 * - A positive cue ("we'd like to extend an offer") in a negated clause ("we are not able to
 *   extend an offer") doesn't count; rejections spell out their own negations.
 * - Conditional cues ("if your profile matches, we'll schedule an interview") count a third.
 * - Weak rejection cues ("unfortunately") don't count in a sentence about scheduling
 *   ("unfortunately we can't make Tuesday, could you do Wednesday?").
 * - Job alerts, newsletters and recruiter cold outreach give no category at all.
 */

type Rule = {
  re: RegExp;
  w: number;
  /** Skipped when negated in its clause (positive cues). */
  negatable?: boolean;
  /** Ignored in a sentence about scheduling. */
  weak?: boolean;
};

const DAYS = '(?:mon|tues|wednes|thurs|fri|satur|sun)day';

const REJECTED: Rule[] = [
  {
    re: /\b(?:not|won't|will not|unable to|can't|cannot|n't) (?:to |be )?(?:moving|move|going|proceed(?:ing)?|progress(?:ing)?|advanc(?:e|ing)|continu(?:e|ing))(?: forward| ahead| further)? with (?:your|the|you)/,
    w: 3,
  },
  { re: /\b(?:not|won't|will not) be (?:moving forward|proceeding|progressing|advancing)/, w: 3 },
  {
    re: /\b(?:decided|chosen|chose|opted|elected|decide) to (?:move forward|proceed|go ahead|continue|progress|go)(?: forward)? with (?:other|another|a different|different|alternative|more)\b/,
    w: 3.5,
  },
  {
    re: /\bmov(?:e|ing) forward with (?:other|another|a different) (?:candidate|applicant|profile)/,
    w: 3.5,
  },
  { re: /\bpursu(?:e|ing) other (?:candidate|applicant|profile)/, w: 3.5 },
  {
    re: /\bdecided not to (?:move forward|proceed|progress|pursue|continue|advance|invite|offer)/,
    w: 3.5,
  },
  {
    re: /\b(?:position|role|vacancy|job|opening|req(?:uisition)?) (?:has|have) (?:now |already )?been (?:filled|closed)/,
    w: 3,
  },
  { re: /\b(?:filled|closed) (?:the|this) (?:position|role|vacancy|opening)/, w: 2.5 },
  {
    re: /\bno longer (?:being )?(?:considering|considered|under consideration|in consideration|moving forward)/,
    w: 3,
  },
  { re: /\b(?:not|n't) (?:been |be )?(?:selected|shortlisted|successful)\b/, w: 3 },
  {
    re: /\b(?:unable to|not able to|cannot|can't|won't be able to|not in a position to|not be able to) (?:offer you|extend (?:you )?(?:an|a) offer|make (?:you )?(?:an|a) offer|move forward)/,
    w: 3.5,
  },
  { re: /\bregret to (?:inform|tell|let you know|advise)/, w: 3 },
  {
    re: /\b(?:application|candidacy) (?:was|has been|is|were) (?:unsuccessful|declined|rejected|not successful)/,
    w: 3.5,
  },
  {
    re: /\bnot (?:be )?(?:taking|take) (?:your application|you|things|this) (?:any )?further/,
    w: 3,
  },
  {
    re: /\bother candidates (?:whose|who|that) (?:experience|skills|qualifications|background|more closely|better)/,
    w: 2.5,
  },
  {
    re: /\b(?:more closely|better) (?:match(?:es|ed)?|align(?:s|ed)?) (?:with )?(?:our|the) (?:needs|requirements|role)/,
    w: 1.5,
  },
  { re: /\b(?:isn't|is not|wasn't|was not) (?:the right|a good|a strong) (?:fit|match)/, w: 2.5 },
  { re: /\bunsuccessful\b/, w: 2 },
  { re: /\bunfortunately\b/, w: 1, weak: true },
  {
    re: /\bafter (?:careful|thorough|much) (?:consideration|review|deliberation)/,
    w: 1,
    weak: true,
  },
  {
    re: /\b(?:wish|wishing) you (?:the best|all the best|luck|best of luck|every success|success|well)/,
    w: 1,
    weak: true,
  },
  {
    re: /\bkeep your (?:resume|cv|details|information|profile|application) on file/,
    w: 1,
    weak: true,
  },
  {
    re: /\bencourage you to (?:re-?apply|apply again|apply for (?:other|future))/,
    w: 1,
    weak: true,
  },
  { re: /\bdifficult decision\b/, w: 1, weak: true },
];

const INTERVIEW: Rule[] = [
  {
    re: /\b(?:invite|invited|invitation|inviting) (?:you )?(?:to|for) (?:an? |the |your )?(?:[\w-]+ ){0,2}(?:interview|call|chat|conversation|meeting|screen|onsite|on-site)/,
    w: 3,
    negatable: true,
  },
  {
    re: /\b(?:like|love|want|happy|keen|excited) to (?:schedule|set up|arrange|book|invite you|interview you|speak with you|talk with you|chat with you|meet you|meet with you|have a (?:call|chat|conversation))/,
    w: 3,
    negatable: true,
  },
  {
    re: /\binterview (?:invitation|invite|confirmation|confirmed|scheduled|request|details|availability)/,
    w: 3,
    negatable: true,
  },
  {
    re: /\b(?:schedule|scheduling|set up|arrange|book|confirm) (?:an? |the |your |a time for (?:an? |the |your )?)?(?:[\w-]+ ){0,2}(?:interview|call|phone screen|screening|chat|meeting|conversation)/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\b(?:your|share your|send (?:me|us) your|provide your|let (?:me|us) know your|confirm your) availability/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\bavailability (?:for|to have) (?:a|an|the) (?:[\w-]+ )?(?:call|chat|interview|conversation|meeting)/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\b(?:phone|video|technical|onsite|on-site|virtual|final|first|second|third|next|panel|hiring manager) (?:round|interview|screen)/,
    w: 1.5,
    negatable: true,
  },
  {
    re: /\b(?:times?|slots?|days?) (?:that )?(?:works?|suits?) (?:best )?for you/,
    w: 2,
    negatable: true,
  },
  { re: /\bwhat (?:times?|days?) (?:would )?(?:works?|suits?)/, w: 2 },
  { re: new RegExp(`\\b(?:could|can|would) you (?:do|make|manage) ${DAYS}`), w: 2 },
  { re: new RegExp(`\\b(?:does|would|will) ${DAYS} (?:at [\\w:]+ )?(?:work|suit)`), w: 2 },
  {
    re: /\b(?:hiring manager|recruiter|team|we) would (?:like|love) to (?:speak|talk|chat|meet)/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\bnext steps? (?:is|are|will be|would be) (?:a|an|to) (?:[\w-]+ ){0,3}(?:call|interview|conversation|chat|screen|meeting)/,
    w: 3,
    negatable: true,
  },
  {
    re: /\bmov(?:e|ing) (?:you )?forward (?:with your (?:application|candidacy)|to the next (?:round|stage|step))/,
    w: 1.5,
    negatable: true,
  },
  { re: /\binterview\b/, w: 1, negatable: true },
  { re: /\b(?:zoom|google meet|microsoft teams|teams meeting|calendar invite)\b/, w: 0.5 },
  { re: /\b(?:calendly|goodtime)\b/, w: 2.5 },
];

const ASSESSMENT: Rule[] = [
  {
    re: /\b(?:online|technical|coding|skills?|cognitive|aptitude|personality|written|take[- ]home|programming|logic|numerical|psychometric) (?:assessment|test|challenge|exercise|assignment|task|quiz)s?\b/,
    w: 3,
    negatable: true,
  },
  { re: /\btake[- ]home\b/, w: 2, negatable: true },
  { re: /\bassessments?\b/, w: 1.5, negatable: true },
  {
    re: /\bcomplete (?:the|this|an|our|a|your) (?:[\w-]+ ){0,2}(?:assessment|test|challenge|exercise|assignment)/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\b(?:hackerrank|codility|codesignal|testgorilla|coderbyte|hackerearth|codingame|testdome|devskiller|vervoe|imocha|mettl|criteria corp)\b/,
    w: 2.5,
    negatable: true,
  },
  {
    re: /\bwithin (?:\d+|one|two|three|four|five|six|seven) (?:business )?(?:days|hours)\b/,
    w: 0.5,
  },
];

const OFFER: Rule[] = [
  {
    re: /\b(?:pleased|happy|delighted|excited|thrilled|glad) to (?:formally )?(?:offer you|extend (?:you )?(?:an|a|the|this) (?:[\w-]+ )?offer|make you an offer|present (?:you )?(?:with )?(?:an|a|the) offer)/,
    w: 4,
    negatable: true,
  },
  {
    re: /\b(?:extend|extending|make|making) (?:you )?(?:an|a|the) (?:formal |verbal |written |official )?offer\b/,
    w: 3.5,
    negatable: true,
  },
  { re: /\boffer (?:letter|of employment|package)\b/, w: 3, negatable: true },
  { re: /\b(?:your|the) offer details\b/, w: 2.5, negatable: true },
  { re: /\bcompensation package\b/, w: 2, negatable: true },
  { re: /\b(?:accept|sign|review|countersign) (?:the|your|this) offer\b/, w: 2.5, negatable: true },
  { re: /\bwelcome (?:you )?(?:to|aboard) the team\b|\bwelcome aboard\b/, w: 1.5, negatable: true },
  { re: /\bstart date\b/, w: 1, negatable: true },
  { re: /\bcongratulations\b/, w: 1 },
];

const RECEIVED: Rule[] = [
  {
    re: /\b(?:we|we've|we have|has|have) (?:successfully |now )?received your (?:application|resume|cv)/,
    w: 3,
  },
  {
    re: /\byour application (?:has been|was|is|for .{1,80} (?:has been|was)) (?:successfully )?(?:received|submitted|sent|delivered)/,
    w: 3,
  },
  {
    re: /\bthank(?:s| you) for (?:applying|your application|submitting your application|your recent application)/,
    w: 2.5,
  },
  { re: /\bapplication (?:received|confirmation|submitted|acknowledg(?:e)?ment)\b/, w: 2.5 },
  {
    re: /\b(?:we will|we'll|our team will) (?:review|be reviewing|carefully review) your (?:application|profile|resume|cv|qualifications)/,
    w: 1.5,
  },
  { re: /\bthank(?:s| you) for your interest in\b/, w: 1 },
];

/** Job alerts and newsletters: never a status change. */
const NEWSLETTER: Rule[] = [
  { re: /\bunsubscribe\b/, w: 0.5 },
  { re: /\bjob alerts?\b/, w: 2 },
  {
    re: /\b(?:jobs|roles|positions|openings) (?:you may|you might|for you|matching|that match|similar to|recommended)/,
    w: 2,
  },
  {
    re: /\b(?:recommended|suggested|new|top|latest) (?:jobs|roles|positions|openings) (?:for you|near you|matching|in|at|this week)/,
    w: 2,
  },
  { re: /\b(?:view|see|browse) (?:all|more) (?:jobs|roles|openings)\b/, w: 2 },
  { re: /\b(?:newsletter|digest|weekly roundup|roundup)\b/, w: 2 },
  {
    re: /\bmanage (?:your )?(?:email )?(?:preferences|alerts|notifications|subscriptions)/,
    w: 0.5,
  },
  { re: /\b\d+\+? new (?:jobs|roles|openings|positions)\b/, w: 2 },
  { re: /\b(?:is|are) hiring\b.*\bapply\b|\bapply now\b/, w: 1 },
  { re: /\b(?:webinar|masterclass|workshop|e-?book|register now|sign up now|free course)\b/, w: 2 },
];

/** Recruiter cold outreach: no application to update. */
const OUTREACH: Rule[] = [
  {
    re: /\b(?:came across|found|saw|reviewed|was impressed by|stumbled upon) your (?:profile|background|resume|cv|linkedin|experience|work|github|portfolio)/,
    w: 2,
  },
  {
    re: /\b(?:i'm|i am) (?:a |an |the )?(?:[\w-]+ )?(?:recruiter|talent partner|sourcer|headhunter|talent acquisition|recruiting)/,
    w: 1.5,
  },
  {
    re: /\b(?:open to|interested in|considering|exploring) (?:new |a new |exploring |other )?(?:opportunit|roles?\b|positions?\b|a move|a change)/,
    w: 2,
  },
  {
    re: /\b(?:are|would) you (?:be )?(?:open|interested|available|up) (?:to|in|for) (?:a |an )?(?:new |exciting |quick )?(?:opportunit|role|chat|conversation|exploring|call)/,
    w: 2,
  },
  { re: /\b(?:exciting|great|unique|amazing) (?:new )?(?:opportunity|role|position)\b/, w: 1 },
  { re: /\breach(?:ing)? out (?:to you )?(?:about|regarding|with|because)\b/, w: 1.5 },
  { re: /\b(?:i'm|i am|we're|we are) (?:currently )?hiring\b/, w: 1.5 },
];

/** The user's own application is mentioned: not cold outreach. */
const APPLICATION_CONTEXT =
  /\b(?:your application|you applied|applying (?:for|to)|applied (?:for|to)|your candidacy|your interview|your assessment|your submission|thank you for your time)\b/;

/** Words that make a weak rejection cue be about a calendar, not the job. */
const SCHEDULING_TALK = new RegExp(
  `\\b(?:reschedul\\w*|can't make|cannot make|won't be able to make|unable to make|another time|different time|${DAYS}|tomorrow|today|next week|slot|availability|time works|calendar|running late|delay(?:ed)?|out of (?:the )?office|move our|push our)\\b`,
);

/** A sentence that says the email isn't a rejection: "this doesn't mean we're not moving forward". */
const NOT_A_REJECTION = /\b(?:doesn't|does not|this is not|isn't|is not) (?:mean|a rejection)\b/;

const CATEGORY_RULES: Record<EmailCategory, Rule[]> = {
  rejected: REJECTED,
  interview: INTERVIEW,
  assessment: ASSESSMENT,
  offer: OFFER,
  received: RECEIVED,
};

/** Weight of a cue found in the subject line. */
const SUBJECT_WEIGHT = 1.25;

function score(
  rules: Rule[],
  lines: string[],
  subject: string[],
  category?: EmailCategory,
): number {
  let total = 0;
  for (const rule of rules) {
    let best = 0;
    for (const [i, line] of [...subject, ...lines].entries()) {
      const m = rule.re.exec(line);
      if (!m) continue;
      if (rule.negatable && isNegated(line, m.index)) continue;
      if (rule.weak && SCHEDULING_TALK.test(line)) continue;
      if (category === 'rejected' && NOT_A_REJECTION.test(line)) continue;
      let w = rule.w * (i < subject.length ? SUBJECT_WEIGHT : 1);
      // A maybe ("if you're selected, we'll schedule an interview") counts a third.
      if (
        category &&
        category !== 'rejected' &&
        category !== 'received' &&
        isConditional(line, m.index)
      ) {
        w /= 3;
      }
      best = Math.max(best, w);
    }
    total += best;
  }
  return total;
}

export type CategoryScores = Record<EmailCategory, number> & {
  newsletter: number;
  outreach: number;
};

/** Every category's score (for tests and tuning). */
export function scoreEmail(email: EmailText): CategoryScores {
  const body = withoutQuotes(email.body);
  const lines = sentences(body);
  const subject = sentences(email.subject);
  const scores = Object.fromEntries(
    Object.entries(CATEGORY_RULES).map(([c, rules]) => [
      c,
      score(rules, lines, subject, c as EmailCategory),
    ]),
  ) as Record<EmailCategory, number>;
  const links = email.links ?? [];
  if (links.some((l) => linkMatches(l, SCHEDULING_LINKS))) scores.interview += 3;
  if (links.some((l) => linkMatches(l, ASSESSMENT_LINKS))) scores.assessment += 3;
  return {
    ...scores,
    newsletter: score(NEWSLETTER, lines, subject),
    outreach: score(OUTREACH, lines, subject),
  };
}

const THRESHOLD: Record<Sensitivity, number> = { normal: 2.5, strict: 4 };
/** How far ahead of the runner-up the winner must be. */
const MARGIN: Record<Sensitivity, number> = { normal: 1, strict: 2 };

/** Ties and close calls go to the first: rejections often mention the interview they follow. */
const PRIORITY: EmailCategory[] = ['rejected', 'offer', 'interview', 'assessment', 'received'];

/**
 * The email's category, or null when it isn't clearly one: not English, a job alert or
 * newsletter, cold outreach, or no category far enough ahead.
 */
export function classifyEmail(
  email: EmailText,
  sensitivity: Sensitivity = 'normal',
): Classification | null {
  if (!looksEnglish(`${email.subject}\n${email.body}`)) return null;
  const scores = scoreEmail(email);
  const threshold = THRESHOLD[sensitivity];
  const strongest = Math.max(...EMAIL_CATEGORIES.map((c) => scores[c]));
  // A job alert or newsletter, unless the email is clearly about an application (a board's
  // "your application" emails come with job suggestions below).
  if (scores.newsletter >= 2 && strongest < scores.newsletter + 1.5) return null;
  const text = `${email.subject}\n${withoutQuotes(email.body)}`.toLowerCase();
  if (scores.outreach >= 2 && !APPLICATION_CONTEXT.test(text)) return null;

  // A clear rejection wins even when it mentions an interview or an assessment.
  let category: EmailCategory | undefined;
  if (scores.rejected >= threshold) category = 'rejected';
  else if (scores.offer >= threshold) category = 'offer';
  else {
    const ranked = (['interview', 'assessment', 'received'] as const)
      .map((c) => ({ c, s: scores[c] }))
      .sort((a, b) => b.s - a.s || PRIORITY.indexOf(a.c) - PRIORITY.indexOf(b.c));
    const [first, second] = ranked;
    if (!first || first.s < threshold) return null;
    // "Received" is only a fallback: a confirmation that also invites to anything is that.
    if (
      first.c !== 'received' &&
      first.s - second!.s < MARGIN[sensitivity] &&
      second!.c !== 'received'
    ) {
      return null;
    }
    category = first.c;
  }
  const top = scores[category];
  const others = PRIORITY.filter((c) => c !== category).map((c) => scores[c]);
  const runnerUp = Math.max(0, ...others);
  const clear = top - runnerUp >= MARGIN[sensitivity] * 2 ? 1 : 0.85;
  return { category, confidence: Math.round(Math.min(1, top / 6) * clear * 100) / 100 };
}
