// What the work was about: the filters on both Work pages, and the Lab's tracks.
// Colors are the --color-cat-* tokens in index.css, and each category also has
// its own shape (CategoryMark), so nothing depends on color alone.

export type CategoryId = 'legible' | 'infra' | 'trust' | 'ai';

export const CATEGORIES: { id: CategoryId; name: string; short: string }[] = [
  { id: 'legible', name: 'Legible systems', short: 'Legible' },
  { id: 'infra', name: 'Infrastructure', short: 'Infra' },
  { id: 'trust', name: 'Trust', short: 'Trust' },
  { id: 'ai', name: 'AI \u00b7 Agents', short: 'AI' },
];
