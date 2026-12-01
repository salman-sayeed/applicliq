import {
  bannerAnchor,
  classifyEmail,
  hashMessageId,
  isEmailOpen,
  looksEnglish,
  openMessageId,
  readOpenEmail,
} from '@applicliq/core/gmail';
import { type Banner, showBanner } from '@/lib/gmail-page';
import type {
  GmailApplyMessage,
  GmailApplyReply,
  GmailConfig,
  GmailEmailReply,
  GmailJobsReply,
  GmailMessage,
  GmailSuggestionView,
} from '@/lib/messages';

/**
 * Gmail suggestions in the Gmail tab (Settings → Features → Gmail suggestions). Registered by the
 * background only while the feature is on and mail.google.com access is granted, on every
 * account (/mail/u/0/, /mail/u/1/, …).
 *
 * When an email is opened (the URL hash changes, or Gmail renders it), reads that one email
 * (never the inbox list, other messages, attachments or drafts), classifies it here, and only
 * when it looks like a job email asks the background which saved job it is about. The email's
 * text stays in memory; nothing is stored or logged.
 */
export default defineContentScript({
  registration: 'runtime',
  main() {
    if (location.hostname !== 'mail.google.com') return;

    /** The message last looked at, so each email is read once. */
    let seen: string | undefined;
    let banner: Banner | undefined;
    /** Bumped per email; a late reply for an earlier email is ignored. */
    let round = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const send = <T>(message: GmailMessage) =>
      browser.runtime.sendMessage(message).catch(() => undefined) as Promise<T | undefined>;

    function clear(notify: boolean) {
      banner?.remove();
      banner = undefined;
      if (notify) void send({ type: 'applicliq:gmail-closed' });
    }

    function stop() {
      stopped = true;
      clear(false);
      observer.disconnect();
      window.removeEventListener('hashchange', schedule);
    }

    async function look() {
      if (stopped) return;
      // Cheap checks first: Gmail changes the page all the time.
      if (!isEmailOpen(document)) {
        if (seen !== undefined) {
          seen = undefined;
          clear(true);
        }
        return;
      }
      const id = openMessageId(document);
      if (id === seen) {
        const anchor = bannerAnchor(document);
        if (banner && anchor) banner.ensureAttached(anchor);
        return;
      }
      seen = id ?? undefined;
      const mine = ++round;
      clear(true);
      if (!id) return;

      const email = readOpenEmail(document);
      if (!email || !looksEnglish(`${email.subject}\n${email.body}`)) return;
      const config = await send<GmailConfig>({ type: 'applicliq:gmail-config' });
      if (mine !== round) return;
      if (!config?.enabled) return void (config && stop());
      const classification = classifyEmail(email, config.sensitivity);
      if (!classification || !config.categories.includes(classification.category)) return;

      const hash = await hashMessageId(email.messageId);
      const reply = await send<GmailEmailReply>({
        type: 'applicliq:gmail-email',
        hash,
        email: {
          subject: email.subject,
          senderName: email.senderName,
          senderEmail: email.senderEmail,
          body: email.body,
          links: email.links,
        },
        classification,
        ...(email.date !== undefined ? { emailAt: email.date } : {}),
      });
      if (mine !== round || !reply) return;
      if (reply.action === 'off') return stop();
      if (reply.action !== 'banner') return;
      const anchor = bannerAnchor(document);
      if (!anchor) return;
      banner = showBanner(anchor, reply.suggestion, handlers(reply.suggestion));
    }

    function handlers(view: GmailSuggestionView) {
      return {
        async apply({
          jobId,
          status,
          date,
        }: {
          jobId: string;
          status: GmailSuggestionView['status'];
          date?: number;
        }) {
          const message: GmailApplyMessage = {
            type: 'applicliq:gmail-apply',
            hash: view.hash,
            jobId,
            status,
            emailAt: view.emailAt,
            ...(date !== undefined && status === 'interview' ? { interviewAt: date } : {}),
            ...(date !== undefined && status === 'assessment' ? { followUpAt: date } : {}),
          };
          const reply = await send<GmailApplyReply>(message);
          return reply?.ok ? { jobName: reply.jobName, statusLabel: reply.statusLabel } : undefined;
        },
        async undo() {
          const reply = await send<{ ok: boolean }>({
            type: 'applicliq:gmail-undo',
            hash: view.hash,
          });
          return !!reply?.ok;
        },
        dismiss() {
          void send({ type: 'applicliq:gmail-dismiss', hash: view.hash });
          banner = undefined;
        },
        async search(query: string) {
          const reply = await send<GmailJobsReply>({ type: 'applicliq:gmail-jobs', query });
          return reply?.jobs ?? [];
        },
      };
    }

    // At most one look every 400 ms, however busy the page is.
    function schedule() {
      if (timer || stopped) return;
      timer = setTimeout(() => {
        timer = undefined;
        void look();
      }, 400);
    }

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', schedule);
    schedule();
  },
});
