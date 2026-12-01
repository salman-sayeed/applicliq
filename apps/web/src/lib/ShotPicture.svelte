<script lang="ts">
  import { SHOT_HEIGHT, SHOT_WIDTH, type ShotSources } from './shots.ts';

  /** A screenshot in the visitor's colour scheme, sized up front so nothing shifts. */
  let {
    src,
    alt,
    eager = false,
    class: className = '',
  }: { src: ShotSources; alt: string; eager?: boolean; class?: string } = $props();
</script>

<picture>
  <source srcset={src.dark} media="(prefers-color-scheme: dark)" />
  <img
    src={src.light}
    {alt}
    width={SHOT_WIDTH}
    height={SHOT_HEIGHT}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    class="block h-auto w-full {className}"
  />
</picture>
