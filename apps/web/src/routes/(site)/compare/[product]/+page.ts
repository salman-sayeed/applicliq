import { error } from '@sveltejs/kit';
import { COMPARISONS, comparisonBySlug } from '#lib/compare.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** Prerender one page per comparison: /compare/huntr, /compare/teal, /compare/spreadsheet. */
export const entries: EntryGenerator = () => COMPARISONS.map((c) => ({ product: c.slug }));

export const load: PageLoad = ({ params }) => {
  const comparison = comparisonBySlug(params.product);
  if (!comparison) error(404, 'Not found');
  return { comparison };
};
