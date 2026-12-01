import type { GmailJobOption, GmailSuggestionView } from './messages';

/**
 * The Gmail suggestion banner, shown above the open email. Built with DOM APIs in a closed
 * shadow root: Gmail enforces Trusted Types and a strict CSP, so no innerHTML anywhere, and the
 * page's CSS can't reach in. Matches Gmail's light or dark theme. Animations ≤ 150 ms, none with
 * reduced motion.
 */

export type BannerHandlers = {
  /** Yes / Save: returns the confirmation text, or undefined if it failed. */
  apply(choice: {
    jobId: string;
    status: GmailSuggestionView['status'];
    date?: number;
  }): Promise<{ jobName: string; statusLabel: string } | undefined>;
  undo(): Promise<boolean>;
  dismiss(): void;
  search(query: string): Promise<GmailJobOption[]>;
};

const CSS = `
  :host { all: initial; display: block; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  .bar {
    --bg: #eef2ff; --ink: #1f2937; --muted: #4b5563; --line: #c7d2fe; --accent: #4338ca;
    --accent-ink: #ffffff; --field: #ffffff; --error: #b91c1c;
    margin: 8px 0 12px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px;
    background: var(--bg); color: var(--ink);
    font: 400 13px/1.4 "Google Sans", Roboto, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    animation: in 150ms cubic-bezier(.2, 0, 0, 1);
  }
  .bar.dark {
    --bg: #23253a; --ink: #e8eaed; --muted: #bdc1c6; --line: #3c4066; --accent: #a5b4fc;
    --accent-ink: #111827; --field: #1f2023; --error: #fca5a5;
  }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
  .text { flex: 1 1 260px; min-width: 0; }
  .brand { font-weight: 600; }
  .actions { display: flex; flex-wrap: wrap; gap: 6px; }
  button {
    font: 500 13px/1 inherit; font-family: inherit; color: var(--accent); background: transparent;
    border: 1px solid var(--line); padding: 6px 10px; border-radius: 999px; cursor: pointer;
  }
  button.primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  button.link { border-color: transparent; padding: 6px 4px; }
  button:hover { filter: brightness(1.05); }
  button:focus-visible, input:focus-visible, select:focus-visible {
    outline: 2px solid var(--accent); outline-offset: 2px;
  }
  button:disabled { opacity: .6; cursor: default; }
  .panel { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); display: grid; gap: 8px; }
  label { display: grid; gap: 4px; font-size: 12px; color: var(--muted); }
  input, select {
    font: inherit; color: var(--ink); background: var(--field); border: 1px solid var(--line);
    border-radius: 8px; padding: 6px 8px; min-width: 0;
  }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; max-height: 180px; overflow: auto; }
  li label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink); padding: 3px 2px; cursor: pointer; }
  .muted { color: var(--muted); font-size: 12px; }
  .error { color: var(--error); font-size: 12px; }
  @keyframes in { from { opacity: 0; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .bar { animation: none; } }
`;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  const { class: className, ...rest } = props;
  if (className) node.className = className;
  Object.assign(node, rest);
  node.append(...children);
  return node;
}

function button(text: string, onclick: () => void, kind: 'primary' | 'plain' | 'link' = 'plain') {
  const b = el('button', { type: 'button', textContent: text });
  if (kind !== 'plain') b.className = kind;
  b.addEventListener('click', onclick);
  return b;
}

function styleRoot(root: ShadowRoot) {
  // A constructed sheet where supported (not an inline <style>, which a strict CSP may block).
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
    root.adoptedStyleSheets = [sheet];
  } catch {
    root.append(el('style', { textContent: CSS }));
  }
}

/** Gmail's theme, read from the subject heading's text colour (light text = dark theme). */
function isDark(near: Element): boolean {
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(near).color);
  if (!match) return matchMedia('(prefers-color-scheme: dark)').matches;
  const [r, g, b] = match.slice(1).map(Number) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140;
}

const PHRASE: Record<GmailSuggestionView['category'], string> = {
  rejected: 'a rejection',
  interview: 'an interview invite',
  assessment: 'an assessment',
  offer: 'an offer',
  received: 'an application confirmation',
};

/** `datetime-local` value → epoch ms (local time), or undefined. */
const fromLocalInput = (value: string) => {
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : undefined;
};

export type Banner = {
  /** Puts the banner back if Gmail re-rendered the email header. */
  ensureAttached(anchor: Element): void;
  remove(): void;
};

export function showBanner(
  anchor: Element,
  view: GmailSuggestionView,
  handlers: BannerHandlers,
): Banner {
  document.querySelectorAll('applicliq-gmail-banner').forEach((n) => n.remove());
  const host = document.createElement('applicliq-gmail-banner');
  host.style.cssText = 'all:initial;display:block';
  const root = host.attachShadow({ mode: 'closed' });
  styleRoot(root);

  const bar = el('div', { class: 'bar' });
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'AppliCliq suggestion');
  const heading = anchor.querySelector('h2') ?? anchor;
  if (isDark(heading)) bar.classList.add('dark');
  root.append(bar);
  anchor.before(host);

  let busy = false;
  const status = el('p', { class: 'error', hidden: true });
  status.setAttribute('role', 'status');

  function setError(text?: string) {
    status.textContent = text ?? '';
    status.hidden = !text;
  }

  async function apply(jobId: string, next: GmailSuggestionView['status'], date?: number) {
    if (busy) return;
    busy = true;
    setError();
    try {
      const done = await handlers.apply({ jobId, status: next, date });
      if (done) renderDone(done.jobName, done.statusLabel);
      else setError('Couldn’t update the job. Open AppliCliq and try again.');
    } finally {
      busy = false;
    }
  }

  /** The suggestion itself. */
  function renderSuggestion() {
    let date: number | undefined;
    const text = el(
      'span',
      { class: 'text' },
      el('span', { class: 'brand', textContent: 'AppliCliq: ' }),
      `Looks like ${PHRASE[view.category]} from `,
      el('strong', { textContent: view.job.jobName }),
      `. Mark as ${view.statusLabel}?`,
    );
    const actions = el(
      'span',
      { class: 'actions' },
      button('Yes', () => void apply(view.job.jobId, view.status, date), 'primary'),
      button('Change…', () => renderChange()),
    );
    const dateRow = el('div', { class: 'panel', hidden: true });
    if (view.dateField) {
      const input = el('input', { type: 'datetime-local' });
      input.addEventListener('change', () => (date = fromLocalInput(input.value)));
      dateRow.append(
        el(
          'label',
          {},
          view.dateField === 'interviewAt' ? 'Interview date and time' : 'Due date (follow-up)',
          input,
        ),
      );
      actions.append(
        button('Add date', () => {
          dateRow.hidden = false;
          input.focus();
        }),
      );
    }
    actions.append(
      button(
        'Dismiss',
        () => {
          handlers.dismiss();
          host.remove();
        },
        'link',
      ),
    );
    bar.replaceChildren(el('div', { class: 'row' }, text, actions), dateRow, status);
  }

  /** "Change…": another job and/or status. */
  function renderChange() {
    let jobId = view.job.jobId;
    let date: number | undefined;
    const list = el('ul');
    list.setAttribute('aria-label', 'Saved jobs');
    const name = `applicliq-job-${Math.random().toString(36).slice(2)}`;
    function fill(options: GmailJobOption[]) {
      list.replaceChildren(
        ...options.map((o) => {
          const radio = el('input', {
            type: 'radio',
            name,
            value: o.jobId,
            checked: o.jobId === jobId,
          });
          radio.addEventListener('change', () => (jobId = o.jobId));
          return el(
            'li',
            {},
            el(
              'label',
              {},
              radio,
              `${o.jobName} `,
              el('span', { class: 'muted', textContent: `(${o.statusLabel})` }),
            ),
          );
        }),
      );
      if (!options.length)
        list.append(el('li', { class: 'muted', textContent: 'No saved jobs match.' }));
    }
    const suggested = [view.job, ...view.alternatives];
    fill(suggested);

    const search = el('input', {
      type: 'search',
      placeholder: 'Search saved jobs by company or title',
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = search.value.trim();
        fill(q ? await handlers.search(q).catch(() => []) : suggested);
      }, 200);
    });

    const select = el('select');
    for (const s of view.statuses) {
      select.append(
        el('option', { value: s.value, textContent: s.label, selected: s.value === view.status }),
      );
    }
    const dateInput = el('input', { type: 'datetime-local' });
    dateInput.addEventListener('change', () => (date = fromLocalInput(dateInput.value)));
    const dateLabel = el('label', {}, '', dateInput);
    const syncDate = () => {
      const s = select.value;
      dateLabel.hidden = s !== 'interview' && s !== 'assessment';
      dateLabel.firstChild!.textContent =
        s === 'interview' ? 'Interview date and time (optional)' : 'Due date (optional)';
    };
    select.addEventListener('change', syncDate);
    syncDate();

    const panel = el(
      'div',
      { class: 'panel' },
      el('label', {}, 'Job', search),
      list,
      el('label', {}, 'Status', select),
      dateLabel,
      el(
        'div',
        { class: 'actions' },
        button(
          'Save',
          () => {
            const next = select.value as GmailSuggestionView['status'];
            void apply(
              jobId,
              next,
              next === 'interview' || next === 'assessment' ? date : undefined,
            );
          },
          'primary',
        ),
        button('Cancel', renderSuggestion, 'link'),
      ),
    );
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') renderSuggestion();
    });
    bar.replaceChildren(
      el(
        'div',
        { class: 'row' },
        el(
          'span',
          { class: 'text' },
          el('span', { class: 'brand', textContent: 'AppliCliq: ' }),
          'Which job, and which status?',
        ),
      ),
      panel,
      status,
    );
    search.focus();
  }

  /** "Updated · Undo". */
  function renderDone(jobName: string, statusLabel: string) {
    const close = button('✕', () => host.remove(), 'link');
    close.setAttribute('aria-label', 'Close');
    const undo = button(
      'Undo',
      async () => {
        undo.disabled = true;
        if (await handlers.undo()) renderSuggestion();
        else {
          undo.disabled = false;
          setError('Couldn’t undo. Change the status in AppliCliq instead.');
        }
      },
      'link',
    );
    bar.replaceChildren(
      el(
        'div',
        { class: 'row' },
        el(
          'span',
          { class: 'text' },
          el('span', { class: 'brand', textContent: 'AppliCliq: ' }),
          'Updated ',
          el('strong', { textContent: jobName }),
          ` to ${statusLabel}.`,
        ),
        el('span', { class: 'actions' }, undo, close),
      ),
      status,
    );
  }

  renderSuggestion();

  return {
    ensureAttached(next: Element) {
      if (!host.isConnected || host.nextElementSibling !== next) next.before(host);
    },
    remove: () => host.remove(),
  };
}
