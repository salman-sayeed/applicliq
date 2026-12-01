<script lang="ts">
  import { slide } from '@applicliq/ui';
  import { onMount } from 'svelte';
  import { isGmailUrl, tabSuggestion } from '@/lib/gmail-background';
  import type { GmailApplyReply, GmailMessage, GmailSuggestionView } from '@/lib/messages';
  import { getActiveTab } from '@/lib/tabs';

  /**
   * Gmail suggestions in "Only show a dot on the toolbar icon" mode: the suggestion for the email
   * open in this Gmail tab, with Yes, a different job or status, Dismiss and Undo. Loaded only when
   * the feature is on.
   */

  const PHRASE: Record<GmailSuggestionView['category'], string> = {
    rejected: 'a rejection',
    interview: 'an interview invite',
    assessment: 'an assessment',
    offer: 'an offer',
    received: 'an application confirmation',
  };

  let tabId = $state<number>();
  let view = $state<GmailSuggestionView>();
  let changing = $state(false);
  let jobId = $state('');
  let status = $state<GmailSuggestionView['status']>('applied');
  let done = $state<{ jobName: string; statusLabel: string }>();
  let error = $state<string>();
  let busy = $state(false);

  onMount(async () => {
    const tab = await getActiveTab();
    if (tab?.id === undefined || !isGmailUrl(tab.url)) return;
    tabId = tab.id;
    view = await tabSuggestion(tab.id);
    if (view) {
      jobId = view.job.jobId;
      status = view.status;
    }
  });

  const send = <T,>(message: GmailMessage) =>
    browser.runtime.sendMessage(message).catch(() => undefined) as Promise<T | undefined>;

  async function apply(id: string, next: GmailSuggestionView['status']) {
    if (!view || busy) return;
    busy = true;
    error = undefined;
    const reply = await send<GmailApplyReply>({
      type: 'applicliq:gmail-apply',
      hash: view.hash,
      jobId: id,
      status: next,
      emailAt: view.emailAt,
      tabId,
    });
    busy = false;
    if (reply?.ok) done = { jobName: reply.jobName, statusLabel: reply.statusLabel };
    else error = 'Couldn’t update the job. Try again.';
  }

  async function undo() {
    if (!view) return;
    const reply = await send<{ ok: boolean }>({ type: 'applicliq:gmail-undo', hash: view.hash });
    if (reply?.ok) done = undefined;
    else error = 'Couldn’t undo. Change the status below instead.';
  }

  function dismiss() {
    if (!view) return;
    void send({ type: 'applicliq:gmail-dismiss', hash: view.hash, tabId });
    view = undefined;
  }

  const options = $derived(view ? [view.job, ...view.alternatives] : []);
  const field =
    'border-line bg-surface text-ink focus:border-accent focus:ring-accent/25 w-full rounded-md border px-2 py-1 text-xs focus:ring-2 focus:outline-none';
  const small =
    'focus-visible:ring-accent rounded-md px-2 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50';
</script>

{#if view}
  <section
    transition:slide={{ duration: 150 }}
    aria-label="Suggestion from Gmail"
    class="border-accent/30 bg-accent/5 rounded-md border px-2.5 py-2 text-xs"
  >
    {#if done}
      <p role="status">
        Updated <strong>{done.jobName}</strong> to {done.statusLabel}.
        <button type="button" class="text-accent {small} px-1" onclick={undo}>Undo</button>
      </p>
    {:else}
      <p>
        <span class="font-semibold">From this email:</span>
        looks like {PHRASE[view.category]} from <strong>{view.job.jobName}</strong>. Mark as
        {view.statusLabel}?
      </p>
      {#if changing}
        <div class="mt-2 grid gap-1.5">
          <label class="text-ink-muted grid gap-0.5">
            Job
            <select class={field} bind:value={jobId}>
              {#each options as o (o.jobId)}
                <option value={o.jobId}>{o.jobName} ({o.statusLabel})</option>
              {/each}
            </select>
          </label>
          <label class="text-ink-muted grid gap-0.5">
            Status
            <select class={field} bind:value={status}>
              {#each view.statuses as s (s.value)}
                <option value={s.value}>{s.label}</option>
              {/each}
            </select>
          </label>
        </div>
      {/if}
      <div class="mt-2 flex flex-wrap gap-1.5">
        {#if changing}
          <button
            type="button"
            class="bg-accent text-accent-ink {small}"
            disabled={busy}
            onclick={() => apply(jobId, status)}
          >
            Save
          </button>
        {:else}
          <button
            type="button"
            class="bg-accent text-accent-ink {small}"
            disabled={busy}
            onclick={() => apply(view!.job.jobId, view!.status)}
          >
            Yes
          </button>
          <button
            type="button"
            class="border-line hover:bg-surface-muted border {small}"
            onclick={() => (changing = true)}
          >
            Change…
          </button>
        {/if}
        <button type="button" class="text-ink-muted hover:text-ink {small}" onclick={dismiss}>
          Dismiss
        </button>
      </div>
    {/if}
    {#if error}<p role="alert" class="text-status-rejected mt-1">{error}</p>{/if}
  </section>
{/if}
