<script lang="ts">
  import Choice from '../Choice.svelte';
  import Field from '../Field.svelte';
  import Toggle from '../Toggle.svelte';
  import type { SectionProps } from '../types';

  /** Settings → Gmail suggestions: what to suggest, how sure it must be, how to show it. */
  let { settings, save }: SectionProps = $props();

  const gmail = $derived(settings.gmail);

  const CATEGORIES = [
    {
      key: 'rejected',
      label: 'Rejections',
      hint: '“Unfortunately, we’ve decided to move forward with other candidates…”',
    },
    {
      key: 'interview',
      label: 'Interview invites',
      hint: 'Invitations, scheduling links (Calendly, GoodTime…), “your availability for a call”.',
    },
    {
      key: 'assessment',
      label: 'Assessments',
      hint: 'Coding challenges, take-home tasks, HackerRank, Codility, CodeSignal, TestGorilla…',
    },
    { key: 'offer', label: 'Offers', hint: '“We’re pleased to offer you…”, offer letters.' },
    {
      key: 'received',
      label: 'Application received',
      hint: '“We received your application”: suggests Applied for a job still at Saved.',
    },
  ] as const;
</script>

<p class="text-ink-muted py-3 text-xs leading-relaxed">
  When you open an email in Gmail, AppliCliq reads that one email on this device and, if it looks
  like news about a saved job, suggests updating it. It never reads your inbox list or other emails,
  stores nothing from the email, and changes nothing until you click. English emails only for now.
</p>

{#each CATEGORIES as c (c.key)}
  <Field label={c.label} hint={c.hint}>
    <Toggle
      label={c.label}
      checked={gmail[c.key]}
      onchange={(value) => save({ gmail: { [c.key]: value } })}
    />
  </Field>
{/each}

<Field
  label="Sensitivity"
  hint="Strict suggests only for clearer emails and closer job matches: fewer suggestions, fewer wrong ones."
>
  <Choice
    label="Sensitivity"
    value={gmail.sensitivity}
    options={[
      { value: 'normal', label: 'Normal' },
      { value: 'strict', label: 'Strict' },
    ]}
    onchange={(sensitivity) => save({ gmail: { sensitivity } })}
  />
</Field>

<Field
  label="How to show suggestions"
  hint="A banner above the open email, or only a dot on the AppliCliq toolbar icon: click it to see the suggestion."
>
  <Choice
    label="How to show suggestions"
    value={gmail.display}
    options={[
      { value: 'banner', label: 'Show banner' },
      { value: 'dot', label: 'Only a dot' },
    ]}
    onchange={(display) => save({ gmail: { display } })}
  />
</Field>
