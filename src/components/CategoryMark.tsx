import type { CategoryId } from '../content/categories';

const SHAPES: Record<CategoryId, React.ReactNode> = {
  legible: <rect x="1.5" y="1.5" width="9" height="9" />,
  infra: <path d="M6 1 11.5 11H.5Z" />,
  trust: <circle cx="6" cy="6" r="5" />,
  ai: <path d="M6 .5 11.5 6 6 11.5.5 6Z" />,
};

/** A category's shape in its own color. Always beside the category's name, so it stays hidden from screen readers */
export function CategoryMark({ id, size = 10, className = '' }: { id: CategoryId; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true" focusable="false" className={`inline-block shrink-0 ${className}`} style={{ fill: `var(--color-cat-${id})` }}>
      {SHAPES[id]}
    </svg>
  );
}
