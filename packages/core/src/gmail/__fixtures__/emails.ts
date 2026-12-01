import type { Job, JobStatus } from '../../types';
import type { EmailCategory, EmailText } from '../types';

/**
 * Synthetic job emails for the Gmail suggestion tests. Every company, person and address is
 * made up (Microsoft's sample company names, `.example` domains); no real email was used.
 */

export const NOW = Date.UTC(2026, 11, 1, 12);
const DAY = 24 * 60 * 60 * 1000;

function job(
  id: string,
  company: string,
  title: string,
  status: JobStatus,
  appliedDaysAgo: number,
): Job {
  const at = NOW - appliedDaysAgo * DAY;
  return {
    id,
    url: `https://jobs.example/${id}`,
    title,
    company,
    status,
    history: [
      { status: 'saved', at: at - DAY },
      ...(status === 'saved' ? [] : [{ status: 'applied' as const, at }]),
      ...(status !== 'saved' && status !== 'applied' ? [{ status, at: at + DAY }] : []),
    ],
    createdAt: at - DAY,
    updatedAt: at + DAY,
  };
}

export const JOBS: Job[] = [
  job('nw-fe', 'Northwind Traders', 'Frontend Engineer', 'applied', 10),
  job('nw-be', 'Northwind Traders', 'Backend Engineer', 'applied', 30),
  job('contoso', 'Contoso Ltd.', 'Senior Product Designer', 'interview', 20),
  job('fabrikam', 'Fabrikam, Inc.', 'Data Analyst', 'applied', 12),
  job('tailspin', 'Tailspin Toys', 'iOS Developer', 'assessment', 15),
  job('litware', 'Litware', 'Platform Engineer', 'interview', 25),
  job('proseware', 'Proseware', 'QA Engineer', 'saved', 3),
  job('woodgrove', 'Woodgrove Bank', 'Software Engineer II', 'applied', 18),
  job('alpine', 'Alpine Ski House', 'Marketing Manager', 'applied', 9),
  job('trey', 'Trey Research', 'Machine Learning Engineer', 'applied', 6),
  job('coho', 'Coho Winery', 'Operations Lead', 'rejected', 40),
  job('lamna', 'Lamna', 'Data Engineer', 'applied', 14),
  job('wingtip', 'Wingtip Toys', 'Support Engineer', 'interview', 21),
  job('blueyonder', 'Blue Yonder Airlines', 'Flight Operations Analyst', 'offer', 50),
  job('fourth', 'Fourth Coffee', 'Store Designer', 'saved', 2),
];

export type EmailCase = {
  name: string;
  email: EmailText;
  /** Expected category (null: no suggestion of any kind). */
  category: EmailCategory | null;
  /** Expected suggestion: job and status, or null for none (e.g. status already there). */
  suggestion?: { jobId: string; status: JobStatus } | null;
  /** Expected alternatives (job ids), when it matters. */
  alternatives?: string[];
};

const e = (
  senderName: string,
  senderEmail: string,
  subject: string,
  body: string,
  links: string[] = [],
): EmailText => ({ senderName, senderEmail, subject, body: body.trim(), links });

export const CASES: EmailCase[] = [
  // --- Rejections ------------------------------------------------------------------------
  {
    name: 'Greenhouse rejection naming the role',
    email: e(
      'Northwind Traders Hiring Team',
      'no-reply@us.greenhouse-mail.io',
      'Your application to Northwind Traders',
      `Hi Sam,

Thank you for your interest in the Frontend Engineer role at Northwind Traders and for the time you put into your application.

Unfortunately, we have decided to move forward with other candidates whose experience more closely matches our current needs.

We wish you the best in your search.
Northwind Traders Recruiting`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'nw-fe', status: 'rejected' },
  },
  {
    name: 'direct rejection from the company domain',
    email: e(
      'Fabrikam Careers',
      'careers@fabrikam.example',
      'Update on your application',
      `Dear Sam,

After careful consideration, we will not be moving forward with your application for the Data Analyst role.

Best regards,
The Fabrikam talent team`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'fabrikam', status: 'rejected' },
  },
  {
    name: 'Workday: position filled, company in the address',
    email: e(
      'Woodgrove Bank Careers',
      'woodgrovebank@myworkday.com',
      'Software Engineer II - application status',
      `Thank you for your interest in the Software Engineer II position at Woodgrove Bank.

We regret to inform you that the position has been filled. We encourage you to apply for future openings.`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'woodgrove', status: 'rejected' },
  },
  {
    name: 'Lever: decided not to proceed',
    email: e(
      'Alpine Ski House',
      'no-reply@hire.lever.co',
      'Alpine Ski House - Marketing Manager',
      `Hi Sam,

Thanks so much for applying to Alpine Ski House. After reviewing your background, we've decided not to proceed with your candidacy for the Marketing Manager position.

All the best,
Alpine Ski House`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'alpine', status: 'rejected' },
  },
  {
    name: 'rejection after interviews (mentions the interview)',
    email: e(
      'Priya Raman',
      'priya.raman@contoso.example',
      'Following up on your interviews',
      `Hi Sam,

Thank you for taking the time to interview with us for the Senior Product Designer role. Everyone enjoyed meeting you.

It was a difficult decision, but we have chosen to pursue other candidates for this position.

Kind regards,
Priya`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'contoso', status: 'rejected' },
  },
  {
    name: 'Ashby: not selected',
    email: e(
      'Trey Research',
      'no-reply@ashbyhq.com',
      'Machine Learning Engineer at Trey Research',
      `Hi Sam,

Thank you for applying for the Machine Learning Engineer role. Unfortunately you have not been selected to move forward in the process.

Trey Research`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'trey', status: 'rejected' },
  },
  {
    name: 'job board rejection with job suggestions below',
    email: e(
      'LinkedIn',
      'jobs-noreply@linkedin.com',
      'Your application to Backend Engineer at Northwind Traders',
      `Your update from Northwind Traders

Thank you for your interest in the Backend Engineer position at Northwind Traders. Unfortunately, Northwind Traders decided not to move forward with your application.

Top jobs for you
Backend Developer · Litware · Remote
Senior Backend Engineer · Proseware · Hybrid

Unsubscribe · Help`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'nw-be', status: 'rejected' },
  },
  {
    name: 'Teamtailor rejection for a one-word company, with an unsubscribe footer',
    email: e(
      'Lamna Recruitment',
      'noreply@teamtailor-mail.com',
      'Your application for Data Engineer',
      `Hi Sam,

Thank you for applying for the Data Engineer position at Lamna. We have now reviewed all applications and decided to go with another candidate.

Best,
Lamna

Manage your preferences · Unsubscribe`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'lamna', status: 'rejected' },
  },
  {
    name: 'negated offer is a rejection',
    email: e(
      'Woodgrove Bank Talent',
      'talent@woodgrovebank.example',
      'Software Engineer II',
      `Hello Sam,

Thank you for completing our interview process. We are unable to extend an offer at this time.

Regards,
Woodgrove Bank`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'woodgrove', status: 'rejected' },
  },
  {
    name: 'rejection after an assessment (mentions the assessment)',
    email: e(
      'Tailspin Toys Recruiting',
      'jobs@tailspintoys.example',
      'Your iOS Developer application',
      `Hi Sam,

Thank you for completing the coding assessment. Unfortunately, we will not be moving forward with your application at this time.`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'tailspin', status: 'rejected' },
  },
  {
    name: 'rejection that invites to other roles later stays a rejection',
    email: e(
      'Northwind Traders',
      'talent@northwindtraders.example',
      'Backend Engineer application',
      `Hi Sam,

While we won't be moving forward with your application for the Backend Engineer role, we'd love to invite you to interview for our platform team in the future when a position opens.`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'nw-be', status: 'rejected' },
  },
  {
    name: 'rejection without a title: the latest application at the company, others offered',
    email: e(
      'Northwind Traders',
      'no-reply@northwind.example',
      'Thank you from Northwind Traders',
      `Hi Sam,

Thank you for your interest in Northwind Traders. Unfortunately we have decided to move forward with other candidates.`,
    ),
    category: 'rejected',
    suggestion: { jobId: 'nw-fe', status: 'rejected' },
    alternatives: ['nw-be'],
  },

  // --- Interviews ------------------------------------------------------------------------
  {
    name: 'invite with a GoodTime scheduling link',
    email: e(
      'Northwind Traders Recruiting',
      'no-reply@us.greenhouse-mail.io',
      'Next steps: Frontend Engineer at Northwind Traders',
      `Hi Sam,

We'd like to invite you to a technical interview for the Frontend Engineer role. Please pick a time that works for you using the link below.

Schedule your interview`,
      ['https://app.goodtime.io/s/abc123'],
    ),
    category: 'interview',
    suggestion: { jobId: 'nw-fe', status: 'interview' },
  },
  {
    name: 'availability for a call',
    email: e(
      'Diego Alvarez',
      'diego.alvarez@fabrikam.example',
      'Data Analyst - next steps',
      `Hi Sam,

Thanks for applying to the Data Analyst role at Fabrikam. Could you share your availability for a call this week? It would be about 30 minutes with me.

Diego`,
    ),
    category: 'interview',
    suggestion: { jobId: 'fabrikam', status: 'interview' },
  },
  {
    name: 'mixed: "unfortunately we can\'t make Tuesday" is not a rejection',
    email: e(
      'Mei Tanaka',
      'mei.tanaka@treyresearch.example',
      'Re: Machine Learning Engineer interview',
      `Hi Sam,

Unfortunately we can't make Tuesday, could you do Wednesday at 2pm for the interview instead?

Thanks,
Mei
Trey Research`,
    ),
    category: 'interview',
    suggestion: { jobId: 'trey', status: 'interview' },
  },
  {
    name: 'Calendly link after applying',
    email: e(
      'Jordan Lee',
      'jordan@alpineskihouse.example',
      'Your application - Marketing Manager',
      `Hi Sam,

Thanks for applying to the Marketing Manager role! I'd love to set up a quick call to learn more about you. Please book a time with me here.

Jordan
Alpine Ski House`,
      ['https://calendly.com/jordan-ash/30min'],
    ),
    category: 'interview',
    suggestion: { jobId: 'alpine', status: 'interview' },
  },
  {
    name: 'hiring manager wants to speak, phone screen next',
    email: e(
      'Woodgrove Bank Talent',
      'talent@woodgrovebank.example',
      'Software Engineer II',
      `Hello Sam,

Good news: the hiring manager would like to speak with you. The next step is a 30-minute phone screen.

Regards,
Woodgrove Bank`,
    ),
    category: 'interview',
    suggestion: { jobId: 'woodgrove', status: 'interview' },
  },
  {
    name: 'interview invitation subject',
    email: e(
      'Lamna Recruitment',
      'jobs@lamna.example',
      'Interview invitation: Data Engineer at Lamna',
      `Hi Sam,

We are happy to invite you to an onsite interview at our office. Please reply with the days that work for you.`,
    ),
    category: 'interview',
    suggestion: { jobId: 'lamna', status: 'interview' },
  },
  {
    name: 'second-round invite for a job already at Interview: nothing to change',
    email: e(
      'Wingtip Toys',
      'people@wingtiptoys.example',
      'Second round: Support Engineer',
      `Hi Sam,

We'd like to invite you to a second round interview with the support team. Please send us your availability for next week.`,
    ),
    category: 'interview',
    suggestion: null,
  },
  {
    name: 'no assessment needed, straight to an interview',
    email: e(
      'Lamna Recruitment',
      'jobs@lamna.example',
      'Data Engineer: next steps',
      `Hi Sam,

No assessment is needed for this role. We'd like to schedule an interview with the data team directly.`,
    ),
    category: 'interview',
    suggestion: { jobId: 'lamna', status: 'interview' },
  },
  {
    name: 'recruiter who mentions the application is not cold outreach',
    email: e(
      'Ana Silva',
      'ana.silva@northwind.example',
      'Your Frontend Engineer application',
      `Hi Sam,

I saw you applied for the Frontend Engineer role at Northwind Traders. I'm the recruiter for the team. Could you share your availability for a call next week?

Ana`,
    ),
    category: 'interview',
    suggestion: { jobId: 'nw-fe', status: 'interview' },
  },
  {
    name: 'reschedule with "unfortunately" stays an interview',
    email: e(
      'Contoso Recruiting',
      'recruiting@contoso.example',
      'Rescheduling your interview',
      `Hi Sam,

Unfortunately, our interviewer is out of office on Thursday. Could we reschedule your interview to Friday? Let me know what times work for you.`,
    ),
    category: 'interview',
    // Contoso is already at Interview.
    suggestion: null,
  },

  // --- Assessments -----------------------------------------------------------------------
  {
    name: 'HackerRank challenge for one of two jobs at the same company',
    email: e(
      'Northwind Traders Recruiting',
      'no-reply@us.greenhouse-mail.io',
      'Coding challenge: Backend Engineer',
      `Hi Sam,

As the next step for the Backend Engineer role, please complete the HackerRank coding challenge within 5 days.`,
      ['https://www.hackerrank.com/test/abc123/login'],
    ),
    category: 'assessment',
    suggestion: { jobId: 'nw-be', status: 'assessment' },
  },
  {
    name: 'CodeSignal assessment link',
    email: e(
      'Trey Research',
      'no-reply@ashbyhq.com',
      'Your General Coding Assessment',
      `Hi Sam,

Thanks for applying to the Machine Learning Engineer role at Trey Research. Please take the online assessment using the link below.`,
      ['https://app.codesignal.com/invite/xyz'],
    ),
    category: 'assessment',
    suggestion: { jobId: 'trey', status: 'assessment' },
  },
  {
    name: 'take-home assignment',
    email: e(
      'Jordan Lee',
      'jordan@alpineskihouse.example',
      'Marketing Manager - take-home',
      `Hi Sam,

We enjoyed reviewing your application. We'd like you to complete a short take-home assignment: a marketing plan for a new ski pass. Please send it back within 7 days.`,
    ),
    category: 'assessment',
    suggestion: { jobId: 'alpine', status: 'assessment' },
  },
  {
    name: 'TestGorilla skills test',
    email: e(
      'Fabrikam Careers',
      'careers@fabrikam.example',
      'Data Analyst: skills test',
      `Dear Sam,

Thank you for your application. Please complete the TestGorilla skills test for the Data Analyst position by Friday.`,
      ['https://app.testgorilla.com/invitation/123'],
    ),
    category: 'assessment',
    suggestion: { jobId: 'fabrikam', status: 'assessment' },
  },
  {
    name: 'Codility for a job already at Assessment: nothing to change',
    email: e(
      'Tailspin Toys Recruiting',
      'jobs@tailspintoys.example',
      'Reminder: your Codility test',
      `Hi Sam,

A reminder to complete your Codility test for the iOS Developer role.`,
      ['https://app.codility.com/test/abc'],
    ),
    category: 'assessment',
    suggestion: null,
  },
  {
    name: 'assessment email never moves an interview back',
    email: e(
      'Contoso Recruiting',
      'recruiting@contoso.example',
      'Design exercise',
      `Hi Sam,

As part of the process for the Senior Product Designer role, please complete the design exercise and the skills assessment before your final interview.`,
    ),
    category: 'assessment',
    suggestion: null,
  },

  // --- Offers ----------------------------------------------------------------------------
  {
    name: 'formal offer with an offer letter',
    email: e(
      'Litware People Team',
      'people@litware.example',
      'Your offer from Litware',
      `Hi Sam,

We are delighted to offer you the position of Platform Engineer at Litware! Your offer letter is attached, with your compensation package and a proposed start date of January 12.`,
    ),
    category: 'offer',
    suggestion: { jobId: 'litware', status: 'offer' },
  },
  {
    name: 'excited to extend an offer',
    email: e(
      'Priya Raman',
      'priya.raman@contoso.example',
      'Senior Product Designer - great news',
      `Hi Sam,

I'm excited to extend you an offer for the Senior Product Designer role! I'll send the offer details shortly; let's set up a call to walk through them.`,
    ),
    category: 'offer',
    suggestion: { jobId: 'contoso', status: 'offer' },
  },
  {
    name: 'verbal offer with congratulations',
    email: e(
      'Wingtip Toys',
      'people@wingtiptoys.example',
      'Congratulations!',
      `Hi Sam,

Congratulations! We'd like to make you an offer for the Support Engineer role. The written offer letter will follow tomorrow.`,
    ),
    category: 'offer',
    suggestion: { jobId: 'wingtip', status: 'offer' },
  },
  {
    name: 'offer reminder for a job already at Offer: nothing to change',
    email: e(
      'Blue Yonder Airlines Talent',
      'talent@blueyonderairlines.example',
      'Reminder: your offer letter',
      `Hi Sam,

A friendly reminder to review and sign your offer letter for the Flight Operations Analyst role by Friday.`,
    ),
    category: 'offer',
    suggestion: null,
  },

  // --- Application received ----------------------------------------------------------------
  {
    name: 'Workable confirmation for a saved job → Applied',
    email: e(
      'Proseware',
      'noreply@workablemail.com',
      'Thanks for applying to Proseware',
      `Hi Sam,

Thank you for applying for the QA Engineer position at Proseware. We have received your application and our team will review it shortly.`,
    ),
    category: 'received',
    suggestion: { jobId: 'proseware', status: 'applied' },
  },
  {
    name: 'job board "application sent" with similar jobs',
    email: e(
      'LinkedIn',
      'jobs-noreply@linkedin.com',
      'Sam, your application was sent to Proseware',
      `Your application was sent to Proseware

QA Engineer
Proseware · Remote
Applied on December 1

Jobs similar to QA Engineer
Test Engineer · Litware`,
    ),
    category: 'received',
    suggestion: { jobId: 'proseware', status: 'applied' },
  },
  {
    name: 'confirmation for a job already applied: nothing to change',
    email: e(
      'Fabrikam Careers',
      'careers@fabrikam.example',
      'We received your application',
      `Dear Sam,

Thank you for your application for the Data Analyst role. We have received your application and will be in touch.`,
    ),
    category: 'received',
    suggestion: null,
  },
  {
    name: 'conditional interview mention stays a confirmation',
    email: e(
      'Fourth Coffee',
      'fourthcoffee@smartrecruiters.com',
      'Application received: Store Designer',
      `Hi Sam,

Thank you for applying to Fourth Coffee. We'll review your application and, if your profile matches, we will reach out to schedule an interview.`,
    ),
    category: 'received',
    suggestion: { jobId: 'fourth', status: 'applied' },
  },
  {
    name: 'iCIMS confirmation for an applied job: nothing to change',
    email: e(
      'Woodgrove Bank',
      'woodgrovebank@icims.com',
      'Application Received - Software Engineer II',
      `Thank you for your interest in Woodgrove Bank. Your application for Software Engineer II has been received.`,
    ),
    category: 'received',
    suggestion: null,
  },

  // --- Job alerts and newsletters: never a suggestion --------------------------------------
  {
    name: 'job alert listing a saved company',
    email: e(
      'LinkedIn Job Alerts',
      'jobalerts-noreply@linkedin.com',
      '30+ new jobs for Frontend Engineer',
      `Your job alert for Frontend Engineer

Frontend Engineer · Northwind Traders · Remote
Apply now

Senior Frontend Engineer · Litware · Hybrid

See all jobs · Unsubscribe`,
    ),
    category: null,
  },
  {
    name: 'board alert: new jobs matching a search',
    email: e(
      'Job Board',
      'alerts@jobboard.example',
      'New jobs matching "data analyst" near you',
      `12 new jobs matching your search

Data Analyst - Fabrikam
We are pleased to offer competitive pay and great benefits.

View all jobs
Manage your alerts`,
    ),
    category: null,
  },
  {
    name: 'career newsletter with interview and offer tips',
    email: e(
      'Career Digest',
      'digest@careertips.example',
      'Your weekly digest: interview tips and offer letters',
      `Top 10 technical interview questions
How to negotiate your offer letter and compensation package

Recommended jobs for you
Platform Engineer · Litware

Unsubscribe`,
    ),
    category: null,
  },
  {
    name: 'company newsletter: we are hiring',
    email: e(
      'Northwind Traders',
      'news@northwind.example',
      'Northwind Traders newsletter: December',
      `What's new at Northwind Traders

We are hiring! Check out open roles on our careers page and apply now.

View all jobs
Unsubscribe from this newsletter`,
    ),
    category: null,
  },
  {
    name: 'weekly roundup of roles',
    email: e(
      'Jobs Weekly',
      'hello@jobsweekly.example',
      'Top picks this week',
      `This week's roundup: 25 new roles at fast-growing companies.

Product Designer at Contoso
Data Engineer at Lamna

Browse more roles · Unsubscribe`,
    ),
    category: null,
  },
  {
    name: 'webinar marketing about interviews',
    email: e(
      'Interview Academy',
      'events@interviewacademy.example',
      'Join our webinar: ace your technical interview',
      `Register now for our free webinar on acing your technical interview. Learn the tips hiring managers wish you knew.

Unsubscribe`,
    ),
    category: null,
  },

  // --- Recruiter cold outreach: never a suggestion -----------------------------------------
  {
    name: 'in-house recruiter cold outreach',
    email: e(
      'Casey Morgan',
      'casey.morgan@contoso.example',
      'Opportunity at Contoso',
      `Hi Sam,

I came across your profile on LinkedIn and I'm a technical recruiter at Contoso. Are you open to new opportunities? Would you be available for a quick call this week?

Casey`,
    ),
    category: null,
  },
  {
    name: 'agency recruiter from a personal address',
    email: e(
      'Robin Hart',
      'robin.hart.recruits@gmail.com',
      'Exciting opportunity',
      `Hi Sam,

I'm reaching out about an exciting opportunity with a fast-growing fintech client. Let me know your availability for a chat.

Robin`,
    ),
    category: null,
  },
  {
    name: 'outreach mentioning interviewing',
    email: e(
      'Taylor Brooks',
      'taylor@litware.example',
      'Platform team at Litware',
      `Hi Sam,

We're hiring for our platform team and your background caught my eye. Would you be interested in a conversation, and maybe interviewing with us?`,
    ),
    category: null,
  },

  // --- Unclear, other languages, personal ----------------------------------------------------
  {
    name: 'not a rejection: hiring paused',
    email: e(
      'Northwind Traders',
      'talent@northwind.example',
      'An update on hiring',
      `Hi Sam,

This is not a rejection. We are pausing hiring for the Frontend Engineer role until January and will be in touch then.`,
    ),
    category: null,
  },
  {
    name: 'non-English rejection is skipped',
    email: e(
      'Lamna Recruitment',
      'jobs@lamna.example',
      'Tu candidatura',
      `Hola Sam,

Lamentablemente, hemos decidido no continuar con tu candidatura para el puesto de Data Engineer. Te deseamos mucho éxito.`,
    ),
    category: null,
  },
  {
    name: 'a friend asking about an interview',
    email: e(
      'Alex',
      'alex.friend@gmail.com',
      'coffee?',
      `Hey! How did your interview go? Let's grab coffee this weekend.`,
    ),
    category: null,
  },
];
