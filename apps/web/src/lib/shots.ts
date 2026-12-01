/**
 * The screenshots from `pnpm screenshots` (scripts/screenshots.ts): each screen in light and
 * dark mode, `<name>-light.webp` / `<name>-dark.webp`, 2560×1600 (1280×800 at 2x).
 */
const files = import.meta.glob<string>('./assets/screenshots/*-{light,dark}.webp', {
  eager: true,
  import: 'default',
});

export const SHOT_WIDTH = 2560;
export const SHOT_HEIGHT = 1600;

export type ShotSources = { light: string; dark: string };

/** Both versions of a screenshot; throws at build time if one is missing. */
export function shot(name: string): ShotSources {
  const pick = (theme: 'light' | 'dark') => {
    const url = files[`./assets/screenshots/${name}-${theme}.webp`];
    if (!url) throw new Error(`Missing screenshot ${name}-${theme}.webp (run pnpm screenshots)`);
    return url;
  };
  return { light: pick('light'), dark: pick('dark') };
}
